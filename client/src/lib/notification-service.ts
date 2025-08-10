import type { UserPreferences } from "@shared/schema";

export class NotificationService {
  private static instance: NotificationService;
  private reminderTimeout: number | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) {
      throw new Error("This browser does not support notifications");
    }

    if (Notification.permission === "granted") {
      return "granted";
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission;
    }

    return "denied";
  }

  async scheduleReminder(preferences: UserPreferences): Promise<void> {
    if (!preferences.notificationsEnabled) {
      this.clearReminder();
      return;
    }

    // Clear existing reminder
    this.clearReminder();

    // Check permission
    const permission = await this.requestPermission();
    if (permission !== "granted") {
      console.warn("Notification permission not granted");
      return;
    }

    // Calculate next reminder time
    const nextReminderTime = this.calculateNextReminderTime(
      preferences.notificationTime,
      preferences.reminderFrequency
    );

    const timeUntilReminder = nextReminderTime.getTime() - Date.now();

    if (timeUntilReminder > 0) {
      this.reminderTimeout = window.setTimeout(() => {
        this.showReminder();
        // Schedule next reminder
        this.scheduleReminder(preferences);
      }, timeUntilReminder);

      console.log(`Next reminder scheduled for: ${nextReminderTime.toLocaleString()}`);
    }
  }

  private calculateNextReminderTime(notificationTime: string, frequency: string): Date {
    const [hours, minutes] = notificationTime.split(':').map(Number);
    const now = new Date();
    const reminderTime = new Date();
    
    reminderTime.setHours(hours, minutes, 0, 0);

    // If reminder time has passed today, schedule for tomorrow
    if (reminderTime <= now) {
      reminderTime.setDate(reminderTime.getDate() + 1);
    }

    // Handle different frequencies
    switch (frequency) {
      case "weekdays":
        // Skip weekends
        while (reminderTime.getDay() === 0 || reminderTime.getDay() === 6) {
          reminderTime.setDate(reminderTime.getDate() + 1);
        }
        break;
      
      case "twice-daily":
        // If current reminder is in the morning, schedule for evening
        if (hours < 12) {
          reminderTime.setHours(20, 0, 0, 0); // 8 PM
          if (reminderTime <= now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
            reminderTime.setHours(8, 0, 0, 0); // 8 AM next day
          }
        }
        break;
      
      case "weekly":
        // Schedule for same time next week
        reminderTime.setDate(reminderTime.getDate() + 7);
        break;
      
      default: // daily
        // Already handled above
        break;
    }

    return reminderTime;
  }

  private showReminder(): void {
    const motivationalMessages = [
      "Time to reflect on your day! How are you feeling?",
      "Your mental health matters. Take a moment to journal.",
      "Ready to check in with yourself? Write a quick entry.",
      "Self-care reminder: How was your day today?",
      "Time for your daily journaling session.",
      "Take a few minutes to reflect and write.",
      "Your thoughts matter. Time to journal!",
      "Building healthy habits - time to write!"
    ];

    const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];

    try {
      const notification = new Notification("MindTrack - Journal Reminder", {
        body: randomMessage,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: "journal-reminder",
        requireInteraction: true
      });

      notification.onclick = () => {
        window.focus();
        window.location.href = "/";
        notification.close();
      };

      // Auto-close after 10 seconds if not interacted with
      setTimeout(() => {
        notification.close();
      }, 10000);

    } catch (error) {
      console.error("Failed to show notification:", error);
    }
  }

  clearReminder(): void {
    if (this.reminderTimeout) {
      clearTimeout(this.reminderTimeout);
      this.reminderTimeout = null;
    }
  }

  // Show immediate test notification
  showTestNotification(): void {
    if (Notification.permission === "granted") {
      new Notification("Journaling Mind Space - The Bipolar Mind - Test Notification", {
        body: "Notifications are working perfectly! You'll receive daily journaling reminders.",
        icon: "/favicon.ico",
        tag: "test-notification"
      });
    }
  }

  // Check if user has journaled today
  async hasJournaledToday(): Promise<boolean> {
    try {
      const response = await fetch("/api/habits/streak");
      const data = await response.json();
      const today = new Date().toISOString().split('T')[0];
      return data.daysWithEntries.includes(today);
    } catch (error) {
      console.error("Failed to check journal status:", error);
      return false;
    }
  }

  // Initialize service with user preferences
  async initialize(): Promise<void> {
    try {
      const response = await fetch("/api/preferences");
      const preferences = await response.json();
      
      if (preferences.notificationsEnabled) {
        await this.scheduleReminder(preferences);
      }
    } catch (error) {
      console.error("Failed to initialize notification service:", error);
    }
  }
}

// Auto-initialize when module loads
const notificationService = NotificationService.getInstance();
notificationService.initialize();

export default notificationService;