import { pgTable, serial, integer, text, jsonb, real, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scenariosTable = pgTable("scenarios", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  level: integer("level").notNull(),
  environment: text("environment").notNull(),
  machine: text("machine").notNull(),
  operatorCall: text("operator_call").notNull(),
  symptom: text("symptom").notNull(),
  machineHistory: text("machine_history").notNull(),
  lastInterventions: text("last_interventions").notNull(),
  categoryId: integer("category_id").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull().default(30),
  availableTools: jsonb("available_tools").$type<string[]>(),
  availableEpi: jsonb("available_epi").$type<string[]>(),
  availableMeasurements: jsonb("available_measurements").$type<string[]>(),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [
  index("scenarios_level_idx").on(t.level),
  index("scenarios_category_idx").on(t.categoryId),
]);

export const scenarioStepsTable = pgTable("scenario_steps", {
  id: serial("id").primaryKey(),
  scenarioId: integer("scenario_id").notNull(),
  stepNumber: integer("step_number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(),
  options: jsonb("options").notNull().$type<string[]>(),
  correctOptions: jsonb("correct_options").notNull().$type<number[]>(),
  isMultipleValid: integer("is_multiple_valid").notNull().default(0),
  hint: text("hint").notNull(),
  explanation: text("explanation"),
  scoreWeight: real("score_weight").notNull().default(1.0),
}, (t) => [
  index("scenario_steps_scenario_idx").on(t.scenarioId),
]);

export const insertScenarioSchema = createInsertSchema(scenariosTable).omit({ id: true, createdAt: true });
export type InsertScenario = z.infer<typeof insertScenarioSchema>;
export type Scenario = typeof scenariosTable.$inferSelect;

export const insertScenarioStepSchema = createInsertSchema(scenarioStepsTable).omit({ id: true });
export type InsertScenarioStep = z.infer<typeof insertScenarioStepSchema>;
export type ScenarioStep = typeof scenarioStepsTable.$inferSelect;
