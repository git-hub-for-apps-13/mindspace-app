import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Calendar, TrendingUp, TrendingDown, BarChart3, Brain, Clock, Tag, Apple, Pill, Dumbbell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { useState } from "react";
import type { JournalEntryWithInsights } from "@shared/schema";

interface ThemeAnalysis {
  theme: string;
  frequency: number;
  percentage: number;
  moodAverage: number;
  trend: 'improving' | 'declining' | 'stable';
  keywords: string[];
}

interface MoodDistribution {
  range: string;
  count: number;
  percentage: number;
  color: string;
}

interface PeriodSummary {
  totalEntries: number;
  averageMood: number;
  mostCommonThemes: string[];
  riskFactors: string[];
  copingStrategies: string[];
  moodTrend: 'improving' | 'declining' | 'stable';
}

export function JournalSummary() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const { data: entries, isLoading } = useQuery({
    queryKey: ["/api/journal-entries"],
    queryFn: () => journalApi.getEntries(),
  });

  const { data: insights } = useQuery({
    queryKey: ["/api/insights/recent"],
    queryFn: () => journalApi.getRecentInsights(),
  });

  const getFilteredEntries = (entries: JournalEntryWithInsights[]) => {
    if (!entries) return [];
    
    const now = new Date();
    let cutoffDate: Date;
    
    switch (timeRange) {
      case '7d':
        cutoffDate = subDays(now, 7);
        break;
      case '30d':
        cutoffDate = subDays(now, 30);
        break;
      case '90d':
        cutoffDate = subDays(now, 90);
        break;
      default:
        return entries;
    }
    
    return entries.filter(entry => new Date(entry.createdAt) >= cutoffDate);
  };

  const analyzeThemes = (entries: JournalEntryWithInsights[]): ThemeAnalysis[] => {
    if (!entries || entries.length === 0) return [];

    const themeMap = new Map<string, {
      count: number;
      moods: number[];
      keywords: Set<string>;
    }>();

    entries.forEach(entry => {
      if (entry.insights) {
        const mood = entry.insights.moodScore;
        
        // Analyze keywords for themes
        entry.insights.keywords.forEach(keyword => {
          const theme = keyword.toLowerCase();
          if (!themeMap.has(theme)) {
            themeMap.set(theme, { count: 0, moods: [], keywords: new Set() });
          }
          const themeData = themeMap.get(theme)!;
          themeData.count++;
          themeData.moods.push(mood);
          themeData.keywords.add(keyword);
        });

        // Analyze coping strategies as themes
        entry.insights.copingStrategies.forEach(strategy => {
          const theme = strategy.replace(/_/g, ' ');
          if (!themeMap.has(theme)) {
            themeMap.set(theme, { count: 0, moods: [], keywords: new Set() });
          }
          const themeData = themeMap.get(theme)!;
          themeData.count++;
          themeData.moods.push(mood);
          themeData.keywords.add(strategy);
        });
      }
    });

    const themes: ThemeAnalysis[] = Array.from(themeMap.entries())
      .filter(([_, data]) => data.count >= 2) // Only include themes that appear multiple times
      .map(([theme, data]) => {
        const averageMood = data.moods.reduce((sum, mood) => sum + mood, 0) / data.moods.length;
        const frequency = data.count;
        const percentage = (frequency / entries.length) * 100;
        
        // Determine trend based on mood progression
        const recentMoods = data.moods.slice(-3);
        const earlyMoods = data.moods.slice(0, 3);
        const recentAvg = recentMoods.reduce((sum, mood) => sum + mood, 0) / recentMoods.length;
        const earlyAvg = earlyMoods.reduce((sum, mood) => sum + mood, 0) / earlyMoods.length;
        
        let trend: 'improving' | 'declining' | 'stable' = 'stable';
        if (recentAvg > earlyAvg + 0.5) trend = 'improving';
        else if (recentAvg < earlyAvg - 0.5) trend = 'declining';

        return {
          theme,
          frequency,
          percentage,
          moodAverage: averageMood,
          trend,
          keywords: Array.from(data.keywords).slice(0, 5)
        };
      })
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);

    return themes;
  };

  const analyzeMoodDistribution = (entries: JournalEntryWithInsights[]): MoodDistribution[] => {
    if (!entries || entries.length === 0) return [];

    const ranges = [
      { range: 'Severe Depression (1-3)', min: 1, max: 3, color: 'bg-red-500' },
      { range: 'Stable (4-6)', min: 4, max: 6, color: 'bg-yellow-500' },
      { range: 'Mild Elevation (7-8)', min: 7, max: 8, color: 'bg-orange-500' },
      { range: 'Mania (9-10)', min: 9, max: 10, color: 'bg-red-600' }
    ];

    const totalEntries = entries.filter(entry => entry.insights).length;
    
    return ranges.map(({ range, min, max, color }) => {
      const count = entries.filter(entry => 
        entry.insights && 
        entry.insights.moodScore >= min && 
        entry.insights.moodScore <= max
      ).length;
      
      return {
        range,
        count,
        percentage: totalEntries > 0 ? (count / totalEntries) * 100 : 0,
        color
      };
    });
  };

  const generatePeriodSummary = (entries: JournalEntryWithInsights[]): PeriodSummary => {
    const analyzedEntries = entries.filter(entry => entry.insights);
    
    if (analyzedEntries.length === 0) {
      return {
        totalEntries: 0,
        averageMood: 0,
        mostCommonThemes: [],
        riskFactors: [],
        copingStrategies: [],
        moodTrend: 'stable'
      };
    }

    const totalMood = analyzedEntries.reduce((sum, entry) => sum + entry.insights!.moodScore, 0);
    const averageMood = totalMood / analyzedEntries.length;

    // Get most common themes
    const themes = analyzeThemes(entries);
    const mostCommonThemes = themes.slice(0, 3).map(theme => theme.theme);

    // Aggregate risk factors and coping strategies
    const riskFactorMap = new Map<string, number>();
    const copingStrategyMap = new Map<string, number>();

    analyzedEntries.forEach(entry => {
      entry.insights!.riskFactors.forEach(factor => {
        riskFactorMap.set(factor, (riskFactorMap.get(factor) || 0) + 1);
      });
      entry.insights!.copingStrategies.forEach(strategy => {
        copingStrategyMap.set(strategy, (copingStrategyMap.get(strategy) || 0) + 1);
      });
    });

    const riskFactors = Array.from(riskFactorMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([factor]) => factor);

    const copingStrategies = Array.from(copingStrategyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([strategy]) => strategy);

    // Determine mood trend
    const recentEntries = analyzedEntries.slice(-5);
    const earlyEntries = analyzedEntries.slice(0, 5);
    const recentAvg = recentEntries.reduce((sum, entry) => sum + entry.insights!.moodScore, 0) / recentEntries.length;
    const earlyAvg = earlyEntries.reduce((sum, entry) => sum + entry.insights!.moodScore, 0) / earlyEntries.length;

    let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
    if (recentAvg > earlyAvg + 0.5) moodTrend = 'improving';
    else if (recentAvg < earlyAvg - 0.5) moodTrend = 'declining';

    return {
      totalEntries: entries.length,
      averageMood,
      mostCommonThemes,
      riskFactors,
      copingStrategies,
      moodTrend
    };
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const filteredEntries = getFilteredEntries(entries || []);
  const themes = analyzeThemes(filteredEntries);
  const moodDistribution = analyzeMoodDistribution(filteredEntries);
  const periodSummary = generatePeriodSummary(filteredEntries);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-neutral-900">Journal Summary</h2>
        <div className="flex gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === 'all' ? 'All Time' : range.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="themes">Common Themes</TabsTrigger>
          <TabsTrigger value="moods">Mood Distribution</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Total Entries</p>
                    <p className="text-2xl font-bold">{periodSummary.totalEntries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Average Mood</p>
                    <p className="text-2xl font-bold">{periodSummary.averageMood.toFixed(1)}/10</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  {periodSummary.moodTrend === 'improving' ? (
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  ) : periodSummary.moodTrend === 'declining' ? (
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  ) : (
                    <BarChart3 className="h-4 w-4 text-neutral-500" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Mood Trend</p>
                    <p className="text-sm text-muted-foreground capitalize">{periodSummary.moodTrend}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Brain className="h-4 w-4 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">Analyzed Entries</p>
                    <p className="text-2xl font-bold">
                      {filteredEntries.filter(e => e.insights).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Most Common Themes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {periodSummary.mostCommonThemes.length > 0 ? (
                    periodSummary.mostCommonThemes.map((theme, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Tag className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm">{theme}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No themes identified yet</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {periodSummary.riskFactors.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-red-700 mb-2">Common Risk Factors</h4>
                      <div className="space-y-1">
                        {periodSummary.riskFactors.map((factor, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                            {factor.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {periodSummary.copingStrategies.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-2">Effective Coping Strategies</h4>
                      <div className="space-y-1">
                        {periodSummary.copingStrategies.map((strategy, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                            {strategy.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="themes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Common Themes Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {themes.length > 0 ? (
                  themes.map((theme, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium capitalize">{theme.theme}</h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {theme.frequency} entries
                          </Badge>
                          <Badge className={`text-white text-xs ${
                            theme.trend === 'improving' ? 'bg-green-500' :
                            theme.trend === 'declining' ? 'bg-red-500' : 'bg-neutral-500'
                          }`}>
                            {theme.trend}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Frequency</span>
                          <span>{theme.percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={theme.percentage} className="h-2" />
                        <div className="flex items-center justify-between text-sm">
                          <span>Average Mood</span>
                          <span>{theme.moodAverage.toFixed(1)}/10</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {theme.keywords.map((keyword, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No common themes identified yet. Add more journal entries to see patterns.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moods" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mood Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moodDistribution.map((dist, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{dist.range}</span>
                      <span className="text-sm text-muted-foreground">
                        {dist.count} entries ({dist.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${dist.color}`}
                        style={{ width: `${dist.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>


    </div>
  );
}