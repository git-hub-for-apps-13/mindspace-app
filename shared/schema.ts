import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date, varchar, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  password: text("password").notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  subscriptionStatus: varchar("subscription_status", { length: 50 }).default("inactive").notNull(), // trial, active, inactive, expired, cancelled
  trialEndsAt: timestamp("trial_ends_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  inputMethod: text("input_method").notNull(), // 'text' or 'voice'
  transcriptionConfidence: integer("transcription_confidence"), // 0-100 for voice entries
  createdAt: timestamp("created_at").defaultNow().notNull(),
  analyzedAt: timestamp("analyzed_at"),
});

export const aiInsights = pgTable("ai_insights", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  entryId: integer("entry_id").references(() => journalEntries.id).notNull(),
  moodScore: integer("mood_score").notNull(), // 1-5 scale
  moodIndicators: text("mood_indicators").array().notNull(),
  patterns: jsonb("patterns").$type<{
    type: 'positive' | 'warning' | 'insight';
    title: string;
    description: string;
    confidence: number;
  }[]>().notNull(),
  keywords: text("keywords").array().notNull(),
  riskFactors: text("risk_factors").array().notNull(),
  copingStrategies: text("coping_strategies").array().notNull(),
  recommendations: text("recommendations").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habitTracking = pgTable("habit_tracking", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  date: date("date").notNull(),
  hasEntry: boolean("has_entry").default(false).notNull(),
  streakCount: integer("streak_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  notificationsEnabled: boolean("notifications_enabled").default(true).notNull(),
  notificationTime: text("notification_time").default("20:00").notNull(), // 8 PM default
  streakGoal: integer("streak_goal").default(7).notNull(), // 7 days default
  reminderFrequency: text("reminder_frequency").default("daily").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const nutritionTracking = pgTable("nutrition_tracking", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  totalCalories: integer("total_calories").notNull(),
  fatsPercentage: text("fats_percentage").notNull(),
  proteinPercentage: text("protein_percentage").notNull(),
  carbsPercentage: text("carbs_percentage").notNull(),
  macroScore: integer("macro_score").notNull(), // 1-10 scale
  analysis: text("analysis").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const medicationTracking = pgTable("medication_tracking", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  medicationEntry: jsonb("medication_entry").notNull(),
  sideEffects: text("side_effects"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  userId: true,
  createdAt: true,
  analyzedAt: true,
});

export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  createdAt: true,
});

export const insertHabitTrackingSchema = createInsertSchema(habitTracking).omit({
  id: true,
  createdAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNutritionTrackingSchema = createInsertSchema(nutritionTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicationTrackingSchema = createInsertSchema(medicationTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type LoginData = z.infer<typeof loginSchema>;
export type SignupData = z.infer<typeof signupSchema>;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertHabitTracking = z.infer<typeof insertHabitTrackingSchema>;
export type HabitTracking = typeof habitTracking.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;

export type InsertNutritionTracking = z.infer<typeof insertNutritionTrackingSchema>;
export type NutritionTracking = typeof nutritionTracking.$inferSelect;

export type InsertMedicationTracking = z.infer<typeof insertMedicationTrackingSchema>;
export type MedicationTracking = typeof medicationTracking.$inferSelect;

// Combined type for journal entries with insights
export type JournalEntryWithInsights = JournalEntry & {
  insights?: AiInsight;
};

// Habit streak data type
export type HabitStreakData = {
  currentStreak: number;
  longestStreak: number;
  totalEntries: number;
  streakGoal: number;
  daysWithEntries: string[]; // ISO date strings
};

// Subscription types
export type SubscriptionStatus = "trial" | "active" | "cancelled" | "expired";

export interface UserWithSubscription extends User {
  subscriptionStatus: string;
  trialEndDate: string | null;
}
