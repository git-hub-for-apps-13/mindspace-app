import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Keyboard, Mic, Brain, Save, FileText, Eye, Clock, Info } from "lucide-react";
import { VoiceRecorder } from "./voice-recorder";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { InsertJournalEntry } from "@shared/schema";

export function JournalEntry() {
  const [content, setContent] = useState("");
  const [inputMethod, setInputMethod] = useState<"text" | "voice">("text");
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptConfidence, setTranscriptConfidence] = useState(0);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const lastSubmissionRef = useRef<string | null>(null);
  const submissionLockRef = useRef<boolean>(false);
  const lastSubmissionTimeRef = useRef<number>(0);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createEntryMutation = useMutation({
    mutationFn: journalApi.createEntry,
    onSuccess: (entry) => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal-entries"] });
      setLastSaved(new Date());
      lastSubmissionRef.current = null; // Reset submission tracking
      toast({
        title: "Entry saved",
        description: "Your journal entry has been saved successfully.",
      });
    },
    onError: (error: any) => {
      // Handle duplicate error specifically
      if (error.message.includes("409")) {
        toast({
          title: "Entry already exists for today",
          description: "You can only create one journal entry per day. Edit your existing entry instead.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to save journal entry. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const analyzeEntryMutation = useMutation({
    mutationFn: journalApi.analyzeEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights/recent"] });
      toast({
        title: "Analysis complete",
        description: "AI insights have been generated for your entry.",
      });
    },
    onError: () => {
      toast({
        title: "Analysis failed",
        description: "Failed to analyze your entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const saveAndAnalyzeMutation = useMutation({
    mutationFn: async (entryData: InsertJournalEntry) => {
      const entry = await journalApi.createEntry(entryData);
      await journalApi.analyzeEntry(entry.id);
      return entry;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights/recent"] });
      setLastSaved(new Date());
      setContent(""); // Clear the content after successful save
      lastSubmissionRef.current = null; // Reset submission tracking
      submissionLockRef.current = false; // Release submission lock
      toast({
        title: "Entry saved and analyzed",
        description: "Your journal entry has been saved and AI insights generated.",
      });
    },
    onError: (error) => {
      submissionLockRef.current = false; // Release submission lock on error
      lastSubmissionRef.current = null; // Reset submission tracking on error
      
      // Handle duplicate error specifically
      if (error.message.includes("409")) {
        toast({
          title: "Entry already exists for today",
          description: "You can only create one journal entry per day. Edit your existing entry instead.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to save and analyze entry. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const handleSaveEntry = async () => {
    const now = Date.now();
    const timeSinceLastSubmission = now - lastSubmissionTimeRef.current;
    const trimmedContent = content.trim();
    
    // Prevent submissions within 2 seconds of each other
    if (timeSinceLastSubmission < 2000) {
      console.log("Save blocked: Too soon after last submission");
      return;
    }
    
    if (!trimmedContent || createEntryMutation.isPending) {
      if (!trimmedContent) {
        toast({
          title: "Entry is empty",
          description: "Please write something before saving.",
          variant: "destructive",
        });
      }
      return;
    }

    // Removed overly aggressive duplicate checking

    lastSubmissionRef.current = trimmedContent;
    lastSubmissionTimeRef.current = now;

    const entryData: InsertJournalEntry = {
      content: trimmedContent,
      inputMethod,
      transcriptionConfidence: inputMethod === "voice" ? transcriptConfidence : null,
    };

    createEntryMutation.mutate(entryData);
  };

  const handleAnalyzeEntry = useCallback(async () => {
    const now = Date.now();
    const timeSinceLastSubmission = now - lastSubmissionTimeRef.current;
    const trimmedContent = content.trim();
    
    // Prevent submissions within 2 seconds of each other
    if (timeSinceLastSubmission < 2000) {
      console.log("Submission blocked: Too soon after last submission");
      return;
    }
    
    // Check if already submitting
    if (submissionLockRef.current || saveAndAnalyzeMutation.isPending) {
      console.log("Submission blocked: Already in progress");
      return;
    }
    
    if (!trimmedContent) {
      toast({
        title: "Entry is empty",
        description: "Please write something before analyzing.",
        variant: "destructive",
      });
      return;
    }

    // Removed overly aggressive duplicate checking

    // Set submission lock
    submissionLockRef.current = true;
    lastSubmissionTimeRef.current = now;
    lastSubmissionRef.current = trimmedContent;

    const entryData: InsertJournalEntry = {
      content: trimmedContent,
      inputMethod,
      transcriptionConfidence: inputMethod === "voice" ? transcriptConfidence : null,
    };

    saveAndAnalyzeMutation.mutate(entryData);
  }, [content, inputMethod, transcriptConfidence, saveAndAnalyzeMutation, toast]);

  const handleTranscriptChange = (transcript: string, confidence: number) => {
    setContent(transcript);
    setTranscriptConfidence(confidence);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (content.trim() && !createEntryMutation.isPending) {
          handleSaveEntry();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (content.trim() && !saveAndAnalyzeMutation.isPending) {
          handleAnalyzeEntry();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [content, createEntryMutation.isPending, saveAndAnalyzeMutation.isPending, handleAnalyzeEntry]);

  const getCurrentDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">Today's Journal Entry</h2>
            <p className="text-sm text-neutral-600">{getCurrentDate()}</p>
          </div>
          <div className="flex items-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Info className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <p>Keyboard shortcuts:</p>
                    <p>Ctrl/Cmd + S: Save draft</p>
                    <p>Ctrl/Cmd + Enter: Analyze entry</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <Tabs value={inputMethod} onValueChange={(value) => setInputMethod(value as "text" | "voice")} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="text" className="flex items-center gap-2">
              <Keyboard className="h-4 w-4" />
              Text
            </TabsTrigger>
            <TabsTrigger value="voice" className="flex items-center gap-2">
              <Mic className="h-4 w-4" />
              Voice
            </TabsTrigger>
          </TabsList>
          
          <div className="mb-6 text-center space-y-2">
            <p className="text-xs text-neutral-500">
              This app has comprehensive multilingual support and can analyze text in languages other than English.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <p className="text-xs text-amber-700">
                <strong>Daily Limit:</strong> You can create only one journal entry per day. Make it count by sharing your most important thoughts and feelings.
              </p>
            </div>
          </div>

          <TabsContent value="text" className="space-y-4">
            <div className="relative">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="How are you feeling today? Share your thoughts, emotions, and experiences..."
                className="min-h-48 resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <div className="absolute bottom-3 right-3 text-xs text-neutral-500">
                {content.trim().split(/\s+/).filter(word => word.length > 0).length} words • {content.length} characters
              </div>
            </div>
          </TabsContent>

          <TabsContent value="voice" className="space-y-4">
            <VoiceRecorder
              onTranscriptChange={handleTranscriptChange}
              onRecordingStateChange={setIsRecording}
            />
          </TabsContent>
        </Tabs>

        {/* Entry Actions */}
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-neutral-200">
          <div className="flex items-center space-x-4 text-sm text-neutral-600">
            {lastSaved && (
              <span className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            <span className="flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              Private
            </span>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              onClick={handleSaveEntry}
              disabled={createEntryMutation.isPending || !content.trim()}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Save className="h-4 w-4 mr-2" />
              {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
            </Button>
            
            <Button
              onClick={handleAnalyzeEntry}
              disabled={saveAndAnalyzeMutation.isPending || !content.trim() || isRecording}
              className="bg-primary hover:bg-primary/90"
            >
              <Brain className="h-4 w-4 mr-2" />
              {saveAndAnalyzeMutation.isPending ? "Analyzing..." : "Analyze Entry"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
