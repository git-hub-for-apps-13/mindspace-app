import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Brain, MessageSquare, TrendingUp, AlertTriangle, Lightbulb, Share2 } from "lucide-react";
import { format } from "date-fns";
import { ShareDialog } from "@/components/share-dialog";
import type { JournalEntryWithInsights } from "@shared/schema";

interface SearchResultsProps {
  results: {
    entries: JournalEntryWithInsights[];
    total: number;
    hasMore: boolean;
  };
  isLoading: boolean;
  searchQuery: string;
  onClose?: () => void;
}

const patternIcons = {
  positive: TrendingUp,
  warning: AlertTriangle,
  insight: Lightbulb,
};

const patternColors = {
  positive: "text-green-600 bg-green-50 border-green-200",
  warning: "text-yellow-700 bg-yellow-50 border-yellow-200", 
  insight: "text-blue-600 bg-blue-50 border-blue-200",
};

function SearchResultCard({ entry }: { entry: JournalEntryWithInsights }) {
  const formatDate = (date: Date) => {
    return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
  };

  const getMoodColor = (score: number) => {
    if (score <= 2) return "bg-red-100 text-red-700 border-red-200";
    if (score <= 4) return "bg-yellow-100 text-yellow-700 border-yellow-200";
    if (score <= 6) return "bg-blue-100 text-blue-700 border-blue-200";
    if (score <= 8) return "bg-green-100 text-green-700 border-green-200";
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2 text-sm text-neutral-600">
            <Badge variant="outline" className="text-xs">
              {entry.inputMethod === 'voice' ? 'Voice' : 'Text'}
            </Badge>
          </div>
          {entry.insights && (
            <Badge className={`text-xs px-2 py-1 ${getMoodColor(entry.insights.moodScore)}`}>
              Mood: {entry.insights.moodScore}/10
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Entry Content */}
        <div className="prose prose-sm max-w-none">
          <p className="text-neutral-700 leading-relaxed">
            {entry.content.length > 300 
              ? `${entry.content.substring(0, 300)}...` 
              : entry.content
            }
          </p>
        </div>

        {/* AI Insights */}
        {entry.insights && (
          <div className="border-t pt-4 space-y-3">
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">AI Analysis</span>
            </div>

            {/* Mood Indicators */}
            {entry.insights.moodIndicators.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {entry.insights.moodIndicators.slice(0, 3).map((indicator, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {indicator}
                  </Badge>
                ))}
                {entry.insights.moodIndicators.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{entry.insights.moodIndicators.length - 3} more
                  </Badge>
                )}
              </div>
            )}

            {/* Patterns */}
            {entry.insights.patterns && entry.insights.patterns.length > 0 && (
              <div className="space-y-2">
                {entry.insights.patterns.slice(0, 2).map((pattern, index) => {
                  const Icon = patternIcons[pattern.type] || Lightbulb;
                  const colorClass = patternColors[pattern.type] || patternColors.insight;
                  
                  return (
                    <div key={index} className={`border rounded-md p-3 ${colorClass}`}>
                      <div className="flex items-start space-x-2">
                        <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h4 className="text-sm font-medium">{pattern.title}</h4>
                          <p className="text-xs mt-1">{pattern.description}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {pattern.confidence}%
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Keywords */}
            {entry.insights.keywords.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {entry.insights.keywords.slice(0, 5).map((keyword, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {keyword}
                  </Badge>
                ))}
                {entry.insights.keywords.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{entry.insights.keywords.length - 5} topics
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        {/* Date and Share Button Row */}
        <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
          <div className="flex items-center text-sm text-neutral-600">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{formatDate(entry.createdAt)}</span>
          </div>
          
          <ShareDialog entry={entry}>
            <Button 
              variant="default" 
              size="sm" 
              className="h-8 px-4 text-sm font-medium bg-primary hover:bg-primary/90 text-white shadow-sm"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share Entry
            </Button>
          </ShareDialog>
        </div>
      </CardContent>
    </Card>
  );
}

export function SearchResults({ results, isLoading, searchQuery, onClose }: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-neutral-600">Searching...</div>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                <div className="h-3 bg-neutral-200 rounded"></div>
                <div className="h-3 bg-neutral-200 rounded w-5/6"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!results.entries.length) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <MessageSquare className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No entries found</h3>
          <p className="text-sm text-neutral-600">
            Try adjusting your search terms or filters to find more results.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">
          Search Results
        </h2>
        <div className="text-sm text-neutral-600">
          {results.total} {results.total === 1 ? 'entry' : 'entries'} found
          {results.hasMore && ' (showing first 50)'}
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {results.entries.map((entry) => (
          <SearchResultCard key={entry.id} entry={entry} />
        ))}
      </div>

      {/* Load More */}
      {results.hasMore && (
        <div className="text-center py-4">
          <Badge variant="outline" className="text-sm">
            Showing first 50 results - refine your search to see more specific results
          </Badge>
        </div>
      )}

      {/* Close Button */}
      {onClose && (
        <div className="text-center py-6">
          <Button 
            onClick={onClose}
            variant="outline"
            className="px-8 py-2 text-sm font-medium"
          >
            CLOSE
          </Button>
        </div>
      )}
    </div>
  );
}