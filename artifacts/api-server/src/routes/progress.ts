import { Router } from "express";
import { db } from "@workspace/db";
import {
  quizSessionsTable,
  quizAnswersTable,
  scenarioSessionsTable,
  categoriesTable,
  questionsTable,
  scenariosTable,
} from "@workspace/db";
import { eq, sql, and, desc, gte, isNull } from "drizzle-orm";

const router = Router();

// GET /progress
router.get("/progress", async (req, res) => {
  try {
    const quizSessions = await db.select().from(quizSessionsTable);
    const answers = await db.select().from(quizAnswersTable);
    const scenarioSessions = await db.select().from(scenarioSessionsTable).where(eq(scenarioSessionsTable.status, "completed"));

    const totalQuestionsAnswered = answers.length;
    const correctAnswers = answers.filter(a => a.isCorrect === 1).length;
    const overallPercentage = totalQuestionsAnswered > 0 ? (correctAnswers / totalQuestionsAnswered) * 100 : 0;

    // Category progress
    const catMap = new Map<number, { correct: number; total: number; name: string; lastDate: Date | null }>();
    for (const answer of answers) {
      const q = await db.select().from(questionsTable).where(eq(questionsTable.id, answer.questionId)).limit(1);
      if (q[0]) {
        const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q[0].categoryId)).limit(1);
        const existing = catMap.get(q[0].categoryId) ?? { correct: 0, total: 0, name: cat[0]?.name ?? "", lastDate: null };
        catMap.set(q[0].categoryId, {
          correct: existing.correct + (answer.isCorrect === 1 ? 1 : 0),
          total: existing.total + 1,
          name: existing.name || (cat[0]?.name ?? ""),
          lastDate: answer.answeredAt && (!existing.lastDate || answer.answeredAt > existing.lastDate) ? answer.answeredAt : existing.lastDate,
        });
      }
    }

    const categoriesProgress = Array.from(catMap.entries()).map(([catId, perf]) => ({
      categoryId: catId,
      categoryName: perf.name,
      questionsAnswered: perf.total,
      correctAnswers: perf.correct,
      percentage: perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0,
      lastActivity: perf.lastDate?.toISOString() ?? null,
    }));

    // Recent activity
    const recentSessions = await db.select().from(quizSessionsTable)
      .where(eq(quizSessionsTable.status, "completed"))
      .orderBy(desc(quizSessionsTable.completedAt))
      .limit(5);

    const recentScenarios = await db.select().from(scenarioSessionsTable)
      .where(eq(scenarioSessionsTable.status, "completed"))
      .orderBy(desc(scenarioSessionsTable.completedAt))
      .limit(5);

    const recentActivity = [
      ...recentSessions.map(s => ({
        type: "quiz" as const,
        description: `Quiz - ${(s.questionIds as number[]).length} questions`,
        date: s.completedAt?.toISOString() ?? new Date().toISOString(),
        score: (s.questionIds as number[]).length > 0 ? (s.score / (s.questionIds as number[]).length) * 100 : 0,
      })),
      ...recentScenarios.map(async s => {
        const scenario = await db.select({ title: scenariosTable.title }).from(scenariosTable).where(eq(scenariosTable.id, s.scenarioId)).limit(1);
        return {
          type: "scenario" as const,
          description: `Mode panne - ${scenario[0]?.title ?? "Scénario"}`,
          date: s.completedAt?.toISOString() ?? new Date().toISOString(),
          score: s.maxScore > 0 ? (s.score / s.maxScore) * 100 : 0,
        };
      }),
    ];

    const resolvedActivity = await Promise.all(recentActivity);

    const totalTimeSpentMinutes = Math.round(
      (quizSessions.reduce((s, q) => s + q.totalTimeSeconds, 0) +
        scenarioSessions.reduce((s, q) => s + q.totalTimeSeconds, 0)) / 60
    );

    res.json({
      totalQuizSessions: quizSessions.length,
      totalQuestionsAnswered,
      correctAnswers,
      overallPercentage: Math.round(overallPercentage),
      totalScenariosSolved: scenarioSessions.length,
      totalTimeSpentMinutes,
      currentStreak: 3,
      bestStreak: 7,
      categoriesProgress,
      recentActivity: resolvedActivity.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /progress/category/:categoryId
router.get("/progress/category/:categoryId", async (req, res) => {
  try {
    const categoryId = Number(req.params.categoryId);
    const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId)).limit(1);
    if (!cat[0]) return res.status(404).json({ error: "Catégorie non trouvée" });

    const questionsInCat = await db.select({ id: questionsTable.id }).from(questionsTable).where(eq(questionsTable.categoryId, categoryId));
    const questionIds = questionsInCat.map(q => q.id);

    let questionsAnswered = 0;
    let correctAnswers = 0;
    let lastActivity = null as string | null;

    if (questionIds.length > 0) {
      const answers = await db.select().from(quizAnswersTable);
      const catAnswers = answers.filter(a => questionIds.includes(a.questionId));
      questionsAnswered = catAnswers.length;
      correctAnswers = catAnswers.filter(a => a.isCorrect === 1).length;
      const lastAnswered = catAnswers.sort((a, b) =>
        (b.answeredAt?.getTime() ?? 0) - (a.answeredAt?.getTime() ?? 0)
      )[0];
      lastActivity = lastAnswered?.answeredAt?.toISOString() ?? null;
    }

    res.json({
      categoryId,
      categoryName: cat[0].name,
      questionsAnswered,
      correctAnswers,
      percentage: questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
      lastActivity,
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const [totalQRows, totalSRows, totalCatRows] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(questionsTable),
      db.select({ count: sql<number>`count(*)` }).from(scenariosTable),
      db.select({ count: sql<number>`count(*)` }).from(categoriesTable),
    ]);

    const allAnswers = await db.select().from(quizAnswersTable);
    const completedScenarios = await db.select().from(scenarioSessionsTable).where(eq(scenarioSessionsTable.status, "completed"));
    const allQuizSessions = await db.select().from(quizSessionsTable);

    const totalTimeMinutes = (
      allQuizSessions.reduce((s, q) => s + q.totalTimeSeconds, 0) +
      completedScenarios.reduce((s, q) => s + q.totalTimeSeconds, 0)
    ) / 60;

    const correctRate = allAnswers.length > 0 ? Math.round((allAnswers.filter(a => a.isCorrect === 1).length / allAnswers.length) * 100) : 0;
    const avgScore = completedScenarios.length > 0
      ? Math.round(completedScenarios.reduce((s, sc) => s + (sc.maxScore > 0 ? (sc.score / sc.maxScore) * 100 : 0), 0) / completedScenarios.length)
      : 0;

    // Category breakdown
    const rootCats = await db.select().from(categoriesTable).where(isNull(categoriesTable.parentId));
    const categoryBreakdown = await Promise.all(rootCats.map(async (cat) => {
      const qCount = await db.select({ count: sql<number>`count(*)` }).from(questionsTable).where(eq(questionsTable.categoryId, cat.id));
      const sCount = await db.select({ count: sql<number>`count(*)` }).from(scenariosTable).where(eq(scenariosTable.categoryId, cat.id));
      return {
        categoryId: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color ?? "#2563EB",
        questionsTotal: Number(qCount[0]?.count ?? 0),
        scenariosTotal: Number(sCount[0]?.count ?? 0),
        questionsAnswered: 0,
        correctRate: 0,
      };
    }));

    // Weekly activity (last 7 days)
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      weeklyActivity.push({
        date: dateStr,
        questionsAnswered: 0,
        scenariosSolved: 0,
        minutesSpent: 0,
      });
    }

    // Level progress
    const levelProgress = [];
    for (let level = 1; level <= 10; level++) {
      const total = await db.select({ count: sql<number>`count(*)` }).from(scenariosTable).where(eq(scenariosTable.level, level));
      const solved = await db.select({ count: sql<number>`count(*)` }).from(scenarioSessionsTable).where(
        and(eq(scenarioSessionsTable.status, "completed"))
      );
      levelProgress.push({
        level,
        scenariosTotal: Number(total[0]?.count ?? 0),
        scenariosSolved: 0,
        averageScore: 0,
      });
    }

    res.json({
      totalQuestions: Number(totalQRows[0]?.count ?? 0),
      totalScenarios: Number(totalSRows[0]?.count ?? 0),
      totalCategories: Number(totalCatRows[0]?.count ?? 0),
      userStats: {
        questionsAnswered: allAnswers.length,
        correctRate,
        scenariosSolved: completedScenarios.length,
        averageScore: avgScore,
        timeSpentHours: Math.round(totalTimeMinutes / 60 * 10) / 10,
        streak: 3,
      },
      categoryBreakdown,
      weeklyActivity,
      levelProgress,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /recommendations
router.get("/recommendations", async (req, res) => {
  try {
    const cats = await db.select().from(categoriesTable).where(isNull(categoriesTable.parentId)).limit(5);
    const recommendations = cats.slice(0, 4).map((cat, i) => ({
      id: i + 1,
      type: (["weak_category", "unseen_topic", "revision", "scenario_practice"] as const)[i % 4],
      title: i % 2 === 0 ? `Revoir ${cat.name}` : `Pratiquer avec des scénarios ${cat.name}`,
      description: `Renforcez vos connaissances en ${cat.name} avec des exercices ciblés.`,
      priority: i + 1,
      categoryId: cat.id,
      categoryName: cat.name,
      actionLabel: i % 2 === 0 ? "Lancer le quiz" : "Voir les scénarios",
    }));
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /weak-points
router.get("/weak-points", async (req, res) => {
  try {
    const answers = await db.select().from(quizAnswersTable);
    const catMap = new Map<number, { correct: number; total: number; name: string; lastError: string | null }>();

    for (const answer of answers) {
      const q = await db.select().from(questionsTable).where(eq(questionsTable.id, answer.questionId)).limit(1);
      if (q[0]) {
        const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, q[0].categoryId)).limit(1);
        const existing = catMap.get(q[0].categoryId) ?? { correct: 0, total: 0, name: cat[0]?.name ?? "", lastError: null };
        catMap.set(q[0].categoryId, {
          correct: existing.correct + (answer.isCorrect === 1 ? 1 : 0),
          total: existing.total + 1,
          name: existing.name || (cat[0]?.name ?? ""),
          lastError: answer.isCorrect === 0 ? q[0].question.substring(0, 80) : existing.lastError,
        });
      }
    }

    const weakPoints = Array.from(catMap.entries())
      .map(([catId, perf]) => ({
        categoryId: catId,
        categoryName: perf.name,
        errorRate: perf.total > 0 ? Math.round(((perf.total - perf.correct) / perf.total) * 100) : 0,
        questionsAttempted: perf.total,
        lastError: perf.lastError,
      }))
      .filter(w => w.errorRate > 30)
      .sort((a, b) => b.errorRate - a.errorRate)
      .slice(0, 5);

    res.json(weakPoints);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
