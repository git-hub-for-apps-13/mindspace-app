import { apiRequest } from "./queryClient";
import type { JournalEntry, InsertJournalEntry, AiInsight, JournalEntryWithInsights } from "@shared/schema";

interface SearchFilters {
  query?: string;
  dateFrom?: Date;
  dateTo?: Date;
  topics?: string[];
  showInsights?: boolean;
  moodRange?: [number, number];
}

interface SearchResults {
  entries: JournalEntryWithInsights[];
  total: number;
  hasMore: boolean;
}

export const journalApi = {
  // Create a new journal entry
  createEntry: async (entry: InsertJournalEntry): Promise<JournalEntry> => {
    const response = await apiRequest("POST", "/api/journal-entries", entry);
    return response.json();
  },

  // Get all journal entries
  getEntries: async (): Promise<JournalEntryWithInsights[]> => {
    const response = await apiRequest("GET", "/api/journal-entries");
    return response.json();
  },

  // Get a specific journal entry
  getEntry: async (id: number): Promise<JournalEntry> => {
    const response = await apiRequest("GET", `/api/journal-entries/${id}`);
    return response.json();
  },

  // Analyze a journal entry
  analyzeEntry: async (id: number): Promise<AiInsight> => {
    const response = await apiRequest("POST", `/api/journal-entries/${id}/analyze`);
    return response.json();
  },

  // Get insights for an entry
  getInsights: async (id: number): Promise<AiInsight> => {
    const response = await apiRequest("GET", `/api/journal-entries/${id}/insights`);
    return response.json();
  },

  // Get recent insights
  getRecentInsights: async (): Promise<AiInsight[]> => {
    const response = await apiRequest("GET", "/api/insights/recent");
    return response.json();
  },

  // Get mood trends
  getMoodTrends: async (period?: string): Promise<{
    dailyMoods: Array<{ date: Date; mood: number; patterns: number }>;
    distribution: Array<{ score: number; count: number }>;
    averageMood: number;
    totalEntries: number;
  }> => {
    const url = period ? `/api/mood-trends?period=${period}` : "/api/mood-trends";
    const response = await apiRequest("GET", url);
    return response.json();
  },

  // Search entries with filters
  searchEntries: async (filters: SearchFilters): Promise<SearchResults> => {
    const params = new URLSearchParams();
    
    if (filters.query) params.append('query', filters.query);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom.toISOString());
    if (filters.dateTo) params.append('dateTo', filters.dateTo.toISOString());
    if (filters.topics && filters.topics.length > 0) params.append('topics', filters.topics.join(','));
    if (filters.showInsights !== undefined) params.append('showInsights', filters.showInsights.toString());
    if (filters.moodRange) {
      params.append('moodMin', filters.moodRange[0].toString());
      params.append('moodMax', filters.moodRange[1].toString());
    }
    
    const response = await apiRequest("GET", `/api/search?${params.toString()}`);
    return response.json();
  },

  // Get available topics for filtering
  getAvailableTopics: async (): Promise<string[]> => {
    const response = await apiRequest("GET", "/api/search/topics");
    return response.json();
  },
};
