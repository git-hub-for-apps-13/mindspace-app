import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Mic, Keyboard, Brain, Clock, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareDialog } from "@/components/share-dialog";
import type { JournalEntryWithInsights } from "@shared/schema";

const moodColors = {
  1: "bg-red-500",
  2: "bg-red-400", 
  3: "bg-yellow-500",
  4: "bg-green-400",
  5: "bg-green-500"
};

function EntryCard({ entry }: { entry: JournalEntryWithInsights }) {
  const moodScore = entry.insights?.moodScore || 3;
  const moodColor = moodColors[moodScore as keyof typeof moodColors];
  const insightsCount = entry.insights?.patterns.length || 0;
  const preview = entry.content.length > 120 ? 
    entry.content.substring(0, 120) + "..." : 
    entry.content;

  const formatDate = (date: Date) => {
    const entryDate = new Date(date);
    return entryDate.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric",
      year: "numeric"
    });
  };

  const getFullDate = (date: Date) => {
    const entryDate = new Date(date);
    return entryDate.toLocaleDateString("en-US", { 
      weekday: "long",
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    });
  };

  const estimatedReadTime = Math.max(1, Math.ceil(entry.content.split(" ").length / 200));

  return (
    <div className="flex items-start space-x-4 p-4 hover:bg-neutral-50 rounded-lg transition-colors cursor-pointer">
      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <Calendar className="h-4 w-4 text-blue-600" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex flex-col">
            <p className="text-sm font-medium text-neutral-900">
              {formatDate(entry.createdAt)}
            </p>
            <p className="text-xs text-neutral-500">
              {getFullDate(entry.createdAt)}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 ${moodColor} rounded-full`} />
            {entry.inputMethod === "voice" ? (
              <Mic className="h-3 w-3 text-neutral-400" />
            ) : (
              <Keyboard className="h-3 w-3 text-neutral-400" />
            )}
          </div>
        </div>
        
        <p className="text-sm text-neutral-600 line-clamp-2 mb-2">
          {preview}
        </p>
        
        <div className="flex items-center space-x-4 mt-2 text-xs text-neutral-500">
          <span className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {estimatedReadTime} min read
          </span>
          {insightsCount > 0 && (
            <span className="flex items-center">
              <Brain className="h-3 w-3 mr-1" />
              {insightsCount} insights
            </span>
          )}
          {entry.inputMethod === "voice" && entry.transcriptionConfidence && (
            <Badge variant="outline" className="text-xs">
              {entry.transcriptionConfidence}% accuracy
            </Badge>
          )}
        </div>
        
        {/* Date and Share Button Row */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100">
          <div className="flex items-center text-xs text-neutral-500">
            <Calendar className="h-3 w-3 mr-1" />
            <span>{getFullDate(entry.createdAt)}</span>
          </div>
          
          <ShareDialog entry={entry}>
            <Button 
              variant="default" 
              size="sm" 
              className="h-7 px-3 text-xs font-medium bg-primary hover:bg-primary/90 text-white shadow-sm"
            >
              <Share2 className="h-3 w-3 mr-1.5" />
              Share Entry
            </Button>
          </ShareDialog>
        </div>
      </div>
    </div>
  );
}

export function RecentEntries() {
  const { data: entries, isLoading, error } = useQuery({
    queryKey: ["/api/journal-entries"],
    queryFn: () => journalApi.getEntries(),
  });

  if (isLoading) {
    return (
      <Card className="shadow-sm border border-neutral-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start space-x-4 p-4">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-full mb-1" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-sm border border-neutral-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Entries</h3>
          <div className="text-center py-8">
            <p className="text-sm text-neutral-600">
              Unable to load recent entries. Please try again later.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!entries || entries.length === 0) {
    return (
      <Card className="shadow-sm border border-neutral-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-neutral-900">Recent Entries</h3>
          </div>
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-neutral-900 mb-2">No entries yet</h4>
            <p className="text-sm text-neutral-600">
              Start journaling to see your entries here. Write about your thoughts, feelings, and experiences.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentEntries = entries.slice(0, 5);

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">Recent Entries</h3>
          <Button variant="ghost" className="text-sm text-primary hover:text-primary/80">
            View All
          </Button>
        </div>

        <div className="space-y-2">
          {recentEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
