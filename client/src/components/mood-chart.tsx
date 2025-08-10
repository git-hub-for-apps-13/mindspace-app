import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";

const moodLabels = {
  1: "Crisis (1)",
  2: "Very Low (2)",
  3: "Low (3)",
  4: "Below Average (4)",
  5: "Average (5)",
  6: "Above Average (6)",
  7: "Good (7)",
  8: "Very Good (8)",
  9: "Excellent (9)",
  10: "Euphoric (10)"
};

const moodColors = {
  1: "bg-red-700",
  2: "bg-red-600",
  3: "bg-red-400",
  4: "bg-orange-500",
  5: "bg-yellow-500",
  6: "bg-yellow-400",
  7: "bg-green-400",
  8: "bg-green-500",
  9: "bg-green-600",
  10: "bg-green-700"
};

export function MoodChart() {
  const [selectedPeriod, setSelectedPeriod] = useState("today");
  
  const { data: moodData, isLoading, error } = useQuery({
    queryKey: ["/api/mood-trends", selectedPeriod],
    queryFn: () => journalApi.getMoodTrends(selectedPeriod),
  });

  if (isLoading) {
    return (
      <Card className="shadow-sm border border-neutral-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <Skeleton className="h-4 w-20 mb-1" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !moodData) {
    return (
      <Card className="shadow-sm border border-neutral-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Mood Trends</h3>
          <div className="text-center py-8">
            <p className="text-sm text-neutral-600">No mood data available yet.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalEntries = moodData.distribution.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">How You're Feeling</h3>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">7 days</SelectItem>
              <SelectItem value="30days">30 days</SelectItem>
              <SelectItem value="3months">3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 mb-4">
          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((score) => {
            const data = moodData.distribution.find(d => d.score === score);
            const count = data?.count || 0;
            const percentage = totalEntries > 0 ? (count / totalEntries) * 100 : 0;

            return (
              <div key={score}>
                <div className="flex items-center justify-between text-xs text-neutral-600 mb-1">
                  <span>{moodLabels[score as keyof typeof moodLabels]}</span>
                  <span className="font-medium">{Math.round(percentage)}%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-neutral-100 rounded-full h-1.5">
                    <div 
                      className={`${moodColors[score as keyof typeof moodColors]} rounded-full h-1.5 transition-all duration-300`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-xs text-neutral-500 w-8 text-right">{count}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-sm text-neutral-600 pt-4 border-t border-neutral-200">
          <span>Average: {moodData.averageMood}/10</span>
          <span className="text-green-600 flex items-center">
            <TrendingUp className="h-3 w-3 mr-1" />
            {moodData.totalEntries} entries
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
