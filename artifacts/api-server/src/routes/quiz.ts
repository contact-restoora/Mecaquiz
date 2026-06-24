import { Router } from "express";
import { db } from "@workspace/db";
import {
  questionsTable,
  categoriesTable,
  quizSessionsTable,
  quizAnswersTable,
} from "@workspace/db";
import { eq, and, inArray, sql } from "drizzle-orm";

const router = Router();

// GET /quiz/questions
router.get("/quiz/questions", async (req, res) => {
  try {
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
    const limit = Number(req.query.limit ?? 10);
    const format = req.query.format as string | undefined;

    let query = db.select().from(questionsTable);
    const conditions = [];

    if (categoryId) {
      // Get all descendant category IDs
      const allCategoryIds = await getDescendantIds(categoryId);
      allCategoryIds.push(categoryId);
      conditions.push(inArray(questionsTable.categoryId, allCategoryIds));
    }
    if (format) {
      conditions.push(eq(questionsTable.format, format));
    }

    const baseQuery = conditions.length > 0
      ? db.select().from(questionsTable).where(conditions.length === 1 ? conditions[0] : and(...conditions))
      : db.select().from(questionsTable);

    const questions = await baseQuery.orderBy(sql`RANDOM()`).limit(limit);

    const enriched = await Promise.all(questions.map(async (q) => {
      const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q.categoryId)).limit(1);
      return {
        ...q,
        categoryName: cat[0]?.name ?? "",
        options: q.options as string[],
        correctAnswers: q.correctAnswers as number[] ?? [],
        wrongExplanations: q.wrongExplanations as string[] ?? [],
        tags: q.tags as string[] ?? [],
      };
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

async function getDescendantIds(categoryId: number): Promise<number[]> {
  const children = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.parentId, categoryId));
  const childIds = children.map(c => c.id);
  const deeper = await Promise.all(childIds.map(id => getDescendantIds(id)));
  return [...childIds, ...deeper.flat()];
}

// POST /quiz/sessions
router.post("/quiz/sessions", async (req, res) => {
  try {
    const { categoryId, questionCount, format, difficulty } = req.body;

    const allCategoryIds = categoryId ? [categoryId, ...(await getDescendantIds(categoryId))] : null;

    const conditions = [];
    if (allCategoryIds) conditions.push(inArray(questionsTable.categoryId, allCategoryIds));
    if (format) conditions.push(eq(questionsTable.format, format));
    if (difficulty) conditions.push(eq(questionsTable.difficulty, difficulty));

    const baseQ = conditions.length > 0
      ? db.select().from(questionsTable).where(conditions.length === 1 ? conditions[0] : and(...conditions))
      : db.select().from(questionsTable);

    const questions = await baseQ.orderBy(sql`RANDOM()`).limit(questionCount ?? 10);
    const questionIds = questions.map(q => q.id);

    const [session] = await db.insert(quizSessionsTable).values({
      categoryId: categoryId ?? null,
      status: "active",
      questionIds,
      currentQuestionIndex: 0,
      score: 0,
    }).returning();

    const enriched = await Promise.all(questions.map(async (q) => {
      const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q.categoryId)).limit(1);
      return {
        ...q,
        categoryName: cat[0]?.name ?? "",
        options: q.options as string[],
        correctAnswers: q.correctAnswers as number[] ?? [],
        wrongExplanations: q.wrongExplanations as string[] ?? [],
        tags: q.tags as string[] ?? [],
      };
    }));

    res.status(201).json({
      id: session.id,
      categoryId: session.categoryId,
      status: session.status,
      questions: enriched,
      currentQuestionIndex: 0,
      score: 0,
      totalQuestions: enriched.length,
      startedAt: session.startedAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /quiz/sessions/:id
router.get("/quiz/sessions/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [session] = await db.select().from(quizSessionsTable).where(eq(quizSessionsTable.id, id)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    const questionIds = session.questionIds as number[];
    const questions = questionIds.length > 0
      ? await db.select().from(questionsTable).where(inArray(questionsTable.id, questionIds))
      : [];

    // Restore order
    const orderedQ = questionIds.map(id => questions.find(q => q.id === id)).filter(Boolean) as typeof questions;

    const enriched = await Promise.all(orderedQ.map(async (q) => {
      const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q.categoryId)).limit(1);
      return {
        ...q,
        categoryName: cat[0]?.name ?? "",
        options: q.options as string[],
        correctAnswers: q.correctAnswers as number[] ?? [],
        wrongExplanations: q.wrongExplanations as string[] ?? [],
        tags: q.tags as string[] ?? [],
      };
    }));

    res.json({
      id: session.id,
      categoryId: session.categoryId,
      status: session.status,
      questions: enriched,
      currentQuestionIndex: session.currentQuestionIndex,
      score: session.score,
      totalQuestions: enriched.length,
      startedAt: session.startedAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /quiz/sessions/:id/answer
router.post("/quiz/sessions/:id/answer", async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const { questionId, answerIndex, answerBool, timeSpentSeconds } = req.body;

    const [session] = await db.select().from(quizSessionsTable).where(eq(quizSessionsTable.id, sessionId)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    const [question] = await db.select().from(questionsTable).where(eq(questionsTable.id, questionId)).limit(1);
    if (!question) return res.status(404).json({ error: "Question non trouvée" });

    let isCorrect = false;
    if (question.format === "vrai_faux") {
      isCorrect = answerBool === question.correctBool;
    } else {
      isCorrect = answerIndex === question.correctAnswer;
    }

    await db.insert(quizAnswersTable).values({
      sessionId,
      questionId,
      answerIndex: answerIndex ?? null,
      answerBool: answerBool !== undefined ? (answerBool ? 1 : 0) : null,
      isCorrect: isCorrect ? 1 : 0,
      timeSpentSeconds: timeSpentSeconds ?? 0,
    });

    const nextIndex = session.currentQuestionIndex + 1;
    const questionIds = session.questionIds as number[];
    const sessionComplete = nextIndex >= questionIds.length;
    const newScore = session.score + (isCorrect ? 1 : 0);

    await db.update(quizSessionsTable).set({
      currentQuestionIndex: nextIndex,
      score: newScore,
      totalTimeSeconds: session.totalTimeSeconds + (timeSpentSeconds ?? 0),
      status: sessionComplete ? "completed" : "active",
      completedAt: sessionComplete ? new Date() : null,
    }).where(eq(quizSessionsTable.id, sessionId));

    res.json({
      isCorrect,
      correctAnswer: question.correctAnswer,
      correctBool: question.correctBool,
      explanation: question.explanation,
      wrongExplanations: question.wrongExplanations as string[] ?? [],
      industrialApplication: question.industrialApplication,
      commonErrors: question.commonErrors,
      bestPractices: question.bestPractices,
      nextQuestionIndex: nextIndex,
      sessionComplete,
      currentScore: newScore,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /quiz/sessions/:id/complete
router.post("/quiz/sessions/:id/complete", async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const [session] = await db.select().from(quizSessionsTable).where(eq(quizSessionsTable.id, sessionId)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    await db.update(quizSessionsTable).set({ status: "completed", completedAt: new Date() }).where(eq(quizSessionsTable.id, sessionId));

    const answers = await db.select().from(quizAnswersTable).where(eq(quizAnswersTable.sessionId, sessionId));
    const correctAnswers = answers.filter(a => a.isCorrect === 1).length;
    const totalQ = (session.questionIds as number[]).length;
    const percentage = totalQ > 0 ? (correctAnswers / totalQ) * 100 : 0;

    // Category performance
    const perfMap = new Map<number, { correct: number; total: number; name: string }>();
    for (const answer of answers) {
      const q = await db.select().from(questionsTable).where(eq(questionsTable.id, answer.questionId)).limit(1);
      if (q[0]) {
        const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q[0].categoryId)).limit(1);
        const existing = perfMap.get(q[0].categoryId) ?? { correct: 0, total: 0, name: cat[0]?.name ?? "" };
        perfMap.set(q[0].categoryId, {
          correct: existing.correct + (answer.isCorrect === 1 ? 1 : 0),
          total: existing.total + 1,
          name: existing.name,
        });
      }
    }

    const categoryPerformance = Array.from(perfMap.entries()).map(([catId, perf]) => ({
      categoryId: catId,
      categoryName: perf.name,
      correct: perf.correct,
      total: perf.total,
    }));

    res.json({
      sessionId,
      score: session.score,
      totalQuestions: totalQ,
      percentage,
      timeSpentSeconds: session.totalTimeSeconds,
      correctAnswers,
      incorrectAnswers: totalQ - correctAnswers,
      categoryPerformance,
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
