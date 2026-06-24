import { Router } from "express";
import { db } from "@workspace/db";
import {
  scenariosTable,
  scenarioStepsTable,
  categoriesTable,
  scenarioSessionsTable,
  scenarioActionsTable,
  quizSessionsTable,
  quizAnswersTable,
} from "@workspace/db";
import { eq, and, sql, inArray } from "drizzle-orm";

const router = Router();

// GET /scenarios
router.get("/scenarios", async (req, res) => {
  try {
    const level = req.query.level ? Number(req.query.level) : null;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
    const limit = Number(req.query.limit ?? 20);
    const offset = Number(req.query.offset ?? 0);

    const conditions = [];
    if (level) conditions.push(eq(scenariosTable.level, level));
    if (categoryId) conditions.push(eq(scenariosTable.categoryId, categoryId));

    const query = conditions.length > 0
      ? db.select().from(scenariosTable).where(conditions.length === 1 ? conditions[0] : and(...conditions))
      : db.select().from(scenariosTable);

    const scenarios = await query.limit(limit).offset(offset).orderBy(scenariosTable.level, scenariosTable.id);

    const result = await Promise.all(scenarios.map(async (s) => {
      const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, s.categoryId)).limit(1);
      const completedSessions = await db.select({ count: sql<number>`count(*)` }).from(scenarioSessionsTable).where(
        and(eq(scenarioSessionsTable.scenarioId, s.id), eq(scenarioSessionsTable.status, "completed"))
      );
      const totalSessions = await db.select({ count: sql<number>`count(*)` }).from(scenarioSessionsTable).where(eq(scenarioSessionsTable.scenarioId, s.id));

      const completed = Number(completedSessions[0]?.count ?? 0);
      const total = Number(totalSessions[0]?.count ?? 0);
      const completionRate = total > 0 ? (completed / total) * 100 : 0;

      return {
        id: s.id,
        title: s.title,
        level: s.level,
        environment: s.environment,
        machine: s.machine,
        symptom: s.symptom,
        categoryId: s.categoryId,
        categoryName: cat[0]?.name ?? "",
        estimatedMinutes: s.estimatedMinutes,
        completionRate,
        tags: s.tags as string[] ?? [],
      };
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /scenarios/:id
router.get("/scenarios/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, id)).limit(1);
    if (!scenario) return res.status(404).json({ error: "Scénario non trouvé" });

    const cat = await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, scenario.categoryId)).limit(1);
    const steps = await db.select().from(scenarioStepsTable).where(eq(scenarioStepsTable.scenarioId, id)).orderBy(scenarioStepsTable.stepNumber);

    res.json({
      ...scenario,
      categoryName: cat[0]?.name ?? "",
      availableTools: scenario.availableTools as string[] ?? [],
      availableEpi: scenario.availableEpi as string[] ?? [],
      availableMeasurements: scenario.availableMeasurements as string[] ?? [],
      tags: scenario.tags as string[] ?? [],
      steps: steps.map(s => ({
        ...s,
        options: s.options as string[],
        correctOptions: s.correctOptions as number[],
        isMultipleValid: s.isMultipleValid === 1,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /scenarios/:id/start
router.post("/scenarios/:id/start", async (req, res) => {
  try {
    const scenarioId = Number(req.params.id);
    const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, scenarioId)).limit(1);
    if (!scenario) return res.status(404).json({ error: "Scénario non trouvé" });

    const steps = await db.select().from(scenarioStepsTable).where(eq(scenarioStepsTable.scenarioId, scenarioId));
    const maxScore = steps.reduce((sum, s) => sum + s.scoreWeight, 0);

    const [session] = await db.insert(scenarioSessionsTable).values({
      scenarioId,
      status: "active",
      currentStep: 1,
      score: 0,
      maxScore,
      safetyScore: 0,
      logicScore: 0,
      toolsScore: 0,
      totalTimeSeconds: 0,
    }).returning();

    res.status(201).json({
      id: session.id,
      scenarioId: session.scenarioId,
      scenarioTitle: scenario.title,
      status: session.status,
      currentStep: session.currentStep,
      totalSteps: steps.length,
      score: session.score,
      maxScore: session.maxScore,
      startedAt: session.startedAt?.toISOString() ?? new Date().toISOString(),
      actions: [],
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /scenario-sessions/:id
router.get("/scenario-sessions/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [session] = await db.select().from(scenarioSessionsTable).where(eq(scenarioSessionsTable.id, id)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, session.scenarioId)).limit(1);
    const steps = await db.select().from(scenarioStepsTable).where(eq(scenarioStepsTable.scenarioId, session.scenarioId));
    const actions = await db.select().from(scenarioActionsTable).where(eq(scenarioActionsTable.sessionId, id)).orderBy(scenarioActionsTable.stepNumber);

    res.json({
      id: session.id,
      scenarioId: session.scenarioId,
      scenarioTitle: scenario?.title ?? "",
      status: session.status,
      currentStep: session.currentStep,
      totalSteps: steps.length,
      score: session.score,
      maxScore: session.maxScore,
      startedAt: session.startedAt?.toISOString() ?? new Date().toISOString(),
      actions: actions.map(a => ({
        stepNumber: a.stepNumber,
        chosenOptions: a.chosenOptions as number[],
        isCorrect: a.isCorrect === 1,
        scoreEarned: a.scoreEarned,
        feedback: a.feedback,
        timestamp: a.actionAt?.toISOString() ?? new Date().toISOString(),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /scenario-sessions/:id/step
router.post("/scenario-sessions/:id/step", async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const { stepNumber, chosenOptions, timeSpentSeconds } = req.body;

    const [session] = await db.select().from(scenarioSessionsTable).where(eq(scenarioSessionsTable.id, sessionId)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    const [step] = await db.select().from(scenarioStepsTable).where(
      and(
        eq(scenarioStepsTable.scenarioId, session.scenarioId),
        eq(scenarioStepsTable.stepNumber, stepNumber)
      )
    ).limit(1);

    if (!step) return res.status(404).json({ error: "Étape non trouvée" });

    const correctOptions = step.correctOptions as number[];
    const chosen = chosenOptions as number[];

    // Check correctness - for multiple valid, partial credit
    const correctHits = chosen.filter(c => correctOptions.includes(c)).length;
    const wrongHits = chosen.filter(c => !correctOptions.includes(c)).length;
    const isCorrect = correctHits === correctOptions.length && wrongHits === 0;
    const isPartiallyCorrect = correctHits > 0 && !isCorrect;

    let scoreEarned = 0;
    if (isCorrect) {
      scoreEarned = step.scoreWeight;
    } else if (isPartiallyCorrect && step.isMultipleValid === 1) {
      scoreEarned = step.scoreWeight * (correctHits / correctOptions.length) * 0.5;
    }

    await db.insert(scenarioActionsTable).values({
      sessionId,
      stepNumber,
      chosenOptions: chosen,
      isCorrect: isCorrect ? 1 : 0,
      scoreEarned,
      feedback: isCorrect ? "Bonne action !" : (isPartiallyCorrect ? "Action partiellement correcte." : "Action incorrecte."),
      timeSpentSeconds: timeSpentSeconds ?? 0,
    });

    const totalStepRows = await db.select().from(scenarioStepsTable).where(eq(scenarioStepsTable.scenarioId, session.scenarioId));
    const nextStep = stepNumber + 1;
    const sessionComplete = nextStep > totalStepRows.length;

    await db.update(scenarioSessionsTable).set({
      currentStep: nextStep,
      score: session.score + scoreEarned,
      totalTimeSeconds: session.totalTimeSeconds + (timeSpentSeconds ?? 0),
      status: sessionComplete ? "completed" : "active",
      completedAt: sessionComplete ? new Date() : undefined,
    }).where(eq(scenarioSessionsTable.id, sessionId));

    res.json({
      isCorrect,
      isPartiallyCorrect,
      scoreEarned,
      feedback: isCorrect ? "Excellente action ! Vous avez choisi la bonne approche." : (isPartiallyCorrect ? "Action partiellement correcte. Certains éléments manquent." : "Action incorrecte. Revoyez la méthode recommandée."),
      explanation: step.explanation,
      hint: step.hint,
      nextStep,
      sessionComplete,
      currentScore: session.score + scoreEarned,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /scenario-sessions/:id/complete
router.post("/scenario-sessions/:id/complete", async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const [session] = await db.select().from(scenarioSessionsTable).where(eq(scenarioSessionsTable.id, sessionId)).limit(1);
    if (!session) return res.status(404).json({ error: "Session non trouvée" });

    await db.update(scenarioSessionsTable).set({ status: "completed", completedAt: new Date() }).where(eq(scenarioSessionsTable.id, sessionId));

    const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, session.scenarioId)).limit(1);
    const actions = await db.select().from(scenarioActionsTable).where(eq(scenarioActionsTable.sessionId, sessionId));

    const percentage = session.maxScore > 0 ? (session.score / session.maxScore) * 100 : 0;
    let grade = "E";
    if (percentage >= 90) grade = "A";
    else if (percentage >= 75) grade = "B";
    else if (percentage >= 60) grade = "C";
    else if (percentage >= 45) grade = "D";

    const stepsCompleted = actions.length;
    const safetySteps = actions.filter((_, i) => i >= 5 && i <= 8); // EPI and consignation steps
    const safetyScore = safetySteps.length > 0 ? (safetySteps.filter(a => a.isCorrect === 1).length / safetySteps.length) * 100 : 0;
    const logicScore = actions.length > 0 ? (actions.filter(a => a.isCorrect === 1).length / actions.length) * 100 : 0;
    const toolsScore = logicScore * 0.8;

    const improvementAreas = [];
    if (safetyScore < 80) improvementAreas.push("Sécurité et consignation des énergies");
    if (logicScore < 70) improvementAreas.push("Logique de diagnostic et méthode d'intervention");
    if (toolsScore < 70) improvementAreas.push("Sélection des outils adaptés");

    res.json({
      sessionId,
      scenarioTitle: scenario?.title ?? "",
      level: scenario?.level ?? 1,
      score: Math.round(session.score),
      maxScore: Math.round(session.maxScore),
      percentage: Math.round(percentage),
      grade,
      timeSpentSeconds: session.totalTimeSeconds,
      stepsCompleted,
      safetyScore: Math.round(safetyScore),
      logicScore: Math.round(logicScore),
      toolsScore: Math.round(toolsScore),
      pedagogicalExplanation: `Vous avez résolu ce scénario de niveau ${scenario?.level ?? 1} avec un score de ${Math.round(percentage)}%. ${grade === "A" || grade === "B" ? "Excellente intervention ! Votre démarche est méthodique et sécurisée." : "Des points d'amélioration ont été identifiés pour renforcer votre méthode d'intervention."}`,
      improvementAreas,
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
