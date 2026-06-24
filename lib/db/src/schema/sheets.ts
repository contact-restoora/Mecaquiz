import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const technicalSheetsTable = pgTable("technical_sheets", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().unique(),
  definition: text("definition").notNull(),
  function: text("function").notNull(),
  principle: text("principle").notNull(),
  technicalDescription: text("technical_description").notNull(),
  variants: text("variants").notNull(),
  advantages: text("advantages").notNull(),
  disadvantages: text("disadvantages").notNull(),
  materials: text("materials").notNull(),
  selectionCriteria: text("selection_criteria").notNull(),
  useCases: text("use_cases").notNull(),
  nonUseCases: text("non_use_cases").notNull(),
  failureModes: text("failure_modes").notNull(),
  symptoms: text("symptoms").notNull(),
  causes: text("causes").notNull(),
  diagnosticMethods: text("diagnostic_methods").notNull(),
  installation: text("installation").notNull(),
  dismounting: text("dismounting").notNull(),
  commonErrors: text("common_errors").notNull(),
  maintenanceFrequency: text("maintenance_frequency").notNull(),
  standards: text("standards").notNull(),
  safetyNotes: text("safety_notes").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSheetSchema = createInsertSchema(technicalSheetsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSheet = z.infer<typeof insertSheetSchema>;
export type TechnicalSheet = typeof technicalSheetsTable.$inferSelect;
