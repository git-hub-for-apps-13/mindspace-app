import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronLeft, ChevronRight, Target, TrendingUp, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { HabitStreakData, HabitTracking } from "@shared/schema";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function HabitCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Get streak data
  const { data: streakData } = useQuery<HabitStreakData>({
    queryKey: ["/api/habits/streak"],
  });

  // Get calendar data for current month
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  const { data: calendarData } = useQuery<HabitTracking[]>({
    queryKey: ["/api/habits/calendar", startOfMonth.toISOString().split('T')[0], endOfMonth.toISOString().split('T')[0]],
  });

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - firstDayOfMonth.getDay());
    
    const days = [];
    const currentDateStr = new Date().toISOString().split('T')[0];
    
    // Create calendar grid
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dateStr = date.toISOString().split('T')[0];
      const isCurrentMonth = date.getMonth() === month;
      const isToday = dateStr === currentDateStr;
      const hasEntry = calendarData?.some(entry => entry.date === dateStr && entry.hasEntry);
      const isFuture = date > new Date();
      
      days.push(
        <div
          key={dateStr}
          className={`
            aspect-square flex items-center justify-center text-sm relative
            ${!isCurrentMonth ? 'text-neutral-300' : 'text-neutral-700'}
            ${isToday ? 'font-bold' : ''}
            ${isFuture ? 'opacity-50' : ''}
          `}
        >
          <span className="z-10 relative">{date.getDate()}</span>
          {hasEntry && (
            <div className="absolute inset-0 bg-green-100 border-2 border-green-400 rounded-lg flex items-center justify-center">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
            </div>
          )}
          {isToday && !hasEntry && (
            <div className="absolute inset-0 border-2 border-blue-400 rounded-lg" />
          )}
        </div>
      );
    }
    
    return days;
  };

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

  return (
    <div className="space-y-6">
      {/* Streak Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-neutral-600">Current Streak</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {streakData?.currentStreak || 0} {getStreakEmoji(streakData?.currentStreak || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-neutral-600">Best Streak</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {streakData?.longestStreak || 0} days
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-neutral-600">Total Entries</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {streakData?.totalEntries || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress to Goal */}
      {streakData && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-neutral-700">Progress to {streakData.streakGoal}-day goal</p>
              <Badge variant={streakData.currentStreak >= streakData.streakGoal ? "default" : "secondary"}>
                {streakData.currentStreak}/{streakData.streakGoal}
              </Badge>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Journaling Calendar</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="font-medium min-w-[140px] text-center">
                {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Legend */}
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-100 border-2 border-green-400 rounded flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                </div>
                <span className="text-neutral-600">Journal Entry</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-blue-400 rounded" />
                <span className="text-neutral-600">Today</span>
              </div>
            </div>
            
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {DAYS.map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-neutral-500">
                  {day}
                </div>
              ))}
              
              {/* Calendar days */}
              {renderCalendar()}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}