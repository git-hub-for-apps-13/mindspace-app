import { useQuery } from "@tanstack/react-query";
import { Calendar, Flame, Target, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { HabitStreakData } from "@shared/schema";

interface HabitTrackerWidgetProps {
  onViewFullCalendar?: () => void;
}

export function HabitTrackerWidget({ onViewFullCalendar }: HabitTrackerWidgetProps) {
  const { data: streakData, isLoading } = useQuery<HabitStreakData>({
    queryKey: ["/api/habits/streak"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Habit Tracker</span>
          </CardTitle>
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

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return "🔥";
    if (streak >= 14) return "⭐";
    if (streak >= 7) return "✨";
    if (streak >= 3) return "🌟";
    return "💫";
  };

  const getProgressPercentage = () => {
    if (!streakData) return 0;
    return Math.min(100, (streakData.currentStreak / streakData.streakGoal) * 100);
  };

  const getMotivationalMessage = () => {
    if (!streakData) return "Start your journaling journey today!";
    
    const { currentStreak, streakGoal } = streakData;
    
    if (currentStreak === 0) {
      return "Ready to start a new streak? Write your first entry today!";
    }
    if (currentStreak >= streakGoal) {
      return `Amazing! You've reached your ${streakGoal}-day goal! Keep going!`;
    }
    if (currentStreak >= streakGoal * 0.8) {
      return `So close! Just ${streakGoal - currentStreak} more days to reach your goal!`;
    }
    if (currentStreak >= 7) {
      return `Great job! You're building a strong habit!`;
    }
    if (currentStreak >= 3) {
      return `You're on a roll! Keep the momentum going!`;
    }
    return `Good start! ${streakGoal - currentStreak} days to reach your goal!`;
  };

  // Generate mini calendar for last 7 days
  const renderMiniCalendar = () => {
    if (!streakData) return null;
    
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const hasEntry = streakData.daysWithEntries.includes(dateStr);
      const isToday = i === 0;
      
      days.push(
        <div
          key={dateStr}
          className={`
            w-6 h-6 rounded-full flex items-center justify-center text-xs
            ${hasEntry 
              ? 'bg-green-500 text-white' 
              : 'bg-neutral-200 text-neutral-500'
            }
            ${isToday ? 'ring-2 ring-blue-400' : ''}
          `}
        >
          {date.getDate()}
        </div>
      );
    }
    
    return (
      <div className="flex items-center space-x-1">
        {days}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Habit Tracker</span>
          </div>
          {onViewFullCalendar && (
            <Button variant="outline" size="sm" onClick={onViewFullCalendar}>
              View Calendar
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Streak */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Flame className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-neutral-600">Current Streak</p>
              <p className="text-xl font-bold text-neutral-900">
                {streakData?.currentStreak || 0} days {getStreakEmoji(streakData?.currentStreak || 0)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500">Best: {streakData?.longestStreak || 0} days</p>
            <p className="text-xs text-neutral-500">Total: {streakData?.totalEntries || 0} entries</p>
          </div>
        </div>

        {/* Progress to Goal */}
        {streakData && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-600">Goal Progress</p>
              <Badge variant={streakData.currentStreak >= streakData.streakGoal ? "default" : "secondary"}>
                {streakData.currentStreak}/{streakData.streakGoal}
              </Badge>
            </div>
            <Progress value={getProgressPercentage()} className="h-2" />
          </div>
        )}

        {/* Mini Calendar - Last 7 Days */}
        <div className="space-y-2">
          <p className="text-sm text-neutral-600">Last 7 Days</p>
          {renderMiniCalendar()}
        </div>

        {/* Motivational Message */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">{getMotivationalMessage()}</p>
        </div>

        {/* Quick Action */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2 text-sm text-neutral-600">
            <Bell className="w-4 h-4" />
            <span>Daily reminder at 8:00 PM</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}