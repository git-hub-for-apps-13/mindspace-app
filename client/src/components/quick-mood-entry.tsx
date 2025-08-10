import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Smile, Frown, Meh, Heart, Zap } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { InsertJournalEntry } from "@shared/schema";

const moodOptions = [
  { value: 1, label: "Very Low", icon: Frown, color: "bg-red-500", description: "Struggling significantly" },
  { value: 3, label: "Low", icon: Frown, color: "bg-orange-500", description: "Having a difficult time" },
  { value: 5, label: "Neutral", icon: Meh, color: "bg-yellow-500", description: "Feeling balanced" },
  { value: 7, label: "Good", icon: Smile, color: "bg-green-500", description: "Feeling positive" },
  { value: 9, label: "Excellent", icon: Heart, color: "bg-blue-500", description: "Feeling amazing" },
];

export function QuickMoodEntry() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createEntryMutation = useMutation({
    mutationFn: journalApi.createEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights/recent"] });
      setSelectedMood(null);
      toast({
        title: "Mood logged",
        description: "Your quick mood entry has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleMoodSubmit = (moodValue: number) => {
    const moodOption = moodOptions.find(m => m.value === moodValue);
    const entryData: InsertJournalEntry = {
      content: `Quick mood check: ${moodOption?.description || 'Mood logged'}`,
      inputMethod: "text",
      transcriptionConfidence: null,
    };

    createEntryMutation.mutate(entryData);
  };

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Quick Mood Check</h3>
          <Badge variant="outline" className="text-xs">
            Optional
          </Badge>
        </div>
        
        <p className="text-sm text-neutral-600 mb-6">
          How are you feeling right now? Use this if you choose not to journal today to quickly log your mood with a simple tap.
        </p>

        <div className="grid grid-cols-5 gap-3 mb-6">
          {moodOptions.map((mood) => {
            const Icon = mood.icon;
            const isSelected = selectedMood === mood.value;
            
            return (
              <button
                key={mood.value}
                onClick={() => setSelectedMood(mood.value)}
                className={`
                  flex flex-col items-center p-3 rounded-lg border-2 transition-all
                  ${isSelected 
                    ? 'border-primary bg-primary/5' 
                    : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
                  }
                `}
              >
                <div className={`w-8 h-8 rounded-full ${mood.color} flex items-center justify-center mb-2`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-xs font-medium text-neutral-700">{mood.label}</span>
              </button>
            );
          })}
        </div>

        {selectedMood && (
          <div className="text-center">
            <Button
              onClick={() => handleMoodSubmit(selectedMood)}
              disabled={createEntryMutation.isPending}
              className="w-full"
            >
              {createEntryMutation.isPending ? "Saving..." : "Log Mood"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}