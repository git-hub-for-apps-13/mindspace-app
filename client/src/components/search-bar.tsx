import { useState } from "react";
import { Search, Filter, Calendar, Tag, Eye, EyeOff, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";

interface SearchFilters {
  query: string;
  dateFrom?: Date;
  dateTo?: Date;
  topics: string[];
  showInsights: boolean;
  moodRange: [number, number];
}

interface SearchBarProps {
  onSearch: (filters: SearchFilters, forceSearch?: boolean) => void;
  availableTopics: string[];
  isLoading?: boolean;
  onClose?: () => void;
}

export function SearchBar({ onSearch, availableTopics, isLoading = false, onClose }: SearchBarProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    topics: [],
    showInsights: true,
    moodRange: [1, 10]
  });
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState<"from" | "to" | null>(null);

  const handleSearch = () => {
    // Use current filters including the search query for date filtering
    onSearch(filters, true); // Force search mode with current filters
  };

  const handleQueryChange = (value: string) => {
    const updatedFilters = { ...filters, query: value };
    setFilters(updatedFilters);
    // Auto-search as user types
    if (value.length > 2 || value.length === 0) {
      onSearch(updatedFilters);
    }
  };

  const handleTopicToggle = (topic: string) => {
    const updatedTopics = filters.topics.includes(topic)
      ? filters.topics.filter(t => t !== topic)
      : [...filters.topics, topic];
    
    const updatedFilters = { ...filters, topics: updatedTopics };
    setFilters(updatedFilters);
    onSearch(updatedFilters);
  };

  const handleDateChange = (type: "from" | "to", date: Date | undefined) => {
    const updatedFilters = {
      ...filters,
      [type === "from" ? "dateFrom" : "dateTo"]: date
    };
    setFilters(updatedFilters);
    setCalendarOpen(null);
    onSearch(updatedFilters);
  };

  const handleInsightsToggle = () => {
    const updatedFilters = { ...filters, showInsights: !filters.showInsights };
    setFilters(updatedFilters);
    onSearch(updatedFilters);
  };

  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      query: "",
      topics: [],
      showInsights: true,
      moodRange: [1, 10]
    };
    setFilters(clearedFilters);
    onSearch(clearedFilters);
  };

  const hasActiveFilters = filters.query || filters.dateFrom || filters.dateTo || 
                          filters.topics.length > 0 || !filters.showInsights;

  return (
    <div className="w-full bg-white border-b border-neutral-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Main Search Bar */}
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <Input
              placeholder="Search your journal entries..."
              value={filters.query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              className="pl-10 pr-12 h-11 text-base"
            />
            {isLoading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin h-4 w-4 border-2 border-neutral-300 border-t-neutral-600 rounded-full"></div>
              </div>
            )}
          </div>
          
          <Button
            onClick={handleSearch}
            className="h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            SEARCH
          </Button>

          {onClose && (
            <Button
              onClick={onClose}
              variant="outline"
              className="h-11 px-6 border-gray-300 hover:bg-gray-50"
            >
              CLOSE
            </Button>
          )}

          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} className="h-11 px-3">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {filters.query && (
              <Badge variant="secondary" className="text-sm">
                "{filters.query}"
              </Badge>
            )}
            {filters.dateFrom && (
              <Badge variant="secondary" className="text-sm">
                From: {format(filters.dateFrom, "MMM d, yyyy")}
              </Badge>
            )}
            {filters.dateTo && (
              <Badge variant="secondary" className="text-sm">
                To: {format(filters.dateTo, "MMM d, yyyy")}
              </Badge>
            )}
            {filters.topics.map(topic => (
              <Badge key={topic} variant="secondary" className="text-sm">
                <Tag className="h-3 w-3 mr-1" />
                {topic}
              </Badge>
            ))}
            {!filters.showInsights && (
              <Badge variant="secondary" className="text-sm">
                <EyeOff className="h-3 w-3 mr-1" />
                Insights Hidden
              </Badge>
            )}
          </div>
        )}

        {/* Advanced Filters Panel */}
        {showAdvanced && (
          <Card className="mt-4">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Date Range */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    Date Range
                  </Label>
                  <div className="space-y-2">
                    <Popover open={calendarOpen === "from"} onOpenChange={(open) => setCalendarOpen(open ? "from" : null)}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          {filters.dateFrom ? format(filters.dateFrom, "MMM d, yyyy") : "From date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={filters.dateFrom}
                          onSelect={(date) => handleDateChange("from", date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    
                    <Popover open={calendarOpen === "to"} onOpenChange={(open) => setCalendarOpen(open ? "to" : null)}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          {filters.dateTo ? format(filters.dateTo, "MMM d, yyyy") : "To date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={filters.dateTo}
                          onSelect={(date) => handleDateChange("to", date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    
                    <Button 
                      onClick={() => onSearch(filters, true)}
                      className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Enter Dates
                    </Button>
                  </div>
                </div>

                {/* Topics */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center">
                    <Tag className="h-4 w-4 mr-2" />
                    Topics & Themes
                  </Label>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {availableTopics.length > 0 ? (
                      availableTopics.map(topic => (
                        <div key={topic} className="flex items-center space-x-2">
                          <Checkbox
                            id={`topic-${topic}`}
                            checked={filters.topics.includes(topic)}
                            onCheckedChange={() => handleTopicToggle(topic)}
                          />
                          <Label htmlFor={`topic-${topic}`} className="text-sm capitalize">
                            {topic.replace(/_/g, ' ')}
                          </Label>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-neutral-500">No topics found</p>
                    )}
                  </div>
                </div>

                {/* Display Options */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center">
                    <Eye className="h-4 w-4 mr-2" />
                    Display Options
                  </Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="show-insights"
                        checked={filters.showInsights}
                        onCheckedChange={handleInsightsToggle}
                      />
                      <Label htmlFor="show-insights" className="text-sm">
                        Show AI Insights
                      </Label>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-2">
                      <Label className="text-xs text-neutral-600">Mood Range</Label>
                      <div className="flex items-center space-x-2 text-sm">
                        <span className="text-neutral-500">1 (Low)</span>
                        <div className="flex-1 bg-neutral-200 h-2 rounded-full">
                          <div 
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${(filters.moodRange[1] / 10) * 100}%` }}
                          />
                        </div>
                        <span className="text-neutral-500">10 (High)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Filter Actions */}
              <div className="mt-6 pt-4 border-t border-neutral-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => {
                      const today = new Date();
                      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                      handleDateChange("from", weekAgo);
                      handleDateChange("to", today);
                    }}>
                      Last 7 days
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => {
                      const today = new Date();
                      const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                      handleDateChange("from", monthAgo);
                      handleDateChange("to", today);
                    }}>
                      Last 30 days
                    </Button>
                  </div>
                  
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}