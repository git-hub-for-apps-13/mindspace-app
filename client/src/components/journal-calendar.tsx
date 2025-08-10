import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";

export function JournalCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { data: entries } = useQuery({
    queryKey: ["/api/journal-entries"],
    queryFn: () => journalApi.getEntries(),
  });

  // Get dates that have journal entries
  const entryDates = new Set(
    entries?.map(entry => new Date(entry.createdAt).toDateString()) || []
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const firstDayWeekday = firstDayOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = lastDayOfMonth.getDate();
  
  // Get days from previous month to fill the grid
  const daysFromPrevMonth = firstDayWeekday;
  const prevMonth = new Date(year, month - 1, 0);
  const daysInPrevMonth = prevMonth.getDate();
  
  // Generate calendar grid
  const calendarDays = [];
  
  // Previous month days (grayed out)
  for (let i = daysFromPrevMonth; i > 0; i--) {
    const day = daysInPrevMonth - i + 1;
    const date = new Date(year, month - 1, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: false,
      hasEntry: entryDates.has(date.toDateString())
    });
  }
  
  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: true,
      hasEntry: entryDates.has(date.toDateString())
    });
  }
  
  // Next month days to fill the grid (up to 42 total days - 6 weeks)
  const remainingDays = 42 - calendarDays.length;
  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(year, month + 1, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: false,
      hasEntry: entryDates.has(date.toDateString())
    });
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const today = new Date().toDateString();

  return (
    <div className="p-4">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Journal Calendar</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={goToPrevMonth}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[100px] text-center">
              {monthNames[month]} {year}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={goToNextMonth}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-xs text-neutral-500 font-medium text-center py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((calDay, index) => {
            const isToday = calDay.date.toDateString() === today;
            
            return (
              <div
                key={index}
                className={`
                  h-8 w-8 flex items-center justify-center text-xs rounded-sm relative
                  ${calDay.isCurrentMonth 
                    ? calDay.hasEntry 
                      ? 'bg-green-100 text-green-800 font-medium' 
                      : 'text-neutral-700 hover:bg-neutral-100'
                    : 'text-neutral-400'
                  }
                  ${isToday ? 'ring-2 ring-blue-500' : ''}
                `}
              >
                {calDay.day}
                {calDay.hasEntry && (
                  <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-4 mt-3 pt-3 border-t border-neutral-200 text-xs text-neutral-600">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-100 rounded-sm"></div>
            <span>Entry made</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 border-2 border-blue-500 rounded-sm"></div>
            <span>Today</span>
          </div>
        </div>
    </div>
  );
}