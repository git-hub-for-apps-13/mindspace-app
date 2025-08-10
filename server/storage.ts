import { 
  users,
  journalEntries, 
  aiInsights,
  habitTracking,
  userPreferences,
  nutritionTracking,
  medicationTracking,
  type User,
  type InsertUser,
  type UserWithSubscription,
  type JournalEntry, 
  type InsertJournalEntry, 
  type AiInsight, 
  type InsertAiInsight,
  type JournalEntryWithInsights,
  type HabitTracking,
  type InsertHabitTracking,
  type UserPreferences,
  type InsertUserPreferences,
  type NutritionTracking,
  type InsertNutritionTracking,
  type MedicationTracking,
  type InsertMedicationTracking,
  type HabitStreakData
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql, or, like } from "drizzle-orm";

export interface IStorage {
  // User Management
  createUser(user: InsertUser): Promise<User>;
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  
  // Journal Entries
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntry(id: number): Promise<JournalEntry | undefined>;
  getAllJournalEntries(userId: number): Promise<JournalEntry[]>;
  getRecentJournalEntries(userId: number, limit?: number): Promise<JournalEntryWithInsights[]>;
  updateJournalEntry(id: number, entry: Partial<JournalEntry>): Promise<JournalEntry | undefined>;
  
  // AI Insights
  createAiInsight(insight: InsertAiInsight): Promise<AiInsight>;
  getInsightByEntryId(entryId: number): Promise<AiInsight | undefined>;
  getRecentInsights(userId: number, limit?: number): Promise<AiInsight[]>;

  // Habit Tracking
  updateHabitTracking(userId: number, date: string): Promise<HabitTracking>;
  getHabitStreakData(userId: number): Promise<HabitStreakData>;
  getHabitCalendarData(userId: number, startDate: string, endDate: string): Promise<HabitTracking[]>;
  
  // User Preferences
  getUserPreferences(userId: number): Promise<UserPreferences>;
  updateUserPreferences(userId: number, prefs: Partial<InsertUserPreferences>): Promise<UserPreferences>;
  
  // Subscription Management
  updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateSubscriptionStatus(userId: number, status: string): Promise<User>;
  getUserWithSubscription(userId: number): Promise<UserWithSubscription | undefined>;
  
  // Nutrition Tracking
  saveNutritionTracking(userId: number, data: InsertNutritionTracking): Promise<NutritionTracking>;
  getNutritionTrackingData(userId: number, startDate: string, endDate: string): Promise<NutritionTracking[]>;
  searchNutritionEntries(userId: number, query: string): Promise<NutritionTracking[]>;
  
  // Medication Tracking
  saveMedicationTracking(userId: number, data: InsertMedicationTracking): Promise<MedicationTracking>;
  getMedicationTrackingData(userId: number, startDate?: string, endDate?: string): Promise<MedicationTracking[]>;
}

export class DatabaseStorage implements IStorage {
  // User Management
  async createUser(insertUser: InsertUser): Promise<User> {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7); // 7-day trial
    
