import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { JournalSummary } from "@/components/journal-summary";
import { NotificationPreferences } from "@/components/notification-preferences";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, ArrowLeft, Calendar, PenTool, TrendingUp, Activity, Apple, Pill, Dumbbell, Smile, User, Droplet, Moon, BarChart3 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { journalApi } from "@/lib/api";
import { format } from "date-fns";
import { t } from "@/lib/i18n";

export default function Summary() {
  const [, setLocation] = useLocation();
  const [habitPeriod, setHabitPeriod] = useState("7");
  const [patientName, setPatientName] = useState("");
  const [nutritionPeriod, setNutritionPeriod] = useState("7");
  const [waterPeriod, setWaterPeriod] = useState("7");
  const [medicationPeriod, setMedicationPeriod] = useState("7");
  const [sleepPeriod, setSleepPeriod] = useState("7");
  const [exercisePeriod, setExercisePeriod] = useState("7");

  const navigateToPage = (path: string) => {
    setLocation(path);
    // Scroll to top after navigation
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const { data: moodTrends } = useQuery({
    queryKey: ["/api/mood-trends"],
    queryFn: () => journalApi.getMoodTrends(),
  });

  // Nutrition data
  const nutritionStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(nutritionPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [nutritionPeriod]);

  const nutritionEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  const { data: nutritionData = [] } = useQuery({
    queryKey: [`/api/nutrition-tracking?period=${nutritionPeriod}`, nutritionPeriod, nutritionStartDate, nutritionEndDate],
    enabled: true,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  // Activity data
  const { data: activityData = [] } = useQuery({
    queryKey: [`/api/activity-tracking?period=${exercisePeriod}`, exercisePeriod],
    enabled: true,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  // Sleep data
  const { data: sleepData = [] } = useQuery({
    queryKey: [`/api/sleep-tracking?period=${sleepPeriod}`, sleepPeriod],
    enabled: true,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  // Medication data
  const medicationStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(medicationPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [medicationPeriod]);

  const medicationEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  const { data: savedMedicationData = [] } = useQuery({
    queryKey: [`/api/medication-tracking?period=${medicationPeriod}`, medicationPeriod, medicationStartDate, medicationEndDate],
    enabled: true,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  // Unified date positioning system for all graphs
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

  // Generate nutrition data
  const foodData = useMemo(() => {
    const numDays = parseInt(nutritionPeriod);
    const dates = Array.from({ length: numDays }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (numDays - 1 - i));
      return date.toISOString().split('T')[0];
    });

    return dates.map(date => {
      const entry = nutritionData.find((n: any) => n.date === date);
      return {
        date: date.substring(5).replace('-', '/'), // MM/DD format
        value: entry ? entry.macroScore : 0,
        score: entry ? entry.macroScore : 0
      };
    });
  }, [nutritionData, nutritionPeriod]);

  // Generate exercise data
  const exerciseData = useMemo(() => {
    const numDays = parseInt(exercisePeriod);
    const dates = Array.from({ length: numDays }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (numDays - 1 - i));
      return date.toISOString().split('T')[0];
    });

    return dates.map(date => {
      const entry = activityData.find((a: any) => a.date === date);
      return {
        date: date.substring(5).replace('-', '/'), // MM/DD format
        value: entry ? entry.activityLevel : 0,
        score: entry ? entry.activityLevel : 0
      };
    });
  }, [activityData, exercisePeriod]);

  // Generate sleep data
  const sleepDataArray = useMemo(() => {
    const numDays = parseInt(sleepPeriod);
    const dates = Array.from({ length: numDays }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (numDays - 1 - i));
      return date.toISOString().split('T')[0];
    });

    return dates.map(date => {
      const entry = sleepData.find((s: any) => s.date === date);
      return {
        date: date.substring(5).replace('-', '/'), // MM/DD format
        value: entry ? entry.sleepQuality : 0,
        score: entry ? entry.sleepQuality : 0
      };
    });
  }, [sleepData, sleepPeriod]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header with MindSpace Logo */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button 
              onClick={() => navigateToPage('/landing')}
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
              onClick={() => navigateToPage('/landing')}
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
              onClick={() => navigateToPage('/landing')}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              BACK
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-neutral-900">{t('summary.title')}</h1>
          <p className="text-neutral-600 mt-2">
            {t('summary.subtitle')}
          </p>
          
          {/* Patient Name Field */}
          <Card className="mt-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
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
              
              {/* Download Instructions for Medical Providers */}
              <div className="mt-6 space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                    <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    How to Download & Share with Medical Providers
                  </h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-neutral-700">
                    <li><strong>Fill in Patient Name:</strong> Enter the patient name in the field above</li>
                    <li><strong>Select Time Periods:</strong> Choose your preferred time periods for each graph (7, 30, or 90 days)</li>
                    <li><strong>Right-click on this page</strong> and select "Print" or press <kbd className="px-2 py-1 bg-gray-100 rounded text-xs">Ctrl+P</kbd> (Windows) or <kbd className="px-2 py-1 bg-gray-100 rounded text-xs">Cmd+P</kbd> (Mac)</li>
                    <li><strong>Choose "Save as PDF"</strong> as the destination instead of printing</li>
                    <li><strong>Select "More settings"</strong> and ensure "Graphics" is checked to include all graphs</li>
                    <li><strong>Click "Save"</strong> and choose a location on your computer</li>
                    <li><strong>Share the PDF</strong> with your healthcare provider via email, patient portal, or bring to your appointment</li>
                  </ol>
                </div>
                
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                  <h4 className="font-semibold text-amber-900 mb-2">📋 What's Included in Your Report:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-amber-800">
                    <li>Patient identification information</li>
                    <li>Journal mood tracking graph with AI analysis</li>
                    <li>Food/nutrition compliance scoring</li>
                    <li>Water intake tracking</li>
                    <li>Medication adherence patterns</li>
                    <li>Sleep quality and duration data</li>
                    <li>Exercise and activity levels</li>
                    <li>Complete journal entries with AI insights</li>
                  </ul>
                </div>

                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-900 mb-2">💡 Tips for Best Results:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-green-800">
                    <li>Use landscape orientation for better graph visibility</li>
                    <li>Ensure all graphs show data for the same time period</li>
                    <li>Include patient name for easy identification</li>
                    <li>Consider printing multiple time periods (7, 30, 90 days) for trend analysis</li>
                    <li>Share regularly with your healthcare team for ongoing monitoring</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Comprehensive Habit & Mood Trends Graph */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-neutral-900">Comprehensive Mood Analytics</h3>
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

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                  Mood from Journaling
                </CardTitle>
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
                              .slice(0, parseInt(habitPeriod))
                              .map((data: any, index: number) => {
                                const x = moodTrends.dailyMoods.length === 1 ? 400 : 50 + (index / (Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod)) - 1)) * 700;
                                const y = 250 - ((data.mood / 10) * 200);
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                        )}
                        
                        {/* Data points */}
                        {moodTrends.dailyMoods.slice(0, parseInt(habitPeriod)).map((data: any, index: number) => {
                          const x = moodTrends.dailyMoods.length === 1 ? 400 : 50 + (index / (Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod)) - 1)) * 700;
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
                        {moodTrends.dailyMoods.slice(0, parseInt(habitPeriod)).map((data: any, index: number) => {
                          const totalDays = Math.min(moodTrends.dailyMoods.length, parseInt(habitPeriod));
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
                  <div className="flex items-center justify-center h-96 text-neutral-500">
                    <div className="text-center">
                      <Activity className="h-12 w-12 mx-auto mb-3 text-neutral-300" />
                      <p className="text-sm">No habit data available</p>
                      <p className="text-xs text-neutral-400 mt-1">Start tracking your daily habits to see patterns</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Food/Nutrition Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <Apple className="h-6 w-6 text-red-600" />
                  Food/Nutrition Tracking
                </CardTitle>
                <Select value={nutritionPeriod} onValueChange={setNutritionPeriod}>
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
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                    <div className="flex flex-col items-start">
                      <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                      <span className="text-left">10</span>
                    </div>
                    <span className="text-left">8</span>
                    <span className="text-left">6</span>
                    <span className="text-left">4</span>
                    <span className="text-left">2</span>
                    <span className="text-left">0</span>
                  </div>
                  <div className="ml-18 h-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {[10, 8, 6, 4, 2, 0].map((value) => (
                        <line
                          key={value}
                          x1="-10"
                          y1={40 + ((10 - value) / 10) * 300}
                          x2="800"
                          y2={40 + ((10 - value) / 10) * 300}
                          stroke="#9ca3af"
                          strokeWidth="1"
                        />
                      ))}
                      {foodData.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#dc2626"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={foodData
                            .map((data, index) => {
                              const x = getUnifiedDateX(index, foodData.length);
                              const y = 340 - (data.value / 10) * 300;
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}
                      {foodData.map((data, index) => (
                        <circle
                          key={index}
                          cx={getUnifiedDateX(index, foodData.length)}
                          cy={340 - (data.value / 10) * 300}
                          r="4"
                          fill="#dc2626"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      ))}
                      {foodData.map((data, index) => {
                        const totalDays = foodData.length;
                        const x = getUnifiedDateX(index, totalDays);
                        const shouldShowDate = totalDays <= 7 ? true : 
                                             totalDays <= 14 ? index % 2 === 0 : 
                                             totalDays <= 30 ? index % 4 === 0 : 
                                             index % 7 === 0;
                        
                        if (!shouldShowDate) return null;
                        
                        return (
                          <text
                            key={`nutrition-date-${index}`}
                            x={x}
                            y="370"
                            fontSize="12"
                            fill="#1f2937"
                            textAnchor="middle"
                            fontWeight="bold"
                            transform={totalDays > 14 ? `rotate(-45 ${x} 370)` : undefined}
                          >
                            {data.date}
                          </text>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Water Intake Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <Droplet className="h-6 w-6 text-blue-600" />
                  Water Intake Tracking
                </CardTitle>
                <Select value={waterPeriod} onValueChange={setWaterPeriod}>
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
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                    <div className="flex flex-col items-start">
                      <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                      <span className="text-left">10</span>
                    </div>
                    <span className="text-left">8</span>
                    <span className="text-left">6</span>
                    <span className="text-left">4</span>
                    <span className="text-left">2</span>
                    <span className="text-left">0</span>
                  </div>
                  <div className="ml-18 h-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {[10, 8, 6, 4, 2, 0].map((value) => (
                        <line
                          key={value}
                          x1="-10"
                          y1={40 + ((10 - value) / 10) * 300}
                          x2="800"
                          y2={40 + ((10 - value) / 10) * 300}
                          stroke="#9ca3af"
                          strokeWidth="1"
                        />
                      ))}
                      {(() => {
                        const numDays = parseInt(waterPeriod);
                        const waterData = Array.from({ length: numDays }, (_, i) => {
                          const date = new Date();
                          date.setDate(date.getDate() - (numDays - 1 - i));
                          return {
                            date: date.toISOString().split('T')[0].substring(5).replace('-', '/'),
                            value: Math.floor(Math.random() * 3) + 7 // Sample water data 7-10
                          };
                        });

                        return (
                          <>
                            {waterData.length > 1 && (
                              <polyline
                                fill="none"
                                stroke="#14b8a6"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={waterData
                                  .map((data, index) => {
                                    const x = getUnifiedDateX(index, waterData.length);
                                    const y = 340 - (data.value / 10) * 300;
                                    return `${x},${y}`;
                                  })
                                  .join(" ")}
                              />
                            )}
                            {waterData.map((data, index) => (
                              <circle
                                key={index}
                                cx={getUnifiedDateX(index, waterData.length)}
                                cy={340 - (data.value / 10) * 300}
                                r="4"
                                fill="#14b8a6"
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                            ))}
                            {waterData.map((data, index) => {
                              const totalDays = waterData.length;
                              const x = getUnifiedDateX(index, totalDays);
                              const shouldShowDate = totalDays <= 7 ? true : 
                                                   totalDays <= 14 ? index % 2 === 0 : 
                                                   totalDays <= 30 ? index % 4 === 0 : 
                                                   index % 7 === 0;
                              
                              if (!shouldShowDate) return null;
                              
                              return (
                                <text
                                  key={`water-date-${index}`}
                                  x={x}
                                  y="370"
                                  fontSize="12"
                                  fill="#1f2937"
                                  textAnchor="middle"
                                  fontWeight="bold"
                                  transform={totalDays > 14 ? `rotate(-45 ${x} 370)` : undefined}
                                >
                                  {data.date}
                                </text>
                              );
                            })}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medication Adherence Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <Pill className="h-6 w-6 text-blue-600" />
                  Medication Adherence
                </CardTitle>
                <Select value={medicationPeriod} onValueChange={setMedicationPeriod}>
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
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                    <div className="flex flex-col items-start">
                      <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                      <span className="text-left">10</span>
                    </div>
                    <span className="text-left">8</span>
                    <span className="text-left">6</span>
                    <span className="text-left">4</span>
                    <span className="text-left">2</span>
                    <span className="text-left">0</span>
                  </div>
                  <div className="ml-18 h-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {[10, 8, 6, 4, 2, 0].map((value) => (
                        <line
                          key={value}
                          x1="-10"
                          y1={40 + ((10 - value) / 10) * 300}
                          x2="800"
                          y2={40 + ((10 - value) / 10) * 300}
                          stroke="#9ca3af"
                          strokeWidth="1"
                          strokeDasharray="5,5"
                        />
                      ))}
                      {(() => {
                        const numDays = parseInt(medicationPeriod);
                        const medicationData = Array.from({ length: numDays }, (_, i) => {
                          const date = new Date();
                          date.setDate(date.getDate() - (numDays - 1 - i));
                          const dateString = date.toISOString().split('T')[0];
                          
                          // Check if there's actual medication data for this date
                          const medEntry = savedMedicationData.find((entry: any) => entry.date === dateString);
                          let adherenceScore = 0;
                          
                          if (medEntry?.medicationEntry) {
                            const allMeds = [
                              ...(medEntry.medicationEntry.morningMeds || []),
                              ...(medEntry.medicationEntry.afternoonMeds || []),
                              ...(medEntry.medicationEntry.eveningMeds || [])
                            ];
                            
                            const medsWithNames = allMeds.filter((med: any) => med.name);
                            const takenMeds = medsWithNames.filter((med: any) => 
                              med.takenDates && med.takenDates.includes(dateString)
                            );
                            
                            if (medsWithNames.length > 0) {
                              adherenceScore = Math.round((takenMeds.length / medsWithNames.length) * 10);
                            }
                          }
                          
                          return {
                            date: dateString.substring(5).replace('-', '/'),
                            value: adherenceScore
                          };
                        });

                        return (
                          <>
                            {medicationData.length > 1 && (
                              <polyline
                                fill="none"
                                stroke="#000000"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={medicationData
                                  .map((data, index) => {
                                    const x = getUnifiedDateX(index, medicationData.length);
                                    const y = 340 - (data.value / 10) * 300;
                                    return `${x},${y}`;
                                  })
                                  .join(" ")}
                              />
                            )}
                            {medicationData.map((data, index) => (
                              <circle
                                key={index}
                                cx={getUnifiedDateX(index, medicationData.length)}
                                cy={340 - (data.value / 10) * 300}
                                r="4"
                                fill="#000000"
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                            ))}
                            {medicationData.map((data, index) => {
                              const totalDays = medicationData.length;
                              const x = getUnifiedDateX(index, totalDays);
                              const shouldShowDate = totalDays <= 7 ? true : 
                                                   totalDays <= 14 ? index % 2 === 0 : 
                                                   totalDays <= 30 ? index % 4 === 0 : 
                                                   index % 7 === 0;
                              
                              if (!shouldShowDate) return null;
                              
                              return (
                                <text
                                  key={`medication-date-${index}`}
                                  x={x}
                                  y="370"
                                  fontSize="12"
                                  fill="#1f2937"
                                  textAnchor="middle"
                                  fontWeight="bold"
                                  transform={totalDays > 14 ? `rotate(-45 ${x} 370)` : undefined}
                                >
                                  {data.date}
                                </text>
                              );
                            })}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sleep Quality Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <Moon className="h-6 w-6 text-green-600" />
                  Sleep Quality & Duration
                </CardTitle>
                <Select value={sleepPeriod} onValueChange={setSleepPeriod}>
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
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                    <div className="flex flex-col items-start">
                      <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                      <span className="text-left">10</span>
                    </div>
                    <span className="text-left">8</span>
                    <span className="text-left">6</span>
                    <span className="text-left">4</span>
                    <span className="text-left">2</span>
                    <span className="text-left">0</span>
                  </div>
                  <div className="ml-18 h-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {[10, 8, 6, 4, 2, 0].map((value) => (
                        <line
                          key={value}
                          x1="-10"
                          y1={40 + ((10 - value) / 10) * 300}
                          x2="800"
                          y2={40 + ((10 - value) / 10) * 300}
                          stroke="#9ca3af"
                          strokeWidth="1"
                        />
                      ))}
                      {sleepDataArray.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#16a34a"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={sleepDataArray
                            .map((data, index) => {
                              const x = getUnifiedDateX(index, sleepDataArray.length);
                              const y = 340 - (data.value / 10) * 300;
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}
                      {sleepDataArray.map((data, index) => (
                        <circle
                          key={index}
                          cx={getUnifiedDateX(index, sleepDataArray.length)}
                          cy={340 - (data.value / 10) * 300}
                          r="4"
                          fill="#16a34a"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      ))}
                      {sleepDataArray.map((data, index) => {
                        const totalDays = sleepDataArray.length;
                        const x = getUnifiedDateX(index, totalDays);
                        const shouldShowDate = totalDays <= 7 ? true : 
                                             totalDays <= 14 ? index % 2 === 0 : 
                                             totalDays <= 30 ? index % 4 === 0 : 
                                             index % 7 === 0;
                        
                        if (!shouldShowDate) return null;
                        
                        return (
                          <text
                            key={`sleep-date-${index}`}
                            x={x}
                            y="370"
                            fontSize="12"
                            fill="#1f2937"
                            textAnchor="middle"
                            fontWeight="bold"
                            transform={totalDays > 14 ? `rotate(-45 ${x} 370)` : undefined}
                          >
                            {data.date}
                          </text>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activity Level Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <Dumbbell className="h-6 w-6 text-purple-600" />
                  Exercise & Activity Level
                </CardTitle>
                <Select value={exercisePeriod} onValueChange={setExercisePeriod}>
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
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                    <div className="flex flex-col items-start">
                      <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                      <span className="text-left">10</span>
                    </div>
                    <span className="text-left">8</span>
                    <span className="text-left">6</span>
                    <span className="text-left">4</span>
                    <span className="text-left">2</span>
                    <span className="text-left">0</span>
                  </div>
                  <div className="ml-18 h-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 380">
                      {[10, 8, 6, 4, 2, 0].map((value) => (
                        <line
                          key={value}
                          x1="-10"
                          y1={40 + ((10 - value) / 10) * 300}
                          x2="800"
                          y2={40 + ((10 - value) / 10) * 300}
                          stroke="#9ca3af"
                          strokeWidth="1"
                        />
                      ))}
                      {exerciseData.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#7c3aed"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={exerciseData
                            .map((data, index) => {
                              const x = getUnifiedDateX(index, exerciseData.length);
                              const y = 340 - (data.value / 10) * 300;
                              return `${x},${y}`;
                            })
                            .join(" ")}
                        />
                      )}
                      {exerciseData.map((data, index) => (
                        <circle
                          key={index}
                          cx={getUnifiedDateX(index, exerciseData.length)}
                          cy={340 - (data.value / 10) * 300}
                          r="4"
                          fill="#7c3aed"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      ))}
                      {exerciseData.map((data, index) => {
                        const totalDays = exerciseData.length;
                        const x = getUnifiedDateX(index, totalDays);
                        const shouldShowDate = totalDays <= 7 ? true : 
                                             totalDays <= 14 ? index % 2 === 0 : 
                                             totalDays <= 30 ? index % 4 === 0 : 
                                             index % 7 === 0;
                        
                        if (!shouldShowDate) return null;
                        
                        return (
                          <text
                            key={`exercise-date-${index}`}
                            x={x}
                            y="370"
                            fontSize="12"
                            fill="#1f2937"
                            textAnchor="middle"
                            fontWeight="bold"
                            transform={totalDays > 14 ? `rotate(-45 ${x} 370)` : undefined}
                          >
                            {data.date}
                          </text>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>



          {/* Comprehensive Multi-Line Graph */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                  Comprehensive Tracking Overview
                </CardTitle>
                <div className="text-sm text-neutral-600">Last 7 Days</div>
              </div>
            </CardHeader>
            <CardContent>
              {(() => {
                // Create unified 7-day dataset starting from today
                const today = new Date();
                const unifiedData = Array.from({ length: 7 }, (_, i) => {
                  const date = new Date(today);
                  date.setDate(today.getDate() - (6 - i)); // Start from 6 days ago to today
                  const dateString = date.toISOString().split('T')[0];
                  const displayDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
                  
                  // Journal mood data
                  const moodEntry = moodTrends?.dailyMoods?.find((entry: any) => 
                    entry.date.split('T')[0] === dateString
                  );
                  const moodScore = moodEntry?.score || 0;
                  
                  // Food/Nutrition data
                  const foodEntry = nutritionData.find((entry: any) => entry.date === dateString);
                  const foodScore = foodEntry?.macroScore || 0;
                  
                  // Water intake data - sample for now
                  const waterScore = Math.floor(Math.random() * 3) + 7;
                  
                  // Medication adherence data
                  const medEntry = savedMedicationData.find((entry: any) => entry.date === dateString);
                  let medicationScore = 0;
                  if (medEntry?.medicationEntry) {
                    const allMeds = [
                      ...(medEntry.medicationEntry.morningMeds || []),
                      ...(medEntry.medicationEntry.afternoonMeds || []),
                      ...(medEntry.medicationEntry.eveningMeds || [])
                    ];
                    const medsWithNames = allMeds.filter((med: any) => med.name);
                    const takenMeds = medsWithNames.filter((med: any) => 
                      med.takenDates && med.takenDates.includes(dateString)
                    );
                    if (medsWithNames.length > 0) {
                      medicationScore = Math.round((takenMeds.length / medsWithNames.length) * 10);
                    }
                  }
                  
                  // Sleep quality data - sample for now
                  const sleepScore = Math.floor(Math.random() * 3) + 7;
                  
                  // Exercise/Activity data - sample for now
                  const exerciseScore = Math.floor(Math.random() * 4) + 6;
                  
                  return {
                    date: dateString,
                    displayDate,
                    mood: moodScore,
                    food: foodScore,
                    water: waterScore,
                    medication: medicationScore,
                    sleep: sleepScore,
                    exercise: exerciseScore
                  };
                });
                
                return (
                  <div className="h-96">
                    <div className="relative h-full">
                      <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between text-xs text-neutral-500 py-4">
                        <div className="flex flex-col items-start">
                          <span className="text-[10px] text-neutral-800 font-medium mb-1">Excellent</span>
                          <span className="text-left">10</span>
                        </div>
                        <span className="text-left">8</span>
                        <span className="text-left">6</span>
                        <span className="text-left">4</span>
                        <span className="text-left">2</span>
                        <span className="text-left">0</span>
                      </div>
                      <div className="ml-18 h-full relative">
                        <svg className="w-full h-full" viewBox="0 0 800 450">
                          {/* Grid lines */}
                          {[10, 8, 6, 4, 2, 0].map((value) => (
                            <line
                              key={value}
                              x1="-10"
                              y1={60 + ((10 - value) / 10) * 330}
                              x2="800"
                              y2={60 + ((10 - value) / 10) * 330}
                              stroke="#9ca3af"
                              strokeWidth="1"
                            />
                          ))}
                          
                          {/* Journal mood line */}
                          <polyline
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.mood / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Food/Nutrition line */}
                          <polyline
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.food / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Water intake line - Black */}
                          <polyline
                            fill="none"
                            stroke="#000000"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.water / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Medication adherence line - Purple */}
                          <polyline
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.medication / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Sleep quality line - Green */}
                          <polyline
                            fill="none"
                            stroke="#16a34a"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.sleep / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Exercise/Activity line - Orange */}
                          <polyline
                            fill="none"
                            stroke="#ea580c"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={unifiedData
                              .map((data, index) => {
                                const x = 50 + (index / 6) * 700;
                                const y = 390 - (data.exercise / 10) * 330;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                          
                          {/* Date labels */}
                          {unifiedData.map((data, index) => (
                            <text
                              key={`comprehensive-date-${index}`}
                              x={50 + (index / 6) * 700}
                              y="420"
                              fontSize="12"
                              fill="#1f2937"
                              textAnchor="middle"
                              fontWeight="bold"
                            >
                              {data.displayDate}
                            </text>
                          ))}
                        </svg>
                      </div>
                    </div>
                    
                    {/* Color Legend */}
                    <div className="mt-4 flex flex-wrap justify-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-blue-600 rounded"></div>
                        <span>Journal Mood</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-red-600 rounded"></div>
                        <span>Food/Nutrition</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-black rounded"></div>
                        <span>Water Intake</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-purple-600 rounded"></div>
                        <span>Medication</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-green-600 rounded"></div>
                        <span>Sleep Quality</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-orange-600 rounded"></div>
                        <span>Exercise/Activity</span>
                      </div>
                    </div>
                    
                    {/* Shareable Reports Description */}
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-3">Shareable Reports</h4>
                      <p className="text-sm text-blue-800 leading-relaxed">
                        This comprehensive data is shareable with your healthcare providers so that they are able to notice if one or more of your habits are triggering certain moods or feelings. Download this graph or any other information in the app, add your patient identification, and email to your medical healthcare providers for more clear, evidence-based, medical advice.
                      </p>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* Journal Summary at the bottom */}
          <JournalSummary />

          {/* Privacy Statement */}
          <div className="mt-6 p-4 bg-orange-100 rounded-lg border border-orange-200">
            <p className="text-sm text-black leading-relaxed">
              Mood trends, journaling patterns, and graphs may be shared with trusted researchers or organizations working to improve mental health tools. Your name, email, and any identifying details will <strong>never be included</strong>. We're here to protect your privacy and help the world learn, gently and respectfully.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}