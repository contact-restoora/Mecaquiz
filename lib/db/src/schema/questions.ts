import { pgTable, serial, integer, text, boolean, jsonb, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionsTable = pgTable("questions", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull(),
  format: text("format").notNull(), // qcm, vrai_faux, association, identification, cas_pratique, diagnostic, outil, methode
  question: text("question").notNull(),
  options: jsonb("options").notNull().$type<string[]>(),
  correctAnswer: integer("correct_answer"),
  correctAnswers: jsonb("correct_answers").$type<number[]>(),
  correctBool: boolean("correct_bool"),
  explanation: text("explanation").notNull(),
  wrongExplanations: jsonb("wrong_explanations").$type<string[]>(),
  industrialApplication: text("industrial_application"),
  commonErrors: text("common_errors"),
  bestPractices: text("best_practices"),
  difficulty: integer("difficulty").notNull().default(1),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [
  index("questions_category_idx").on(t.categoryId),
  index("questions_format_idx").on(t.format),
  index("questions_difficulty_idx").on(t.difficulty),
]);

export const insertQuestionSchema = createInsertSchema(questionsTable).omit({ id: true, createdAt: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionsTable.$inferSelect;
