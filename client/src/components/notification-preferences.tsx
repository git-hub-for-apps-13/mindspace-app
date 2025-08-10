import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Clock, Target, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { t } from "@/lib/i18n";
import type { UserPreferences } from "@shared/schema";

export function NotificationPreferences() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: preferences, isLoading } = useQuery({
    queryKey: ["/api/notification-preferences"],
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: (updates: any) => 
      apiRequest("/api/notification-preferences", "POST", updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notification-preferences"] });
      toast({
        title: t("savePreferences"),
        description: "Your notification preferences have been saved.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleToggleNotifications = (enabled: boolean) => {
    updatePreferencesMutation.mutate({ 
      notificationsEnabled: enabled,
      reminderTime: preferences?.reminderTime || '09:00',
      reminderFrequency: preferences?.reminderFrequency || 'daily'
    });
  };

  const handleTimeChange = (time: string) => {
    updatePreferencesMutation.mutate({ 
      notificationsEnabled: preferences?.notificationsEnabled || false,
      reminderTime: time,
      reminderFrequency: preferences?.reminderFrequency || 'daily'
    });
  };

  const handleFrequencyChange = (frequency: string) => {
    updatePreferencesMutation.mutate({ 
      notificationsEnabled: preferences?.notificationsEnabled || false,
      reminderTime: preferences?.reminderTime || '09:00',
      reminderFrequency: frequency
    });
  };

  const handleGoalChange = (goal: number[]) => {
    // This would be handled separately if needed for streak goals
    console.log('Streak goal changed to:', goal[0]);
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast({
        title: "Not Supported",
        description: "Your browser doesn't support notifications.",
        variant: "destructive",
      });
      return;
    }

    if (Notification.permission === "granted") {
      // Test notification
      new Notification("MindTrack", {
        body: "Notifications are working! You'll receive daily journaling reminders.",
        icon: "/favicon.ico",
      });
      toast({
        title: "Test Notification Sent",
        description: "Check if you received the notification!",
      });
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("MindTrack", {
          body: "Great! You'll now receive daily journaling reminders.",
          icon: "/favicon.ico",
        });
        toast({
          title: "Notifications Enabled",
          description: "You'll receive daily journaling reminders.",
        });
      } else {
        toast({
          title: "Permission Denied",
          description: "Enable notifications in your browser settings to receive reminders.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Permission Denied",
        description: "Enable notifications in your browser settings to receive reminders.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
            <div className="h-8 bg-neutral-200 rounded"></div>
            <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const timeOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return { value: `${hour}:00`, label: `${i}:00` };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bell className="w-5 h-5" />
          <span>Notification Preferences</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable/Disable Notifications */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="notifications-enabled" className="text-lg font-medium">Daily Reminders</Label>
                <p className="text-sm text-neutral-600">
                  Get a gentle reminder to write in your journal every day
                </p>
              </div>
            </div>
            <Switch
              id="notifications-enabled"
              checked={preferences?.notificationsEnabled || false}
              onCheckedChange={handleToggleNotifications}
              disabled={updatePreferencesMutation.isPending}
            />
          </div>
        </div>

        {preferences?.notificationsEnabled && (
          <>
            {/* Notification Time */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-neutral-600" />
                <Label>Reminder Time</Label>
              </div>
              <Select 
                value={preferences.notificationTime} 
                onValueChange={handleTimeChange}
                disabled={updatePreferencesMutation.isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reminder Frequency */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-neutral-600" />
                <Label>Reminder Frequency</Label>
              </div>
              <Select 
                value={preferences.reminderFrequency} 
                onValueChange={handleFrequencyChange}
                disabled={updatePreferencesMutation.isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekdays">Weekdays Only</SelectItem>
                  <SelectItem value="twice-daily">Twice Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Browser Notification Permission */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
              <div className="flex items-center space-x-2">
                <Bell className="w-4 h-4 text-blue-600" />
                <p className="text-sm font-medium text-blue-900">Browser Notifications</p>
              </div>
              <p className="text-sm text-blue-800">
                Enable browser notifications to receive reminders even when the app is closed.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={requestNotificationPermission}
                className="border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                {Notification.permission === "granted" ? "Test Notification" : "Enable Notifications"}
              </Button>
            </div>
          </>
        )}

        {/* Streak Goal */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-neutral-600" />
            <Label>Streak Goal</Label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-600">
                {preferences?.streakGoal || 7} consecutive days
              </span>
              <span className="text-xs text-neutral-500">
                {preferences?.streakGoal === 7 ? "Default" : "Custom"}
              </span>
            </div>
            <Slider
              value={[preferences?.streakGoal || 7]}
              onValueChange={handleGoalChange}
              min={3}
              max={30}
              step={1}
              className="w-full"
              disabled={updatePreferencesMutation.isPending}
            />
            <div className="flex justify-between text-xs text-neutral-500">
              <span>3 days</span>
              <span>30 days</span>
            </div>
          </div>
        </div>

        {/* Status */}
        {updatePreferencesMutation.isPending && (
          <div className="text-sm text-neutral-600 text-center">
            Saving preferences...
          </div>
        )}
      </CardContent>
    </Card>
  );
}