import { pgTable, text, serial, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const emergencyLogsTable = pgTable("emergency_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  emergencyType: text("emergency_type").notNull().default("unknown"),
  status: text("status").notNull().default("active"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  description: text("description"),
  aiAnalysis: text("ai_analysis"),
  trackingToken: text("tracking_token"),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmergencyLogSchema = createInsertSchema(emergencyLogsTable).omit({ id: true, createdAt: true });
export type InsertEmergencyLog = z.infer<typeof insertEmergencyLogSchema>;
export type EmergencyLog = typeof emergencyLogsTable.$inferSelect;
