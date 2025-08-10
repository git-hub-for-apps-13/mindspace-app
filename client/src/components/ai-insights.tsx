// Removed Card imports - component now uses simple div containers
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import type { AiInsight } from "@shared/schema";

const patternIcons = {
  positive: TrendingUp,
  warning: AlertTriangle,
  insight: Lightbulb,
};

const patternColors = {
  positive: "bg-green-50 border-green-200 text-green-700",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
  insight: "bg-blue-50 border-blue-200 text-blue-700",
};

const patternBadgeColors = {
  positive: "bg-green-500",
  warning: "bg-yellow-500",
  insight: "bg-blue-500",
};

export function AiInsights() {
  const [showDetailed, setShowDetailed] = useState(false);
  const [analyzingEntryId, setAnalyzingEntryId] = useState<number | null>(null);
  
  const { data: insights, isLoading, error } = useQuery({
    queryKey: ["/api/insights/recent"],
    queryFn: () => journalApi.getRecentInsights(),
  });

  const { data: entries } = useQuery({
    queryKey: ["/api/journal-entries"],
    queryFn: () => journalApi.getEntries(),
  });

  const analyzeMutation = useMutation({
    mutationFn: (entryId: number) => {
      setAnalyzingEntryId(entryId);
      return journalApi.analyzeEntry(entryId);
    },
    onSuccess: () => {
      setAnalyzingEntryId(null);
      // Invalidate queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ["/api/insights/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/journal-entries"] });
    },
    onError: (error) => {
      setAnalyzingEntryId(null);
      console.error("Analysis failed:", error);
    },
  });

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border rounded-lg p-4">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-full mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-center py-8">
          <Brain className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">Analysis Unavailable</h3>
          <p className="text-sm text-neutral-600 mb-4">
            Unable to fetch AI insights. Please check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  const latestInsights = insights?.[0];

  if (!insights || insights.length === 0) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">
            <Brain className="inline h-5 w-5 text-primary mr-2" />
            AI Insights
          </h3>
          <Badge variant="outline" className="text-xs">
            Waiting
          </Badge>
        </div>
        <div className="text-center py-8">
          <Brain className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-neutral-900 mb-2">No Insights Yet</h4>
          <p className="text-sm text-neutral-600">
            Write and analyze a journal entry to see personalized insights about your feelings and patterns.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900">
          <Brain className="inline h-5 w-5 text-primary mr-2" />
          Your Insights
        </h3>
        <Badge className="bg-green-500 text-white text-xs">
          Active
        </Badge>
      </div>

      {latestInsights && (
        <div className="space-y-4">
          {/* Mood Score Display */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-neutral-900">How You're Feeling</h4>
              <Badge className={`text-white ${
                latestInsights.moodScore <= 2 ? 'bg-red-500' :
                latestInsights.moodScore <= 4 ? 'bg-orange-500' :
                latestInsights.moodScore <= 6 ? 'bg-yellow-500' :
                latestInsights.moodScore <= 8 ? 'bg-green-500' : 'bg-blue-500'
              }`}>
                {latestInsights.moodScore}/10
              </Badge>
            </div>
            <p className="text-sm text-neutral-600 mt-2">
              {latestInsights.moodScore <= 3 ? "You seem to be having a difficult time. Remember that support is available." :
               latestInsights.moodScore <= 5 ? "You're managing through some challenges. Take care of yourself." :
               latestInsights.moodScore <= 7 ? "You're doing well overall. Keep focusing on what's working." :
               "You're feeling quite positive. Great to see you thriving!"}
            </p>
          </div>

          {/* Mood Indicators */}
          {latestInsights.moodIndicators && latestInsights.moodIndicators.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">What We Noticed</h4>
              <div className="flex flex-wrap gap-2">
                {latestInsights.moodIndicators.map((indicator, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {indicator}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Risk Factors */}
          {latestInsights.riskFactors && latestInsights.riskFactors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Things to Watch</h4>
              <ul className="text-sm text-neutral-600 space-y-1">
                {latestInsights.riskFactors.map((factor, idx) => (
                  <li key={idx} className="flex items-center">
                    <AlertTriangle className="h-3 w-3 text-red-500 mr-2 flex-shrink-0" />
                    {factor.replace(/_/g, ' ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Coping Strategies */}
          {latestInsights.copingStrategies && latestInsights.copingStrategies.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">What's Helping You</h4>
              <ul className="text-sm text-neutral-600 space-y-1">
                {latestInsights.copingStrategies.map((strategy, idx) => (
                  <li key={idx} className="flex items-center">
                    <TrendingUp className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                    {strategy.replace(/_/g, ' ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Detailed Patterns */}
          {latestInsights.patterns && latestInsights.patterns.length > 0 && latestInsights.patterns.map((pattern, index) => {
            const Icon = patternIcons[pattern.type];
            const colorClass = patternColors[pattern.type];
            const badgeColor = patternBadgeColors[pattern.type];

            return (
              <div key={index} className={`border rounded-lg p-4 ${colorClass.replace('text-', 'border-').replace('-700', '-200')}`}>
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${colorClass.split(' ')[0]} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`h-4 w-4 ${colorClass.split(' ')[2]}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-neutral-900 mb-1">{pattern.title}</h4>
                    <p className="text-sm text-neutral-600 mb-2">{pattern.description}</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <Badge className={`${badgeColor} text-white`}>
                        {pattern.type.charAt(0).toUpperCase() + pattern.type.slice(1)}
                      </Badge>
                      <span className="text-neutral-500">
                        Confidence: {pattern.confidence}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {/* Show unanalyzed entries */}
        {entries && entries.filter(entry => !entry.insights).length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Ready for Analysis</h4>
            <p className="text-xs text-blue-700 mb-3">
              {entries.filter(entry => !entry.insights).length} entry(ies) waiting for AI analysis
            </p>
            <div className="space-y-2">
              {entries.filter(entry => !entry.insights).slice(0, 3).map(entry => (
                <div key={entry.id} className="flex items-center justify-between bg-white rounded p-2">
                  <span className="text-xs text-neutral-700 truncate flex-1 mr-2">
                    {entry.content.substring(0, 40)}...
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-6 px-2"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!analyzingEntryId && !analyzeMutation.isPending) {
                        analyzeMutation.mutate(entry.id);
                      }
                    }}
                    disabled={analyzingEntryId === entry.id || analyzeMutation.isPending}
                  >
                    {analyzingEntryId === entry.id ? "Analyzing..." : "Analyze"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Support Resources */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="font-medium text-neutral-900 mb-2">Support Resources</h4>
          <p className="text-sm text-neutral-600 mb-3">
            Crisis support hotline: 988 (24/7)
          </p>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => window.open('https://988lifeline.org', '_blank')}
            >
              Visit 988lifeline.org
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => window.open('tel:988')}
            >
              Call 988 Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}