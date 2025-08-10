import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { useState } from "react";
import { User } from "lucide-react";

interface MoodTrackingData {
  date: string;
  score: number | null;
  count: number;
}

interface MoodTrackingResponse {
  data: MoodTrackingData[];
  period: number;
  type: string;
}

export function DailyMoodChart() {
  const [period, setPeriod] = useState("7");
  
  const { data: moodResponse, isLoading } = useQuery({
    queryKey: ['mood-trends', period],
    queryFn: async () => {
      const response = await fetch(`/api/mood-trends?period=${period}`);
      if (!response.ok) throw new Error('Failed to fetch mood trends data');
      return response.json();
    }
  });

  // Generate last 7 days and map mood data
  const getLast7Days = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      days.push({
        date: date.toISOString().split('T')[0], // YYYY-MM-DD format
        displayDate: format(date, 'MM/dd'),
        score: null as number | null
      });
    }
    return days;
  };

  const moodData = (() => {
    const last7Days = getLast7Days();
    const moodEntries = moodResponse?.dailyMoods || [];
    
    // Map mood entries to the last 7 days
    return last7Days.map(day => {
      const moodEntry = moodEntries.find(entry => {
        const entryDate = new Date(entry.date).toISOString().split('T')[0];
        return entryDate === day.date;
      });
      
      return {
        date: day.displayDate,
        fullDate: day.date,
        score: moodEntry ? moodEntry.mood : null,
        hasData: !!moodEntry
      };
    });
  })();

  if (isLoading) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Mood from Journaling</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-muted-foreground">Loading mood data...</div>
        </div>
      </div>
    );
  }

  // Always show the chart with last 7 days, even if no mood data
  const hasAnyMoodData = moodData.some(item => item.score !== null);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-neutral-900">Mood from Journaling</h3>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 Days</SelectItem>
            <SelectItem value="30">30 Days</SelectItem>
            <SelectItem value="90">90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={moodData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              domain={[0, 10]}
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => value === 10 ? 'Excellent' : value.toString()}
            />
            <Tooltip 
              labelFormatter={(value) => `${value}`}
              formatter={(value: number | null) => {
                if (value === null) return ['No entry', 'Mood Score'];
                return [`${value}/10`, 'Mood Score'];
              }}
            />
            <Line 
              type="monotone" 
              dataKey="score" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (payload.score === null) return null;
                return <circle cx={cx} cy={cy} r={4} fill="#3b82f6" strokeWidth={2} stroke="#3b82f6" />;
              }}
              connectNulls={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
        
        {!hasAnyMoodData && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
            <div className="text-center">
              <p className="text-neutral-500 text-sm mb-2">No mood data yet</p>
              <p className="text-neutral-400 text-xs">Journal entries will appear here</p>
            </div>
          </div>
        )}
      </div>
        
      {/* Show last 7 days indicator */}
      <div className="mt-2 text-xs text-neutral-500 text-center">
        Last 7 days • {moodData.filter(item => item.score !== null).length} entries
      </div>
      

    </div>
  );
}