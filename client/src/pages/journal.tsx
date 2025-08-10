import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { JournalEntry } from "@/components/journal-entry";
import { DailyMoodChart } from "@/components/daily-mood-chart";
import { RecentEntries } from "@/components/recent-entries";
import { SearchBar } from "@/components/search-bar";
import { SearchResults } from "@/components/search-results";
import { QuickMoodEntry } from "@/components/quick-mood-entry";
import { JournalCalendar } from "@/components/journal-calendar";
import { NotificationPreferences } from "@/components/notification-preferences";
import { AiInsights } from "@/components/ai-insights";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, ChartLine, Settings, Smile, Download, Share2, BarChart3, Calendar, TrendingUp, Apple, Pill, Dumbbell, Plus, Bell, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { journalApi } from "@/lib/api";
import { t } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Journal() {
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [location, navigate] = useLocation();
  const [hasSearchQuery, setHasSearchQuery] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("7");
  const [moodGraphPeriod, setMoodGraphPeriod] = useState("7");
  const [todayMood, setTodayMood] = useState("");
  const [todayFood, setTodayFood] = useState("");
  const [todayMedicine, setTodayMedicine] = useState("");
  const [todayExercise, setTodayExercise] = useState("");
  const [patientName, setPatientName] = useState("");
  const [exportPeriod, setExportPeriod] = useState("90");

  
  const { toast } = useToast();

  const { data: availableTopics } = useQuery({
    queryKey: ["/api/search/topics"],
    queryFn: () => journalApi.getAvailableTopics(),
    retry: 3,
    retryDelay: 1000,
  });

  const { data: moodTrends } = useQuery({
    queryKey: ["/api/mood-trends"],
    queryFn: () => journalApi.getMoodTrends(),
    retry: 3,
    retryDelay: 1000,
  });

  const handleSearch = async (filters: any, forceSearch = false) => {
    try {
      const hasQuery = filters.query || filters.dateFrom || filters.dateTo || 
                      filters.topics.length > 0 || !filters.showInsights;
      
      // Always show search when forced (ENTER button) or when there are search criteria
      const shouldShowSearch = forceSearch || hasQuery;
      
      if (forceSearch || shouldShowSearch) {
        setHasSearchQuery(true);
        setIsSearching(true);
        
        try {
          const results = await journalApi.searchEntries(filters);
          setSearchResults(results);
        } catch (error) {
          console.error("Search failed:", error);
          setSearchResults({ entries: [], total: 0, hasMore: false });
        } finally {
          setIsSearching(false);
        }
      } else {
        setHasSearchQuery(false);
        setSearchResults(null);
      }
    } catch (error) {
      console.error("handleSearch error:", error);
      setHasSearchQuery(false);
      setSearchResults(null);
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header Banner */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button 
              onClick={() => navigate('/landing')}
              className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                Journaling Mind Space - The Bipolar Mind
              </span>
            </button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={() => navigate('/landing')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/landing')}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              BACK
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-neutral-900">Daily Journal</h1>
          <p className="text-xl font-medium text-black mt-2">
            Track your thoughts, feelings, and mood patterns with AI-powered insights
          </p>
        </div>

        {/* Content based on search state */}
        <div className="mt-8">
          {hasSearchQuery ? (
          // Search Results View
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-3">
              <SearchResults
                results={searchResults || { entries: [], total: 0, hasMore: false }}
                isLoading={isSearching}
                searchQuery={hasSearchQuery ? "active" : ""}
                onClose={() => {
                  setHasSearchQuery(false);
                  setSearchResults(null);
                  setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }, 100);
                }}
              />
            </div>
            
            {/* Condensed Sidebar for Search */}
            <div className="md:col-span-1 space-y-4">
              <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
                <h3 className="text-sm font-semibold text-neutral-900 mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Link href="/summary">
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Summary
                    </Button>
                  </Link>
                  <Link href="/habits">
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <Calendar className="h-4 w-4 mr-2" />
                      Habits
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Normal Journal View
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              <JournalEntry />
              
              {/* Search Bar - positioned under Today's Journal Entry */}
              <SearchBar
                onSearch={handleSearch}
                availableTopics={availableTopics || []}
                isLoading={isSearching}
                onClose={() => {
                  setHasSearchQuery(false);
                  setSearchResults(null);
                  setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }, 100);
                }}
              />
              
              <RecentEntries />
            </div>

            {/* Sidebar */}
            <div className="md:col-span-1 space-y-6 order-first md:order-last">
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
                <JournalCalendar />
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
                <DailyMoodChart />
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
                <AiInsights />
              </div>
              
              <QuickMoodEntry />
              
              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link href="/summary">
                    <Button variant="ghost" className="w-full justify-start">
                      <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center mr-3">
                        <BarChart3 className="h-4 w-4 text-purple-600" />
                      </div>
                      View Summary & Trends
                    </Button>
                  </Link>
                  
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={async () => {
                      try {
                        // Import jsPDF dynamically
                        const { jsPDF } = await import('jspdf');
                        
                        // Fetch comprehensive Daily Journal data (90 days)
                        const entriesResponse = await apiRequest("GET", "/api/journal-entries");
                        const entries = await entriesResponse.json();
                        const insightsResponse = await apiRequest("GET", "/api/insights/recent?limit=100");
                        const insights = await insightsResponse.json();
                        const moodTrendsResponse = await apiRequest("GET", `/api/mood-trends?period=${exportPeriod}`);
                        const moodTrends = await moodTrendsResponse.json();
                        
                        // Create PDF document
                        const pdf = new jsPDF();
                        const pageWidth = pdf.internal.pageSize.getWidth();
                        const margin = 20;
                        const maxWidth = pageWidth - 2 * margin;
                        let yPosition = 30;
                        
                        // Professional Header with Branding
                        pdf.setFontSize(24);
                        pdf.setFont('helvetica', 'bold');
                        pdf.setTextColor(59, 130, 246); // Blue color
                        pdf.text('Journaling Mind Space - The Bipolar Mind', margin, yPosition);
                        
                        yPosition += 8;
                        pdf.setFontSize(14);
                        pdf.setFont('helvetica', 'normal');
                        pdf.setTextColor(107, 114, 128); // Gray color
                        pdf.text('The Bipolar Mind - Daily Journal Report', margin, yPosition);
                        
                        // Add horizontal line
                        yPosition += 8;
                        pdf.setDrawColor(229, 231, 235); // Light gray
                        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
                        
                        yPosition += 15;
                        pdf.setFontSize(12);
                        pdf.setFont('helvetica', 'bold');
                        pdf.setTextColor(0, 0, 0); // Black
                        
                        // Use patient name from state
                        const displayName = patientName || '________________';
                        pdf.text(`Patient Name: ${displayName}`, margin, yPosition);
                        
                        yPosition += 10;
                        pdf.setFont('helvetica', 'normal');
                        pdf.text(`Report Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, margin, yPosition);
                        
                        yPosition += 8;
                        pdf.text(`Total Journal Entries: ${entries.length}`, margin, yPosition);
                        
                        yPosition += 8;
                        pdf.text(`Report Period: ${entries.length > 0 ? 
                          `${new Date(Math.min(...entries.map((e: any) => new Date(e.createdAt).getTime()))).toLocaleDateString()} - ${new Date(Math.max(...entries.map((e: any) => new Date(e.createdAt).getTime()))).toLocaleDateString()}` : 
                          'No entries'}`
                        , margin, yPosition);
                        
                        yPosition += 25;
                        
                        // Mood from Journaling - Graph Data Section
                        if (moodTrends && moodTrends.dailyMoods && moodTrends.dailyMoods.length > 0) {
                          pdf.setFontSize(16);
                          pdf.setFont('helvetica', 'bold');
                          pdf.text(`Mood from Journaling - ${exportPeriod} Day Trends Analysis`, margin, yPosition);
                          yPosition += 15;
                          
                          pdf.setFontSize(12);
                          pdf.setFont('helvetica', 'normal');
                          
                          // Calculate mood statistics
                          const moodScores = moodTrends.dailyMoods.map((m: any) => m.mood);
                          const avgMood = (moodScores.reduce((a: number, b: number) => a + b, 0) / moodScores.length).toFixed(1);
                          const maxMood = Math.max(...moodScores);
                          const minMood = Math.min(...moodScores);
                          const totalDays = moodTrends.dailyMoods.length;
                          
                          pdf.text(`Period: ${totalDays} days of mood tracking`, margin, yPosition);
                          yPosition += 8;
                          pdf.text(`Average Mood Score: ${avgMood}/10`, margin, yPosition);
                          yPosition += 8;
                          pdf.text(`Highest Mood Score: ${maxMood}/10`, margin, yPosition);
                          yPosition += 8;
                          pdf.text(`Lowest Mood Score: ${minMood}/10`, margin, yPosition);
                          yPosition += 15;
                          
                          // Recent mood progression (last 14 days)
                          pdf.setFont('helvetica', 'bold');
                          pdf.text('Recent Mood Progression (Last 14 Days):', margin, yPosition);
                          yPosition += 10;
                          
                          pdf.setFont('helvetica', 'normal');
                          const recentMoods = moodTrends.dailyMoods.slice(0, 14);
                          recentMoods.forEach((mood: any, index: number) => {
                            if (index % 2 === 0 && index < 12) { // Two columns
                              const date = new Date(mood.date).toLocaleDateString();
                              const nextMood = recentMoods[index + 1];
                              const leftText = `${date}: ${mood.mood}/10`;
                              const rightText = nextMood ? `${new Date(nextMood.date).toLocaleDateString()}: ${nextMood.mood}/10` : '';
                              
                              pdf.text(leftText, margin, yPosition);
                              if (rightText) {
                                pdf.text(rightText, margin + 90, yPosition);
                              }
                              yPosition += 6;
                            }
                          });
                          yPosition += 20;
                          
                          // Add Mood from Journaling Graph Screenshot
                          pdf.setFont('helvetica', 'bold');
                          pdf.setTextColor(0, 0, 0);
                          pdf.text(`Mood from Journaling - ${exportPeriod} Day Graph:`, margin, yPosition);
                          yPosition += 15;
                          
                          // Capture the SVG graph as an image
                          const captureGraphImage = async () => {
                            return new Promise<string | null>((resolve) => {
                              try {
                                // Set period to selected export period
                                setMoodGraphPeriod(exportPeriod);
                                
                                // Wait for the graph to update
                                setTimeout(() => {
                                  // Find the SVG element
                                  const svgElement = document.querySelector('svg[viewBox="0 0 800 350"]') as SVGElement;
                                  
                                  if (svgElement) {
                                    // Create a new SVG with white background
                                    const svgClone = svgElement.cloneNode(true) as SVGElement;
                                    
                                    // Add white background to the cloned SVG
                                    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                                    rect.setAttribute('width', '100%');
                                    rect.setAttribute('height', '100%');
                                    rect.setAttribute('fill', 'white');
                                    svgClone.insertBefore(rect, svgClone.firstChild);
                                    
                                    // Convert SVG to canvas
                                    const canvas = document.createElement('canvas');
                                    const ctx = canvas.getContext('2d');
                                    canvas.width = 800;
                                    canvas.height = 350;
                                    
                                    // Create blob URL for the SVG
                                    const svgData = new XMLSerializer().serializeToString(svgClone);
                                    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
                                    const url = URL.createObjectURL(svgBlob);
                                    
                                    const img = new Image();
                                    img.onload = () => {
                                      if (ctx) {
                                        ctx.fillStyle = 'white';
                                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                                        ctx.drawImage(img, 0, 0);
                                        const imageData = canvas.toDataURL('image/png');
                                        URL.revokeObjectURL(url);
                                        resolve(imageData);
                                      } else {
                                        resolve(null);
                                      }
                                    };
                                    img.onerror = () => {
                                      URL.revokeObjectURL(url);
                                      resolve(null);
                                    };
                                    img.src = url;
                                  } else {
                                    resolve(null);
                                  }
                                }, 500); // Give more time for graph to update
                              } catch (error) {
                                console.error('Error capturing graph:', error);
                                resolve(null);
                              }
                            });
                          };
                          
                          // Try to capture the graph image
                          const graphImage = await captureGraphImage();
                          
                          if (graphImage) {
                            // Add the graph image to PDF
                            const imgWidth = 150;
                            const imgHeight = (350 / 800) * imgWidth; // Maintain aspect ratio
                            pdf.addImage(graphImage, 'PNG', margin, yPosition, imgWidth, imgHeight);
                            yPosition += imgHeight + 10;
                          } else {
                            // Fallback message if capture fails
                            pdf.setFontSize(10);
                            pdf.setTextColor(150, 150, 150);
                            pdf.text('Graph image could not be captured - please view in application', margin, yPosition);
                            yPosition += 20;
                          }
                        }
                        
                        // Detailed Journal Entries Section
                        if (entries.length > 0) {
                          // Check if we need a new page
                          if (yPosition > 200) {
                            pdf.addPage();
                            yPosition = 30;
                          }
                          
                          pdf.setFontSize(16);
                          pdf.setFont('helvetica', 'bold');
                          pdf.text('Detailed Journal Entries', margin, yPosition);
                          yPosition += 15;
                          
                          entries.forEach((entry: any, index: number) => {
                            // Check if we need a new page
                            if (yPosition > 230) {
                              pdf.addPage();
                              yPosition = 30;
                            }
                            
                            // Entry header with date and time
                            pdf.setFontSize(12);
                            pdf.setFont('helvetica', 'bold');
                            const entryDate = new Date(entry.createdAt).toLocaleDateString();
                            const entryTime = new Date(entry.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                            pdf.text(`Entry ${index + 1} - ${entryDate} at ${entryTime}`, margin, yPosition);
                            yPosition += 12;
                            
                            // Find matching AI insight first
                            const insight = insights.find((ins: any) => ins.entryId === entry.id);
                            if (insight) {
                              pdf.setFontSize(10);
                              pdf.setFont('helvetica', 'bold');
                              pdf.text(`AI Analysis:`, margin, yPosition);
                              yPosition += 8;
                              
                              pdf.setFont('helvetica', 'normal');
                              pdf.text(`• Mood Score: ${insight.moodScore}/10`, margin + 5, yPosition);
                              yPosition += 6;
                              
                              if (insight.keywords && insight.keywords.length > 0) {
                                const keywordsText = `• Key Themes: ${insight.keywords.join(', ')}`;
                                const keywordLines = pdf.splitTextToSize(keywordsText, maxWidth - 5);
                                pdf.text(keywordLines, margin + 5, yPosition);
                                yPosition += keywordLines.length * 5 + 3;
                              }
                              
                              if (insight.moodIndicators && insight.moodIndicators.length > 0) {
                                const indicatorText = `• Mood Indicators: ${insight.moodIndicators.join(', ')}`;
                                const indicatorLines = pdf.splitTextToSize(indicatorText, maxWidth - 5);
                                pdf.text(indicatorLines, margin + 5, yPosition);
                                yPosition += indicatorLines.length * 5 + 8;
                              }
                            }
                            
                            // Entry content
                            pdf.setFontSize(10);
                            pdf.setFont('helvetica', 'bold');
                            pdf.text('Journal Content:', margin, yPosition);
                            yPosition += 8;
                            
                            pdf.setFont('helvetica', 'normal');
                            const contentLines = pdf.splitTextToSize(entry.content || 'No content recorded', maxWidth);
                            pdf.text(contentLines, margin, yPosition);
                            yPosition += contentLines.length * 5 + 15;
                            
                            yPosition += 10; // Space between entries
                          });
                        } else {
                          pdf.setFontSize(12);
                          pdf.text('No journal entries found.', margin, yPosition);
                        }
                        
                        // Add footer to all pages
                        const pageCount = pdf.getNumberOfPages();
                        for (let i = 1; i <= pageCount; i++) {
                          pdf.setPage(i);
                          
                          // Footer line
                          pdf.setDrawColor(229, 231, 235);
                          pdf.line(margin, 280, pageWidth - margin, 280);
                          
                          // Footer text
                          pdf.setFontSize(8);
                          pdf.setFont('helvetica', 'normal');
                          pdf.setTextColor(107, 114, 128);
                          pdf.text('Mind Space - The Bipolar Mind | AI-Powered Mental Health Journaling', margin, 290);
                          
                          // Page number
                          pdf.text(`Page ${i} of ${pageCount}`, pageWidth - margin - 20, 290);
                          
                          // Generated timestamp
                          if (i === 1) {
                            pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin - 60, 285);
                          }
                        }
                        
                        // Save comprehensive PDF report
                        const filename = `mind-space-daily-journal-report-${new Date().toISOString().split('T')[0]}.pdf`;
                        pdf.save(filename);
                        
                        toast({
                          title: "Professional Report Exported",
                          description: "Your branded Mind Space report with mood trends and journal entries has been saved as PDF.",
                        });
                      } catch (error) {
                        console.error('Export error:', error);
                        toast({
                          title: "Export Failed", 
                          description: "Failed to export data. Please try again.",
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mr-3">
                      <Download className="h-4 w-4 text-blue-600" />
                    </div>
                    Export Data
                  </Button>
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  Download a PDF to share with your healthcare provider
                </p>
                
                {/* Patient Name Input for Healthcare Export */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-blue-600" />
                    <Label htmlFor="patient-name" className="text-sm font-medium text-blue-900">
                      Patient Name for Healthcare Export
                    </Label>
                  </div>
                  <Input
                    id="patient-name"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter your full name for healthcare provider reports"
                    className="w-full bg-white border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                  <p className="text-xs text-blue-600 mt-1">
                    This name will appear on exported reports shared with healthcare providers
                  </p>
                </div>
                
                {/* Export Period Selection */}
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4 text-gray-600" />
                    <Label htmlFor="export-period" className="text-sm font-medium text-gray-900">
                      Export Period Selection
                    </Label>
                  </div>
                  <Select value={exportPeriod} onValueChange={setExportPeriod}>
                    <SelectTrigger className="w-full bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-600 mt-1">
                    Choose the time period for mood trend analysis in your export
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}



        {/* Mood Journaling Graph at Bottom of Daily Journal */}
        {!hasSearchQuery && (
          <div className="mt-12">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <BarChart3 className="h-6 w-6 text-blue-600" />
                    Mood from Journaling
                  </CardTitle>
                  <Select value={moodGraphPeriod} onValueChange={setMoodGraphPeriod}>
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
              </CardHeader>
              <CardContent>
                {moodTrends?.dailyMoods && moodTrends.dailyMoods.length > 0 ? (
                  <div className="space-y-4">
                    <div className="h-80">
                      <svg className="w-full h-full" viewBox="0 0 800 350">
                        {/* Grid lines */}
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <line
                            key={i}
                            x1="50"
                            y1={50 + (i * 40)}
                            x2="750"
                            y2={50 + (i * 40)}
                            stroke="#f1f5f9"
                            strokeWidth="1"
                          />
                        ))}
                        
                        {/* Y-axis labels with "Excellent" properly positioned above 10 */}
                        <text x="25" y="45" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">Excellent</text>
                        <text x="25" y="60" fontSize="12" fill="#64748b" textAnchor="middle">10</text>
                        <text x="25" y="100" fontSize="12" fill="#64748b" textAnchor="middle">8</text>
                        <text x="25" y="140" fontSize="12" fill="#64748b" textAnchor="middle">6</text>
                        <text x="25" y="180" fontSize="12" fill="#64748b" textAnchor="middle">4</text>
                        <text x="25" y="220" fontSize="12" fill="#64748b" textAnchor="middle">2</text>
                        <text x="25" y="260" fontSize="12" fill="#64748b" textAnchor="middle">0</text>

                        {/* Mood Line (Blue) */}
                        {moodTrends.dailyMoods.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={moodTrends.dailyMoods
                              .slice(0, parseInt(moodGraphPeriod))
                              .map((data: any, index: number) => {
                                const x = moodTrends.dailyMoods.length === 1 ? 400 : 50 + (index / (Math.min(moodTrends.dailyMoods.length, parseInt(moodGraphPeriod)) - 1)) * 700;
                                const y = 250 - ((data.mood / 10) * 200);
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                        )}
                        
                        {/* Data points */}
                        {moodTrends.dailyMoods.slice(0, parseInt(moodGraphPeriod)).map((data: any, index: number) => {
                          const x = moodTrends.dailyMoods.length === 1 ? 400 : 50 + (index / (Math.min(moodTrends.dailyMoods.length, parseInt(moodGraphPeriod)) - 1)) * 700;
                          const y = 250 - ((data.mood / 10) * 200);
                          
                          return (
                            <circle
                              key={index}
                              cx={x}
                              cy={y}
                              r="4"
                              fill="#3b82f6"
                              stroke="#ffffff"
                              strokeWidth="2"
                            />
                          );
                        })}
                        
                        {/* Bottom date labels - only show every few dates to avoid overlap */}
                        {moodTrends.dailyMoods.slice(0, parseInt(moodGraphPeriod)).map((data: any, index: number) => {
                          const totalDays = Math.min(moodTrends.dailyMoods.length, parseInt(moodGraphPeriod));
                          const x = moodTrends.dailyMoods.length === 1 ? 400 : 50 + (index / (totalDays - 1)) * 700;
                          const date = new Date(data.date);
                          const dateStr = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
                          
                          // Show dates with intelligent spacing to avoid overlap
                          const shouldShowDate = totalDays <= 7 ? true : 
                                               totalDays <= 14 ? index % 2 === 0 : 
                                               totalDays <= 30 ? index % 4 === 0 : 
                                               index % 7 === 0;
                          
                          if (!shouldShowDate) return null;
                          
                          return (
                            <text
                              key={`date-${index}`}
                              x={x}
                              y="290"
                              fontSize="12"
                              fill="#1f2937"
                              textAnchor="middle"
                              fontWeight="bold"
                              transform={totalDays > 14 ? `rotate(-45 ${x} 290)` : undefined}
                            >
                              {dateStr}
                            </text>
                          );
                        })}
                      </svg>
                    </div>
                    
                    <div className="flex justify-center">
                      <div className="text-sm text-neutral-600">
                        Mood patterns from your journaling entries
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-neutral-500 mb-4">No mood data available yet</div>
                    <p className="text-sm text-neutral-400">
                      Start journaling to see your mood patterns over time
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Notification Preferences Section */}
        <div className="mt-8 mb-4">
          <NotificationPreferences />
        </div>
      </div>
      </div>
    </div>
  );
}
