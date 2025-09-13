import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"), // user, moderator, admin
  skills: text("skills").array().default([]),
  // Expert marketplace fields
  displayName: text("display_name"),
  bio: text("bio"),
  hourlyRate: integer("hourly_rate"), // in cents
  availability: text("availability"),
  ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }),
  ratingCount: integer("rating_count").default(0),
  stripeAccountId: text("stripe_account_id"),
  isVerifiedExpert: boolean("is_verified_expert").default(false),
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
  // Marketplace fields
  budget: integer("budget"), // in cents
  meetLink: text("meet_link"),
  matchScore: numeric("match_score", { precision: 3, scale: 2 }),
  paymentStatus: text("payment_status").notNull().default("unpaid"), // unpaid, escrow, released
  resolutionSummary: text("resolution_summary"),
  aiMatchExplanation: text("ai_match_explanation"),
  preferredTimes: text("preferred_times").array().default([]),
  matchedExpertId: varchar("matched_expert_id"),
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

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticketId: varchar("ticket_id").notNull(),
  userId: varchar("user_id").notNull(),
  expertId: varchar("expert_id").notNull(),
  status: text("status").notNull().default("proposed"), // proposed, scheduled, in_call, completed, canceled
  scheduledAt: timestamp("scheduled_at"),
  durationMin: integer("duration_min"),
  meetLink: text("meet_link"),
  priceCents: integer("price_cents").notNull(),
  currency: text("currency").notNull().default("usd"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("usd"),
  type: text("type").notNull(), // hold, capture, refund
  status: text("status").notNull(), // pending, succeeded, failed, canceled
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  userId: varchar("user_id").notNull(),
  expertId: varchar("expert_id").notNull(),
  rating: integer("rating").notNull(), // 1-5 scale
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  role: true,
  skills: true,
  displayName: true,
  bio: true,
  hourlyRate: true,
  availability: true,
  stripeAccountId: true,
  isVerifiedExpert: true,
});

export const insertTicketSchema = createInsertSchema(tickets).pick({
  title: true,
  description: true,
  priority: true,
  budget: true,
  preferredTimes: true,
}).extend({
  attachments: z.array(z.string()).optional(),
  preferredTimes: z.array(z.string()).optional(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

// Status and Priority enums
export type TicketStatus = 'TODO' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'low' | 'medium' | 'high';
export type PaymentStatus = 'unpaid' | 'escrow' | 'released';
export type SessionStatus = 'proposed' | 'scheduled' | 'in_call' | 'completed' | 'canceled';
export type TransactionType = 'hold' | 'capture' | 'refund';
export type TransactionStatus = 'pending' | 'succeeded' | 'failed' | 'canceled';
export type UserRole = 'user' | 'moderator' | 'admin';

// Analytics Stats interface
export interface AnalyticsStats {
  total: number;
  open: number;
  resolved: number;
  avgResponseTime?: number;
  satisfaction?: number;
  autoResolvedPercent?: number;
}
