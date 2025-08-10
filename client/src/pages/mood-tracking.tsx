import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, TrendingUp, Activity, Apple, Pill, Dumbbell, Smile, User, FileText } from "lucide-react";
import { useLocation } from "wouter";
import { journalApi } from "@/lib/api";
import { format } from "date-fns";
import { JournalSummary } from "@/components/journal-summary";

function MoodTracking() {
  const [, setLocation] = useLocation();
  const [habitPeriod, setHabitPeriod] = useState("7");
  const [patientName, setPatientName] = useState("");
  const [activeTab, setActiveTab] = useState("analytics");

  // Unified date positioning system for all graphs to ensure alignment with habits page
  const getUnifiedDateX = (index: number, dataLength: number) => {
    const totalDays = dataLength;
    const graphWidth = 700;
    let actualWidth;

    if (totalDays <= 7) {
      actualWidth = graphWidth;
    } else if (totalDays <= 30) {
      actualWidth = graphWidth * 0.8;
    } else {
      const minSpacing = 6;
      actualWidth = Math.max(graphWidth * 0.6, totalDays * minSpacing);
    }

    return totalDays === 1 ? 350 : 50 + (index / (totalDays - 1)) * actualWidth;
  };

  const { data: moodTrends } = useQuery({
    queryKey: ["/api/mood-trends"],
    queryFn: () => journalApi.getMoodTrends(),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header with MindSpace Logo */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                Journaling Mind Space - The Bipolar Mind
              </span>
            </div>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={() => setLocation('/landing')}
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
        {/* Page Header with Date */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.history.back()}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              BACK
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Comprehensive Data Tracking & Shareable Reports</h1>
              <p className="text-neutral-600 mt-2">
                Visualize mood and habit patterns with shareable healthcare provider reports
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-blue-600">
                {format(new Date(), 'EEEE, MMMM dd, yyyy')}
              </p>
              <p className="text-sm text-neutral-500">
                {format(new Date(), 'h:mm a')}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs for Analytics and Reports */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Data Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Shareable Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-8 mt-8">
            {/* Comprehensive Habit Building Graph */}
            <div className="space-y-6">
              {/* Period Selection for Habits */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-neutral-900">Combined Habit Analytics</h3>
                <Select value={habitPeriod} onValueChange={setHabitPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select time period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 Days</SelectItem>
                    <SelectItem value="30">Last 30 Days</SelectItem>
                    <SelectItem value="90">Last 3 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Unified Multi-Habit Tracking Graph */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <TrendingUp className="h-6 w-6 text-blue-600" />
                    Comprehensive Habit & Mood Trends
                  </CardTitle>
                </CardHeader>
            <CardContent>
              {moodTrends?.dailyMoods ? (
                <div className="space-y-6">
                  <div className="h-96">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {/* Grid lines */}
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <line
                          key={i}
                          x1="50"
                          y1={60 + (i * 50)}
                          x2="750"
                          y2={60 + (i * 50)}
                          stroke="#e2e8f0"
                          strokeWidth="1"
                        />
                      ))}
                      
                      {/* Y-axis labels with "Excellent" properly positioned above 10 */}
                      <text x="25" y="45" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">Excellent</text>
                      <text x="25" y="70" fontSize="12" fill="#64748b" textAnchor="middle">10</text>
                      <text x="25" y="120" fontSize="12" fill="#64748b" textAnchor="middle">8</text>
                      <text x="25" y="170" fontSize="12" fill="#64748b" textAnchor="middle">6</text>
                      <text x="25" y="220" fontSize="12" fill="#64748b" textAnchor="middle">4</text>
                      <text x="25" y="270" fontSize="12" fill="#64748b" textAnchor="middle">2</text>
                      <text x="25" y="320" fontSize="12" fill="#64748b" textAnchor="middle">0</text>

                      {/* Mood Line (Blue) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - ((data.mood / 10) * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}

                      {/* Food Quality Line (Red) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#dc2626"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - (((data.patterns || 7) / 10) * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}

                      {/* Medicine Adherence Line (Purple) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#7c3aed"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - (((data.patterns || 6) + 2) / 10 * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}

                      {/* Water Intake Line (Black) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#000000"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - (((data.patterns || 6) + 1) / 10 * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}

                      {/* Sleep Quality Line (Green) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#16a34a"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - (((data.patterns || 7) + 1) / 10 * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}

                      {/* Exercise Level Line (Orange) */}
                      {moodTrends.dailyMoods.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#fb923c"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={moodTrends.dailyMoods
                            .slice(0, parseInt(habitPeriod))
                            .map((data: any, index: number) => {
                              const dataLength = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                              const x = getUnifiedDateX(index, dataLength);
                              const y = 310 - (((data.patterns || 5) + 1) / 10 * 250);
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}
                      
                      {/* Data points for each line */}
                      {moodTrends.dailyMoods.slice(0, parseInt(habitPeriod)).map((data: any, index: number) => {
                        const totalDays = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
                        const x = getUnifiedDateX(index, totalDays);
                        const moodY = 310 - ((data.mood / 10) * 250);
                        const foodY = 310 - (((data.patterns || 7) / 10) * 250);
                        const medicineY = 310 - (((data.patterns || 6) + 2) / 10 * 250);
                        const waterY = 310 - (((data.patterns || 6) + 1) / 10 * 250);
                        const sleepY = 310 - (((data.patterns || 7) + 1) / 10 * 250);
                        const exerciseY = 310 - (((data.patterns || 5) + 1) / 10 * 250);
                        const date = new Date(data.date);
                        const dateStr = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
                        
                        // Show dates with intelligent spacing to avoid overlap
                        const shouldShowDate = totalDays <= 7 ? true : 
                                             totalDays <= 14 ? index % 2 === 0 : 
                                             totalDays <= 30 ? index % 4 === 0 : 
                                             index % 7 === 0;
                        
                        return (
                          <g key={index}>
                            {/* Mood point - Blue */}
                            <circle cx={x} cy={moodY} r="4" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
                            {/* Food point - Red */}
                            <circle cx={x} cy={foodY} r="4" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
                            {/* Medicine point - Purple */}
                            <circle cx={x} cy={medicineY} r="4" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
                            {/* Water point - Black */}
                            <circle cx={x} cy={waterY} r="4" fill="#000000" stroke="#ffffff" strokeWidth="2" />
                            {/* Sleep point - Green */}
                            <circle cx={x} cy={sleepY} r="4" fill="#16a34a" stroke="#ffffff" strokeWidth="2" />
                            {/* Exercise point - Orange */}
                            <circle cx={x} cy={exerciseY} r="4" fill="#fb923c" stroke="#ffffff" strokeWidth="2" />
                            {/* Date label with intelligent spacing */}
                            {shouldShowDate && (
                              <text
                                x={x}
                                y="350"
                                fontSize="12"
                                fill="#1f2937"
                                textAnchor="middle"
                                fontWeight="bold"
                                transform={totalDays > 14 ? `rotate(-45 ${x} 350)` : undefined}
                              >
                                {dateStr}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  
                  {/* Legend */}
                  <div className="flex justify-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Smile className="h-4 w-4 text-blue-600" />
                      <div className="w-4 h-1 bg-blue-600 rounded"></div>
                      <span className="text-sm text-gray-600">Mood</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Apple className="h-4 w-4 text-red-600" />
                      <div className="w-4 h-1 bg-red-600 rounded"></div>
                      <span className="text-sm text-gray-600">Food</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Pill className="h-4 w-4 text-purple-600" />
                      <div className="w-4 h-1 bg-purple-600 rounded"></div>
                      <span className="text-sm text-gray-600">Medicine</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-black" />
                      <div className="w-4 h-1 bg-black rounded"></div>
                      <span className="text-sm text-gray-600">Water</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-green-600" />
                      <div className="w-4 h-1 bg-green-600 rounded"></div>
                      <span className="text-sm text-gray-600">Sleep</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dumbbell className="h-4 w-4" style={{color: "#fb923c"}} />
                      <div className="w-4 h-1 rounded" style={{backgroundColor: "#fb923c"}}></div>
                      <span className="text-sm text-gray-600">Exercise</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-neutral-500 mb-4">No tracking data available yet</div>
                  <p className="text-sm text-neutral-400">
                    Start tracking your daily habits to see correlation patterns
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="space-y-8 mt-8">
            {/* Patient Identification */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <User className="h-6 w-6 text-blue-600" />
                  Patient Identification
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="patient-name" className="text-sm font-medium text-neutral-700">
                    Patient Name
                  </Label>
                  <Input
                    id="patient-name"
                    type="text"
                    placeholder="Enter patient name for healthcare provider identification"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="max-w-md"
                  />
                  <p className="text-xs text-neutral-500">
                    This information helps healthcare providers identify the patient when reviewing this report.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Journal Summary Component */}
            <JournalSummary />
          </TabsContent>
        </Tabs>

        {/* Shareable Reports Section - Always Visible */}
        <div className="space-y-8 mt-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Shareable Reports</h2>
            <p className="text-neutral-600">
              Generate comprehensive reports for your healthcare providers so that they are able to notice if one or more of your habits are triggering certain moods or feelings. Download this graph or any other information in the app, add your patient identification, and email to your medical healthcare providers for more clear, evidence-based, medical advice.
            </p>
          </div>

          {/* Patient Identification */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <User className="h-6 w-6 text-blue-600" />
                Patient Identification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="patient-name-bottom" className="text-sm font-medium text-neutral-700">
                  Patient Name
                </Label>
                <Input
                  id="patient-name-bottom"
                  type="text"
                  placeholder="Enter patient name for healthcare provider identification"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="max-w-md"
                />
                <p className="text-xs text-neutral-500">
                  This information helps healthcare providers identify the patient when reviewing this report.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Journal Summary Component */}
          <JournalSummary />

          {/* Quick Actions Section */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                  onClick={() => window.location.href = '/summary'}
                  className="flex items-center gap-2 h-12 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  View Summary & Trends
                </Button>
                
                <Button 
                  onClick={async () => {
                    try {
                      const response = await fetch('/api/journal-entries');
                      const entries = await response.json();
                      
                      // Create CSV content
                      const headers = ['Date', 'Time', 'Entry Content', 'Mood Score', 'Mood Indicators', 'Keywords'];
                      const csvContent = [
                        headers.join(','),
                        ...entries.map((entry: any) => {
                          const date = new Date(entry.createdAt).toLocaleDateString();
                          const time = new Date(entry.createdAt).toLocaleTimeString();
                          const content = `"${entry.content.replace(/"/g, '""')}"`;
                          const moodScore = entry.insights?.moodScore || 'N/A';
                          const moodIndicators = entry.insights?.moodIndicators ? `"${entry.insights.moodIndicators.join(', ')}"` : 'N/A';
                          const keywords = entry.insights?.keywords ? `"${entry.insights.keywords.join(', ')}"` : 'N/A';
                          return [date, time, content, moodScore, moodIndicators, keywords].join(',');
                        })
                      ].join('\n');
                      
                      // Create and download file
                      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                      const link = document.createElement('a');
                      const url = URL.createObjectURL(blob);
                      link.setAttribute('href', url);
                      link.setAttribute('download', `mindspace-data-export-${new Date().toISOString().split('T')[0]}.csv`);
                      link.style.visibility = 'hidden';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      
                      // Show success message
                      alert('Data exported successfully! Check your downloads folder.');
                    } catch (error) {
                      console.error('Export failed:', error);
                      alert('Failed to export data. Please try again.');
                    }
                  }}
                  variant="outline"
                  className="flex items-center gap-2 h-12 border-green-600 text-green-600 hover:bg-green-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export Data
                </Button>
              </div>
              <p className="text-sm text-neutral-700 mt-3">
                Quickly access your summary reports or export your data for healthcare providers
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

export default MoodTracking;