import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"), // user, moderator, admin
  skills: text("skills").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("TODO"), // TODO, IN_PROGRESS, RESOLVED, CLOSED
  priority: text("priority").notNull().default("medium"), // low, medium, high
  createdBy: varchar("created_by").notNull(),
  assignedTo: varchar("assigned_to"),
  helpfulNotes: text("helpful_notes"),
  relatedSkills: text("related_skills").array().default([]),
  sentimentScore: integer("sentiment_score"), // 1-5 scale
  escalationRisk: text("escalation_risk").default("low"), // low, medium, high
  aiSuggestions: text("ai_suggestions"),
  attachments: text("attachments").array().default([]),
  comments: text("comments").array().default([]), // JSON strings of comment objects
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // ticket_assigned, ticket_updated, mention, etc.
  read: boolean("read").default(false),
  ticketId: varchar("ticket_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  role: true,
  skills: true,
});

export const insertTicketSchema = createInsertSchema(tickets).pick({
  title: true,
  description: true,
  priority: true,
}).extend({
  attachments: z.array(z.string()).optional(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Status and Priority enums
export type TicketStatus = 'TODO' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'low' | 'medium' | 'high';

// Analytics Stats interface
export interface AnalyticsStats {
  total: number;
  open: number;
  resolved: number;
  avgResponseTime?: number;
  satisfaction?: number;
  autoResolvedPercent?: number;
}
