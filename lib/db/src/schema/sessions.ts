import { pgTable, serial, integer, text, jsonb, real, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quizSessionsTable = pgTable("quiz_sessions", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id"),
  status: text("status").notNull().default("active"),
  questionIds: jsonb("question_ids").notNull().$type<number[]>(),
  currentQuestionIndex: integer("current_question_index").notNull().default(0),
  score: integer("score").notNull().default(0),
  totalTimeSeconds: integer("total_time_seconds").notNull().default(0),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const quizAnswersTable = pgTable("quiz_answers", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  questionId: integer("question_id").notNull(),
  answerIndex: integer("answer_index"),
  answerBool: integer("answer_bool"),
  isCorrect: integer("is_correct").notNull().default(0),
  timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
  answeredAt: timestamp("answered_at").defaultNow(),
}, (t) => [
  index("quiz_answers_session_idx").on(t.sessionId),
]);

export const scenarioSessionsTable = pgTable("scenario_sessions", {
  id: serial("id").primaryKey(),
  scenarioId: integer("scenario_id").notNull(),
  status: text("status").notNull().default("active"),
  currentStep: integer("current_step").notNull().default(1),
  score: real("score").notNull().default(0),
  maxScore: real("max_score").notNull().default(0),
  safetyScore: real("safety_score").notNull().default(0),
  logicScore: real("logic_score").notNull().default(0),
  toolsScore: real("tools_score").notNull().default(0),
  totalTimeSeconds: integer("total_time_seconds").notNull().default(0),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (t) => [
  index("scenario_sessions_scenario_idx").on(t.scenarioId),
]);

export const scenarioActionsTable = pgTable("scenario_actions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  stepNumber: integer("step_number").notNull(),
  chosenOptions: jsonb("chosen_options").notNull().$type<number[]>(),
  isCorrect: integer("is_correct").notNull().default(0),
  scoreEarned: real("score_earned").notNull().default(0),
  feedback: text("feedback"),
  timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
  actionAt: timestamp("action_at").defaultNow(),
}, (t) => [
  index("scenario_actions_session_idx").on(t.sessionId),
]);

export const insertQuizSessionSchema = createInsertSchema(quizSessionsTable).omit({ id: true, startedAt: true });
export type InsertQuizSession = z.infer<typeof insertQuizSessionSchema>;
export type QuizSession = typeof quizSessionsTable.$inferSelect;

export const insertScenarioSessionSchema = createInsertSchema(scenarioSessionsTable).omit({ id: true, startedAt: true });
export type InsertScenarioSession = z.infer<typeof insertScenarioSessionSchema>;
export type ScenarioSession = typeof scenarioSessionsTable.$inferSelect;