    const [user] = await db.insert(users).values({
      ...insertUser,
      subscriptionStatus: "trial",
      trialEndsAt,
    }).returning();
    return user;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    return entry || undefined;
  }

  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const [entry] = await db
      .insert(journalEntries)
      .values(insertEntry)
      .returning();
    return entry;
  }

  async getAllJournalEntries(userId: number): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  async getRecentJournalEntries(userId: number, limit = 10): Promise<JournalEntryWithInsights[]> {
    const entries = await db.select().from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(limit);
    
    const entriesWithInsights = await Promise.all(
      entries.map(async (entry) => {
        const insights = await this.getInsightByEntryId(entry.id);
        return { ...entry, insights };
      })
    );

    return entriesWithInsights;
  }

  async updateJournalEntry(id: number, updateData: Partial<JournalEntry>): Promise<JournalEntry | undefined> {
    const [updatedEntry] = await db
      .update(journalEntries)
      .set(updateData)
      .where(eq(journalEntries.id, id))
      .returning();
    return updatedEntry || undefined;
  }

  async createAiInsight(insertInsight: InsertAiInsight): Promise<AiInsight> {
    const [insight] = await db
      .insert(aiInsights)
      .values(insertInsight as any)
      .returning();
    return insight;
  }

  async getInsightByEntryId(entryId: number): Promise<AiInsight | undefined> {
    const [insight] = await db.select().from(aiInsights).where(eq(aiInsights.entryId, entryId));
    return insight || undefined;
  }

  async getRecentInsights(userId: number, limit = 5): Promise<AiInsight[]> {
    return await db.select().from(aiInsights)
      .where(eq(aiInsights.userId, userId))
      .orderBy(desc(aiInsights.createdAt))
      .limit(limit);
  }

  // Habit Tracking Methods
  async updateHabitTracking(userId: number, date: string): Promise<HabitTracking> {
    const dateStr = date.includes('T') ? date.split('T')[0] : date; // Ensure date format
    
    // Check if record exists for this date and user
    const [existing] = await db.select().from(habitTracking).where(
      and(eq(habitTracking.date, dateStr), eq(habitTracking.userId, userId))
    );
    
    if (existing) {
      // Update existing record
      const [updated] = await db
        .update(habitTracking)
        .set({ hasEntry: true })
        .where(eq(habitTracking.date, dateStr))
        .returning();
      return updated;
    } else {
      // Create new record
      const [created] = await db
        .insert(habitTracking)
        .values({ date: dateStr, hasEntry: true, streakCount: 0 })
        .returning();
      return created;
    }
  }

  async getHabitStreakData(userId: number): Promise<HabitStreakData> {
    // Get all habit records ordered by date for this user
    const records = await db.select().from(habitTracking)
      .where(and(eq(habitTracking.userId, userId), eq(habitTracking.hasEntry, true)))
      .orderBy(desc(habitTracking.date));
    
    const today = new Date().toISOString().split('T')[0];
    const daysWithEntries = records.map(r => r.date);
    
    // Calculate current streak
    let currentStreak = 0;
    let checkDate = new Date(today);
    
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (daysWithEntries.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 0;
    const sortedDates = daysWithEntries.sort();
    
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const dayDiff = Math.abs(currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
        
        if (dayDiff === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
    
    // Get user preferences for streak goal
    const preferences = await this.getUserPreferences();
    
    return {
      currentStreak,
      longestStreak,
      totalEntries: daysWithEntries.length,
      streakGoal: preferences.streakGoal,
      daysWithEntries
    };
  }

  async getHabitCalendarData(startDate: string, endDate: string): Promise<HabitTracking[]> {
    return await db.select().from(habitTracking)
      .where(and(
        gte(habitTracking.date, startDate),
        lte(habitTracking.date, endDate)
      ))
      .orderBy(habitTracking.date);
  }

  // User Preferences Methods
  async getUserPreferences(): Promise<UserPreferences> {
    const [preferences] = await db.select().from(userPreferences).limit(1);
    
    if (!preferences) {
      // Create default preferences
      const [created] = await db
        .insert(userPreferences)
        .values({
          notificationsEnabled: true,
          notificationTime: "20:00",
          streakGoal: 7,
          reminderFrequency: "daily"
        })
        .returning();
      return created;
    }
    
    return preferences;
  }

  async updateUserPreferences(prefs: Partial<InsertUserPreferences>): Promise<UserPreferences> {
    const existing = await this.getUserPreferences();
    
    const [updated] = await db
      .update(userPreferences)
      .set({ ...prefs, updatedAt: new Date() })
      .where(eq(userPreferences.id, existing.id))
      .returning();
    
    return updated;
  }

  // Subscription Management
  async updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const updateData: any = { 
      stripeCustomerId,
      updatedAt: new Date()
    };
    
    if (stripeSubscriptionId) {
      updateData.stripeSubscriptionId = stripeSubscriptionId;
      updateData.subscriptionStatus = "active";
    }

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  async updateSubscriptionStatus(userId: number, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        subscriptionStatus: status,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  async getUserWithSubscription(userId: number): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;
    
    // Check if trial is still active
    const now = new Date();
    const isTrialActive = user.subscriptionStatus === "trial" && 
                         user.trialEndsAt && 
                         user.trialEndsAt > now;
    
    const isPremium = user.subscriptionStatus === "active";
    
    return {
      ...user,
      isTrialActive,
      isPremium,
      hasAccess: (feature: string) => {
        if (feature === "journaling") return isTrialActive || isPremium;
        return isPremium; // All other features require premium
      }
    } as any;
  }

  // Nutrition Tracking
  async saveNutritionTracking(userId: number, data: InsertNutritionTracking): Promise<NutritionTracking> {
    // Check if entry exists for this date
    const [existing] = await db
      .select()
      .from(nutritionTracking)
      .where(and(eq(nutritionTracking.userId, userId), eq(nutritionTracking.date, data.date)));

    if (existing) {
      // Update existing entry
      const [updated] = await db
        .update(nutritionTracking)
        .set({
          ...data,
          updatedAt: new Date()
        })
        .where(eq(nutritionTracking.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new entry
      const [created] = await db
        .insert(nutritionTracking)
        .values({ ...data, userId })
        .returning();
      return created;
    }
  }

  async getNutritionTrackingData(userId: number, startDate: string, endDate: string): Promise<NutritionTracking[]> {
    return db
      .select()
      .from(nutritionTracking)
      .where(
        and(
          eq(nutritionTracking.userId, userId),
          gte(nutritionTracking.date, startDate),
          lte(nutritionTracking.date, endDate)
        )
      )
      .orderBy(nutritionTracking.date);
  }

  async searchNutritionEntries(userId: number, query: string): Promise<NutritionTracking[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    return db
      .select()
      .from(nutritionTracking)
      .where(
        and(
          eq(nutritionTracking.userId, userId),
          like(nutritionTracking.analysis, searchTerm)
        )
      )
      .orderBy(desc(nutritionTracking.date))
      .limit(20);
  }

  async saveMedicationTracking(userId: number, data: InsertMedicationTracking): Promise<MedicationTracking> {
    // Check if entry exists for this date
    const existing = await db
      .select()
      .from(medicationTracking)
      .where(
        and(
          eq(medicationTracking.userId, userId),
          eq(medicationTracking.date, data.date)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Update existing entry
      const [updated] = await db
        .update(medicationTracking)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(medicationTracking.id, existing[0].id))
        .returning();
      return updated;
    } else {
      // Create new entry
      const [created] = await db
        .insert(medicationTracking)
        .values({ ...data, userId })
        .returning();
      return created;
    }
  }

  async getMedicationTrackingData(userId: number, startDate?: string, endDate?: string): Promise<MedicationTracking[]> {
    let query = db
      .select()
      .from(medicationTracking)
      .where(eq(medicationTracking.userId, userId));

    if (startDate && endDate) {
      query = query.where(
        and(
          eq(medicationTracking.userId, userId),
          gte(medicationTracking.date, startDate),
          lte(medicationTracking.date, endDate)
        )
      );
    }

    return query.orderBy(medicationTracking.date);
  }

  // Subscription management methods
  async updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const updateData: any = {
      stripeCustomerId,
      updatedAt: new Date()
    };
    
    if (stripeSubscriptionId) {
      updateData.stripeSubscriptionId = stripeSubscriptionId;
    }
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  async updateSubscriptionStatus(userId: number, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        subscriptionStatus: status,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  async getUserWithSubscription(userId: number): Promise<UserWithSubscription | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return undefined;
    
    return {
      ...user,
      subscriptionStatus: user.subscriptionStatus || 'inactive',
      trialEndDate: user.trialEndsAt?.toISOString() || null,
    };
  }
}

export const storage = new DatabaseStorage();
