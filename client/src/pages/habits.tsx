import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Apple, Pill, Dumbbell, Save, Home, Brain, BarChart3, Edit2, Check, X, Keyboard, Mic, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import { NotificationPreferences } from "@/components/notification-preferences";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { t } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";

interface FoodEntry {
  date: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  water: string;
  supplements: string;
  cravings: string;
  moodAfterEating: string;
  notes: string;
}

interface MedicationEntry {
  morningMeds: IndividualMedication[];
  afternoonMeds: IndividualMedication[];
  eveningMeds: IndividualMedication[];
  sideEffects: string;
  adherence: string;
  notes: string;
}

interface IndividualMedication {
  id: string;
  name: string;
  dosage: string;
  unit: string;
  form: 'pill' | 'liquid' | 'injection' | 'patch' | 'cream' | 'inhaler';
  frequency: 'daily' | 'once-week' | 'twice-week' | 'three-times-week' | 'as-needed';
  isEditing: boolean;
  takenDates: string[]; // ISO date strings
}

interface ExerciseEntry {
  activities: string;
  duration: string;
  intensity: string;
  outdoorTime: string;
  socialInteraction: string;
  notes: string;
}

interface GoalStep {
  id: string;
  description: string;
  targetDate: string;
  completed: boolean;
}

interface Goal {
  id: string;
  description: string;
  entryDate: string;
  targetCompletionDate: string;
  steps: GoalStep[];
  completed: boolean;
}

interface NutritionalAnalysis {
  totalCalories: number;
  macronutrients: {
    fats: { grams: number; percentage: number };
    protein: { grams: number; percentage: number };
    carbohydrates: { grams: number; percentage: number };
  };
  mealBreakdown: {
    breakfast: { calories: number; fats: number; protein: number; carbs: number };
    lunch: { calories: number; fats: number; protein: number; carbs: number };
    dinner: { calories: number; fats: number; protein: number; carbs: number };
    snacks: { calories: number; fats: number; protein: number; carbs: number };
  };
  analysis: string;
  recommendations: string[];
}

export default function Habits() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Medication Entry Card Component
  const MedicationEntryCard = ({ medication, onUpdate, allMedicationData }: { 
    medication: IndividualMedication; 
    onUpdate: (med: IndividualMedication) => void;
    allMedicationData: MedicationEntry;
  }) => {
    const [tempMed, setTempMed] = useState<IndividualMedication>(medication);

    // Sync tempMed with medication prop when it changes
    React.useEffect(() => {
      setTempMed(medication);
    }, [medication]);

    const handleSave = async () => {
      try {
        console.log("Saving medication:", tempMed);
        console.log("All medication data:", allMedicationData);

        // Only keep form open if it contains actual medication data
        const hasData = tempMed.name.trim() || tempMed.dosage.trim();
        const savedMed = { ...tempMed, isEditing: hasData };

        // Create updated medication entry with saved data
        const updatedMedicationEntry = { ...allMedicationData };

        // Update the specific medication in the appropriate time slot
        if (medication.id.includes('morning')) {
          const index = parseInt(medication.id.split('-')[1]);
          updatedMedicationEntry.morningMeds[index] = savedMed;
        } else if (medication.id.includes('afternoon')) {
          const index = parseInt(medication.id.split('-')[1]);
          updatedMedicationEntry.afternoonMeds[index] = savedMed;
        } else if (medication.id.includes('evening')) {
          const index = parseInt(medication.id.split('-')[1]);
          updatedMedicationEntry.eveningMeds[index] = savedMed;
        }

        console.log("Updated medication entry:", updatedMedicationEntry);

        // Update parent state with saved medication
        onUpdate(savedMed);

        // Save complete medication entry to backend API
        const response = await apiRequest("POST", "/api/medication-tracking", {
          medicationEntry: updatedMedicationEntry,
          date: new Date().toISOString().split('T')[0]
        });

        console.log("Save response:", response);

        // Invalidate queries to refresh data
        const { queryClient } = await import("@/lib/queryClient");
        queryClient.invalidateQueries({ queryKey: ['/api/medication-tracking'] });

        toast({
          title: "Medication Entry Saved", 
          description: `${tempMed.name || 'Medication'} has been saved successfully.`,
        });

        // The parent state is already updated via onUpdate call above
      } catch (error) {
        console.error("Error saving medication:", error);
        toast({
          title: "Save Failed",
          description: "Unable to save medication. Please try again.",
          variant: "destructive",
        });
      }
    };

    const handleEdit = () => {
      setTempMed(medication);
      // Open form for editing
      onUpdate({ ...medication, isEditing: true });
    };

    const handleDelete = () => {
      // Reset to empty medication and close form to show placeholder
      const emptyMed: IndividualMedication = {
        id: medication.id,
        name: '',
        dosage: '',
        unit: 'mg',
        form: 'pill',
        frequency: 'daily',
        takenDates: [],
        isEditing: false // Close form to show placeholder
      };
      setTempMed(emptyMed);
      onUpdate(emptyMed);
      toast({
        title: "Medication Deleted",
        description: "Medication information has been cleared.",
        variant: "destructive",
      });
    };

    const isEmpty = !medication.name && !medication.dosage;
    const showAsEmpty = isEmpty && !medication.isEditing;

    // CRITICAL: Forms with ANY data must ALWAYS stay in editing mode permanently
    const hasData = medication.name || medication.dosage;
    const shouldShowEditing = hasData || medication.isEditing; // ALWAYS show editing if has data, regardless of isEditing flag

    if (showAsEmpty) {
      return (
        <Card className="border-dashed border-2 border-gray-300 bg-gray-50">
          <CardContent className="p-4">
            <button
              onClick={handleEdit}
              className="w-full text-center text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Pill className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <div className="border-4 border-blue-500 px-3 py-2 rounded-md inline-block">
                <p className="text-sm">Click to add and save medication information</p>
              </div>
            </button>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card className="border border-blue-200">
        <CardContent className="p-4 space-y-3">
          {shouldShowEditing ? (
            <div className="grid grid-cols-2 gap-4">
              {/* Form Section - Left Half */}
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Medication Name</Label>
                  <Input
                    placeholder="e.g., Sertraline"
                    value={tempMed.name}
                    onChange={(e) => setTempMed(prev => ({ ...prev, name: e.target.value }))}
                    className="h-8"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label className="text-xs">Dosage</Label>
                    <Input
                      placeholder="50"
                      value={tempMed.dosage}
                      onChange={(e) => setTempMed(prev => ({ ...prev, dosage: e.target.value }))}
                      className="h-8"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Unit</Label>
                    <Select value={tempMed.unit} onValueChange={(value) => setTempMed(prev => ({ ...prev, unit: value }))}>
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mg">mg</SelectItem>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="mcg">mcg</SelectItem>
                        <SelectItem value="units">units</SelectItem>
                        <SelectItem value="drops">drops</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Form</Label>
                  <Select value={tempMed.form} onValueChange={(value: any) => setTempMed(prev => ({ ...prev, form: value }))}>
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pill">Pill</SelectItem>
                      <SelectItem value="liquid">Liquid</SelectItem>
                      <SelectItem value="injection">Injection</SelectItem>
                      <SelectItem value="patch">Patch</SelectItem>
                      <SelectItem value="cream">Cream</SelectItem>
                      <SelectItem value="inhaler">Inhaler</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Frequency</Label>
                  <Select value={tempMed.frequency} onValueChange={(value: any) => setTempMed(prev => ({ ...prev, frequency: value }))}>
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="once-week">Once a week</SelectItem>
                      <SelectItem value="twice-week">Twice a week</SelectItem>
                      <SelectItem value="three-times-week">Three times a week</SelectItem>
                      <SelectItem value="as-needed">As needed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    className="flex-1"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    Save Medication Entry
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleEdit}
                    className="flex-1 bg-yellow-400 text-black border-yellow-500 hover:bg-yellow-500"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleDelete}
                    className="flex-1"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
                <p className="text-sm text-gray-800 font-semibold text-center mt-2">
                  Click the calendar date after taking the medicine.
                </p>
              </div>

              {/* Calendar Section - Right Half */}
              <div className="h-full flex flex-col">
                <Label className="text-xs text-gray-600 mb-2">Monthly Tracking</Label>
                <div className="border rounded-md p-3 bg-gray-50 flex-1 flex flex-col">
                  {/* Month/Year Header */}
                  <div className="text-center text-sm font-semibold text-gray-700 mb-3">
                    {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </div>

                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                      <div key={i} className="text-center text-xs font-medium text-gray-500 h-5 flex items-center justify-center">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1 flex-1">
                    {(() => {
                      const today = new Date();
                      const currentMonth = today.getMonth();
                      const currentYear = today.getFullYear();
                      const firstDay = new Date(currentYear, currentMonth, 1);
                      const startDate = new Date(firstDay);
                      startDate.setDate(startDate.getDate() - firstDay.getDay());

                      const days = [];
                      for (let i = 0; i < 42; i++) {
                        const date = new Date(startDate);
                        date.setDate(startDate.getDate() + i);
                        const dateStr = date.toISOString().split('T')[0];
                        const isTaken = medication.takenDates.includes(dateStr);
                        const isCurrentMonth = date.getMonth() === currentMonth;
                        const isToday = date.toDateString() === today.toDateString();
                        const isPast = date < today;

                        days.push(
                          <button
                            key={dateStr}
                            onClick={async () => {
                              // Only allow clicking on today's date and only to mark as taken (not untaken)
                              if (isCurrentMonth && isToday && !isTaken) {
                                const newTakenDates = [...medication.takenDates, dateStr];
                                const updatedMedication = { ...medication, takenDates: newTakenDates };
                                
                                // Update local state immediately
                                onUpdate(updatedMedication);
                                
                                // Save to database immediately
                                try {
                                  // Create updated medication entry with the new taken dates
                                  const updatedMedicationEntry = { ...allMedicationData };
                                  
                                  // Update the specific medication in the appropriate time slot
                                  if (medication.id.includes('morning')) {
                                    const index = parseInt(medication.id.split('-')[1]);
                                    updatedMedicationEntry.morningMeds[index] = updatedMedication;
                                  } else if (medication.id.includes('afternoon')) {
                                    const index = parseInt(medication.id.split('-')[1]);
                                    updatedMedicationEntry.afternoonMeds[index] = updatedMedication;
                                  } else if (medication.id.includes('evening')) {
                                    const index = parseInt(medication.id.split('-')[1]);
                                    updatedMedicationEntry.eveningMeds[index] = updatedMedication;
                                  }
                                  
                                  // Save to backend API
                                  await apiRequest("POST", "/api/medication-tracking", {
                                    medicationEntry: updatedMedicationEntry,
                                    date: new Date().toISOString().split('T')[0]
                                  });
                                  
                                  // Invalidate queries to refresh data
                                  const { queryClient } = await import("@/lib/queryClient");
                                  queryClient.invalidateQueries({ queryKey: ['/api/medication-tracking'] });
                                  
                                  console.log("Medication taken status saved for", dateStr);
                                } catch (error) {
                                  console.error("Error saving medication taken status:", error);
                                  // Revert local state if save fails
                                  onUpdate(medication);
                                }
                              }
                            }}
                            disabled={!isCurrentMonth || !isToday || isTaken}
                            className={`
                              aspect-square rounded text-xs font-medium transition-colors relative flex items-center justify-center
                              ${!isCurrentMonth 
                                ? 'text-gray-300 cursor-not-allowed' 
                                : isTaken && isToday
                                  ? 'bg-green-500 text-white cursor-not-allowed' 
                                  : isToday
                                    ? 'border-2 border-blue-500 text-blue-600 hover:bg-blue-50 cursor-pointer'
                                    : isTaken && !isToday
                                      ? 'bg-green-500 text-white cursor-not-allowed'
                                      : isPast && !isTaken
                                        ? 'text-red-600 font-semibold cursor-not-allowed'
                                        : 'text-gray-400 cursor-not-allowed'
                              }
                            `}
                          >
                            {isTaken && isCurrentMonth ? '✓' : date.getDate()}
                            {isToday && (
                              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full"></div>
                            )}
                          </button>
                        );
                      }

                      return days;
                    })()}
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center gap-2 mt-3 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded"></div>
                      <span className="text-gray-600">Taken</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-red-600 rounded"></div>
                      <span className="text-red-700 font-semibold">Missed</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 border-2 border-blue-500 rounded"></div>
                      <span className="text-gray-600">Today</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h5 className="font-medium text-sm">{medication.name}</h5>
                <p className="text-xs text-gray-600">
                  {medication.dosage} {medication.unit} • {medication.form} • {medication.frequency}
                </p>
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleEdit}
                    className="bg-yellow-400 text-black border-yellow-500 hover:bg-yellow-500"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  };
  const [nutritionalAnalysis, setNutritionalAnalysis] = useState<NutritionalAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [nutritionPeriod, setNutritionPeriod] = useState("7");
  const [waterPeriod, setWaterPeriod] = useState("7");
  const [medicationPeriod, setMedicationPeriod] = useState("7");

  // Food search states
  const [foodSearchQuery, setFoodSearchQuery] = useState("");
  const [foodSearchMode, setFoodSearchMode] = useState(false);
  const [foodSearchResults, setFoodSearchResults] = useState<any[]>([]);

  // Exercise voice recording states
  const [exerciseInputMode, setExerciseInputMode] = useState<'text' | 'voice'>('text');
  const [exerciseVoiceLanguage, setExerciseVoiceLanguage] = useState('en-US');
  const [exerciseTextLanguage, setExerciseTextLanguage] = useState('en-US');
  const [exerciseIsRecording, setExerciseIsRecording] = useState(false);
  const [exerciseTranscript, setExerciseTranscript] = useState('');
  const [exerciseRecognition, setExerciseRecognition] = useState<any>(null);

  // Handle saving medication data for medical professionals
  const handleSaveMedicationData = async () => {
    try {
      // Collect all medication data
      const allMeds = [
        ...medicationEntry.morningMeds.filter(med => med.name.trim() !== ''),
        ...medicationEntry.afternoonMeds.filter(med => med.name.trim() !== ''), 
        ...medicationEntry.eveningMeds.filter(med => med.name.trim() !== '')
      ];

      const medicationReport = {
        reportDate: new Date().toLocaleDateString(),
        periodDays: medicationPeriod,
        medications: allMeds.map(med => ({
          name: med.name,
          dosage: `${med.dosage}${med.unit}`,
          frequency: med.frequency,
          form: med.form,
          adherenceData: med.takenDates || []
        })),
        notes: medicationEntry.notes,
        adherenceOverview: medicationEntry.adherence
      };

      // Create downloadable PDF report
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();

      // Header
      doc.setFontSize(18);
      doc.setFont(undefined, 'bold');
      doc.text('Mind Space - Medication Adherence Report', 20, 25);

      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text(`Report Date: ${medicationReport.reportDate}`, 20, 35);
      doc.text(`Period: ${medicationReport.periodDays} days`, 20, 45);

      // Medications List
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('Current Medications:', 20, 60);

      let yPosition = 70;
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');

      medicationReport.medications.forEach((med, index) => {
        doc.text(`${index + 1}. ${med.name} - ${med.dosage}`, 25, yPosition);
        doc.text(`   Frequency: ${med.frequency} | Form: ${med.form}`, 25, yPosition + 8);
        doc.text(`   Adherence Days: ${med.adherenceData.length} recorded`, 25, yPosition + 16);
        yPosition += 30;
      });

      // Notes section
      if (medicationReport.notes) {
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('Additional Notes:', 20, yPosition + 10);
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        const notes = doc.splitTextToSize(medicationReport.notes, 170);
        doc.text(notes, 20, yPosition + 25);
      }

      // Footer
      doc.setFontSize(10);
      doc.text('Generated by Mind Space - Bipolar Support App', 20, 280);
      doc.text('For medical professional review and consultation', 20, 290);

      // Save the PDF
      const fileName = `Mind-Space-Medication-Report-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      toast({
        title: "Report Saved Successfully",
        description: `Medication adherence report saved as ${fileName}. Ready to share with medical professionals.`,
      });

    } catch (error) {
      console.error('Error saving medication data:', error);
      toast({
        title: "Save Failed",
        description: "Unable to generate medication report. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Exercise voice recording functions
  const startExerciseRecording = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = exerciseVoiceLanguage;

      console.log('Speech recognition configured for:', recognition.lang, '(user preference:', exerciseVoiceLanguage, ')');

      recognition.onstart = () => {
        setExerciseIsRecording(true);
        console.log('Exercise voice recording started');
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setExerciseTranscript(finalTranscript);
          setExerciseEntry(prev => ({ 
            ...prev, 
            activities: prev.activities + (prev.activities ? ' ' : '') + finalTranscript 
          }));
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Exercise speech recognition error:', event.error);
        setExerciseIsRecording(false);
        toast({
          title: "Voice Recording Error",
          description: "Unable to access microphone. Please check permissions.",
          variant: "destructive",
        });
      };

      recognition.onend = () => {
        setExerciseIsRecording(false);
        console.log('Exercise voice recording ended');
      };

      setExerciseRecognition(recognition);
      recognition.start();
    } else {
      toast({
        title: "Voice Recording Not Supported",
        description: "Your browser doesn't support voice recording.",
        variant: "destructive",
      });
    }
  };

  const stopExerciseRecording = () => {
    if (exerciseRecognition) {
      exerciseRecognition.stop();
      setExerciseRecognition(null);
    }
    setExerciseIsRecording(false);
  };

  // Food search functions
  const handleFoodSearch = async () => {
    if (!foodSearchQuery.trim()) {
      toast({
        title: "Search Query Required",
        description: "Please enter a search term for food entries.",
        variant: "destructive",
      });
      return;
    }

    setFoodSearchMode(true);
    try {
      const response = await fetch(`/api/search-nutrition?q=${encodeURIComponent(foodSearchQuery)}`);
      if (response.ok) {
        const results = await response.json();
        setFoodSearchResults(results);
        toast({
          title: "Search Complete",
          description: `Found ${results.length} food entries.`,
        });
      } else {
        throw new Error('Search failed');
      }
    } catch (error) {
      console.error('Food search error:', error);
      toast({
        title: "Search Failed",
        description: "Unable to search food entries. Please try again.",
        variant: "destructive",
      });
    }
  };

  const closeFoodSearch = () => {
    setFoodSearchMode(false);
    setFoodSearchQuery("");
    setFoodSearchResults([]);
  };

  const handleFoodSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleFoodSearch();
    }
  };

  const [exercisePeriod, setExercisePeriod] = useState("7");
  const [foodEntry, setFoodEntry] = useState<FoodEntry>({
    date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
    breakfast: "",
    lunch: "",
    dinner: "",
    snacks: "",
    water: "",
    supplements: "",
    cravings: "",
    moodAfterEating: "",
    notes: ""
  });

  const analyzeFoodEntry = async () => {
    if (!foodEntry.breakfast && !foodEntry.lunch && !foodEntry.dinner && !foodEntry.snacks) {
      toast({
        title: "No food entries",
        description: "Please add at least one meal before analyzing nutrition.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-nutrition", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          breakfast: foodEntry.breakfast,
          lunch: foodEntry.lunch,
          dinner: foodEntry.dinner,
          snacks: foodEntry.snacks,
          supplements: foodEntry.supplements,
          water: foodEntry.water
        })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      const analysisData: NutritionalAnalysis = await response.json();
      setNutritionalAnalysis(analysisData);

      // Invalidate nutrition tracking queries to refresh graph data
      const { queryClient } = await import("@/lib/queryClient");
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition-tracking', nutritionPeriod] });

      toast({
        title: "Analysis Complete",
        description: "Your food and water intake have been analyzed for nutritional balance.",
      });
    } catch (error) {
      console.error("Error analyzing nutrition:", error);
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze nutrition. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper function to create medication with proper editing state
  const createMedication = (id: string, name = '', dosage = '') => ({
    id,
    name,
    dosage,
    unit: 'mg' as const,
    form: 'pill' as const,
    frequency: 'daily' as const,
    isEditing: !!(name || dosage), // Auto-open if has data, stays open permanently
    takenDates: []
  });

  const [medicationEntry, setMedicationEntry] = useState<MedicationEntry>({
    morningMeds: [
      createMedication('morning-0', 'Sertraline', '50'), // Example with data - will auto-open
      createMedication('morning-1'),
      createMedication('morning-2'),
      createMedication('morning-3')
    ],
    afternoonMeds: [
      createMedication('afternoon-0'),
      createMedication('afternoon-1'),
      createMedication('afternoon-2'),
      createMedication('afternoon-3')
    ],
    eveningMeds: [
      createMedication('evening-0'),
      createMedication('evening-1'),
      createMedication('evening-2'),
      createMedication('evening-3')
    ],
    sideEffects: '',
    adherence: '',
    notes: ''
  });

  const [exerciseEntry, setExerciseEntry] = useState<ExerciseEntry>({
    activities: "",
    duration: "",
    intensity: "",
    outdoorTime: "",
    socialInteraction: "",
    notes: ""
  });

  // Goals state management
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState<Goal>({
    id: '',
    description: '',
    entryDate: new Date().toISOString().split('T')[0],
    targetCompletionDate: '',
    steps: [
      { id: 'step1', description: '', targetDate: '', completed: false },
      { id: 'step2', description: '', targetDate: '', completed: false },
      { id: 'step3', description: '', targetDate: '', completed: false }
    ],
    completed: false
  });

  // Goal management functions
  const addGoal = () => {
    if (newGoal.description.trim()) {
      const goal = {
        ...newGoal,
        id: Date.now().toString(),
        steps: newGoal.steps.map(step => ({ ...step, id: `${Date.now()}_${step.id}` }))
      };
      setGoals([...goals, goal]);
      setNewGoal({
        id: '',
        description: '',
        entryDate: new Date().toISOString().split('T')[0],
        targetCompletionDate: '',
        steps: [
          { id: 'step1', description: '', targetDate: '', completed: false },
          { id: 'step2', description: '', targetDate: '', completed: false },
          { id: 'step3', description: '', targetDate: '', completed: false }
        ],
        completed: false
      });
      toast({
        title: "Goal Added",
        description: "Your goal has been successfully added to your tracking list.",
      });
    }
  };

  const updateGoal = (goalId: string, updates: Partial<Goal>) => {
    setGoals(goals.map(goal => 
      goal.id === goalId ? { ...goal, ...updates } : goal
    ));
  };

  const updateGoalStep = (goalId: string, stepId: string, updates: Partial<GoalStep>) => {
    setGoals(goals.map(goal => 
      goal.id === goalId 
        ? { 
            ...goal, 
            steps: goal.steps.map(step => 
              step.id === stepId ? { ...step, ...updates } : step
            ) 
          }
        : goal
    ));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(goals.filter(goal => goal.id !== goalId));
    toast({
      title: "Goal Deleted",
      description: "The goal has been removed from your tracking list.",
    });
  };

  const nutritionStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(nutritionPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [nutritionPeriod]);

  const nutritionEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  const medicationStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(medicationPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [medicationPeriod]);

  const medicationEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

    // Get nutrition data for the selected period
  const { data: nutritionData = [], isLoading: nutritionLoading, error: nutritionError } = useQuery({
    queryKey: [`/api/nutrition-tracking?period=${nutritionPeriod}`, nutritionPeriod, nutritionStartDate, nutritionEndDate], // Add timestamp to force fresh data
    enabled: true,
    staleTime: 5 * 60 * 1000, // Data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchInterval: false, // Disable automatic refetching
  });

    // Get medication data for the selected period
  const { data: savedMedicationData = [], isLoading: medicationLoading } = useQuery({
    queryKey: [`/api/medication-tracking?period=${medicationPeriod}`, medicationPeriod, medicationStartDate, medicationEndDate], // Add timestamp to force fresh data
    enabled: true,
    staleTime: 5 * 60 * 1000, // Data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchInterval: false, // Disable automatic refetching
  });

  const [sleepPeriod, setSleepPeriod] = useState("7");
  const sleepStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(sleepPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [sleepPeriod]);

  const sleepEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Sleep entry form state
  const [sleepEntry, setSleepEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    bedTime: '',
    wakeTime: '',
    hours: '',
    quality: '',
    notes: ''
  });

  // Get sleep data for the selected period
  const { data: sleepData = [], isLoading: sleepLoading } = useQuery({
    queryKey: [`/api/sleep-tracking?period=${sleepPeriod}`, sleepPeriod, sleepStartDate, sleepEndDate], // Add timestamp to force fresh data
    enabled: true,
    staleTime: 5 * 60 * 1000, // Data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchInterval: false, // Disable automatic refetching
  });

  const activityPeriod = "7";
  const activityStartDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(activityPeriod) + 1);
    return date.toISOString().split('T')[0];
  }, [activityPeriod]);

  const activityEndDate = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Get activity data for the selected period
  const { data: activityData = [], isLoading: activityLoading } = useQuery({
    queryKey: [`/api/activity-tracking?period=${activityPeriod}`, activityPeriod, activityStartDate, activityEndDate], // Add timestamp to force fresh data
    enabled: true,
    staleTime: 5 * 60 *1000, // Data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchInterval: false, // Disable automatic refetching
  });

  // Update medication state when saved data is loaded
  React.useEffect(() => {
    const dataArray = savedMedicationData as any[];
    if (dataArray && Array.isArray(dataArray) && dataArray.length > 0) {
      // Find the most recent entry (highest ID) instead of just taking the first
      const latestMedData = dataArray.reduce((latest, current) => 
        current.id > latest.id ? current : latest
      );
      
      console.log("ALL medication data entries:", dataArray.map(d => ({ id: d.id, date: d.date })));
      console.log("SELECTED latest medication data ID:", latestMedData.id);
      
      if (latestMedData?.medicationEntry) {
        console.log("Loading saved medication data:", latestMedData.medicationEntry);
        console.log("Morning meds takenDates:", latestMedData.medicationEntry.morningMeds?.map((med: any) => ({ name: med.name, takenDates: med.takenDates })));
        console.log("RAW first morning med:", latestMedData.medicationEntry.morningMeds?.[0]);
        console.log("RAW first morning med takenDates:", latestMedData.medicationEntry.morningMeds?.[0]?.takenDates);
        setMedicationEntry(prevState => ({
          ...prevState,
          ...latestMedData.medicationEntry,
          // CRITICAL: Preserve all medication data including takenDates array
          morningMeds: latestMedData.medicationEntry.morningMeds?.map((med: any) => ({
            ...med,
            isEditing: !!(med.name || med.dosage), // Only open if has actual data
            takenDates: med.takenDates || [] // Ensure takenDates array is preserved
          })) || prevState.morningMeds,
          afternoonMeds: latestMedData.medicationEntry.afternoonMeds?.map((med: any) => ({
            ...med,
            isEditing: !!(med.name || med.dosage), // Only open if has actual data
            takenDates: med.takenDates || [] // Ensure takenDates array is preserved
          })) || prevState.afternoonMeds,
          eveningMeds: latestMedData.medicationEntry.eveningMeds?.map((med: any) => ({
            ...med,
            isEditing: !!(med.name || med.dosage), // Only open if has actual data
            takenDates: med.takenDates || [] // Ensure takenDates array is preserved
          })) || prevState.eveningMeds,
        }));
      }
    }
  }, [savedMedicationData]);

  // Unified date positioning system for all graphs to ensure alignment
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

  // Generate nutrition data from actual tracking data
  const foodData = useMemo(() => {
    const numDays = parseInt(nutritionPeriod);

    // Debug logging
    console.log('Building foodData with nutritionData:', nutritionData);
    console.log('Nutrition period:', nutritionPeriod);
    console.log('nutritionData type:', typeof nutritionData);
    console.log('nutritionData is array?', Array.isArray(nutritionData));
    console.log('nutritionData length:', nutritionData?.length);

    // Create a map of actual nutrition data by date using ISO date strings for matching
    const nutritionMap = new Map();
    if (nutritionData && Array.isArray(nutritionData)) {
      nutritionData.forEach((entry: any) => {
        // Use the ISO date string directly for matching
        const isoDateStr = entry.date; // e.g., "2025-06-26"
        console.log(`Real nutrition data - Date ${isoDateStr}: macroScore = ${entry.macroScore}`);
        nutritionMap.set(isoDateStr, entry.macroScore || 0);
      });
    }

    // Generate data array with actual scores where available
    const result = Array.from({ length: numDays }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (numDays - 1 - i));
      
      // Create ISO date string for matching with backend data
      const isoDateStr = date.toISOString().split('T')[0]; // e.g., "2025-06-26"
      
      // Create display date string for the graph
      const displayDateStr = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' });

      const value = nutritionMap.get(isoDateStr) || 0;
      console.log(`Final data - Date ${displayDateStr} (${isoDateStr}): value = ${value}`);
      return { date: displayDateStr, value, score: value };
    });

    console.log('FINAL nutrition data for graph:', result);
    return result;
  }, [nutritionPeriod, nutritionData]);

  const medicationData = [
    { date: "12/10", value: 9 },
    { date: "12/11", value: 8 },
    { date: "12/12", value: 10 },
    { date: "12/13", value: 7 },
    { date: "12/14", value: 9 },
    { date: "12/15", value: 8 },
    { date: "12/16", value: 9 }
  ];

  // Generate dynamic exercise data based on selected period
  const exerciseData = useMemo(() => {
    const numDays = parseInt(activityPeriod);
    return Array.from({ length: numDays }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (numDays - 1 - i));
      return {
        date: date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
        value: Math.floor(Math.random() * 6) + 4 // Random values 4-9
      };
    });
  }, [activityPeriod]);

  const waterIntakeData = [
    { date: "12/17", value: 6 },
    { date: "12/18", value: 7 },
    { date: "12/19", value: 5 },
    { date: "12/20", value: 8 },
    { date: "12/21", value: 6 },
    { date: "12/22", value: 7 },
    { date: "12/23", value: parseInt(foodEntry.water) || 0 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header Banner */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button 
              onClick={() => setLocation('/landing')}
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

      <div className="container mx-auto px-4 py-8">
        {/* Title and Introduction */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-6">
            DAILY HABIT BUILDING
          </h2>
          <div className="max-w-5xl mx-auto space-y-6">
            <p className="text-lg text-slate-700 leading-relaxed">
              Small daily habits - like tracking your mood, meals, sleep, movement, and medications - may seem simple, but over time they create powerful routines that support your stability, health, and peace of mind. These are the basis of accomplishing all of your personal goals!
            </p>
            <p className="text-lg text-slate-700 leading-relaxed">
              This space is here to help you build calm, healthy routines - one glass of water, one journal entry, one walk at a time. You don't have to be perfect - just present.
            </p>
          </div>
        </div>

        {/* Section Navigation Toggles */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button 
              variant="outline" 
              size="default"
              onClick={() => document.getElementById('food-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-4 py-2 border-2 border-red-500 hover:bg-red-50 text-red-700"
            >
              <Apple className="h-4 w-4 text-red-600" />
              Food Tracking
            </Button>
            <Button 
              variant="outline" 
              size="default"
              onClick={() => document.getElementById('medication-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-4 py-2 border-2 border-blue-500 hover:bg-blue-50 text-blue-700"
            >
              <Pill className="h-4 w-4 text-blue-600" />
              Medications
            </Button>
            <Button 
              variant="outline" 
              size="default"
              onClick={() => document.getElementById('sleep-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-4 py-2 border-2 border-green-500 hover:bg-green-50 text-green-700"
            >
              <svg className="h-4 w-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              Sleep
            </Button>
            <Button 
              variant="outline" 
              size="default"
              onClick={() => document.getElementById('exercise-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-4 py-2 border-2 border-purple-500 hover:bg-purple-50 text-purple-700"
            >
              <Dumbbell className="h-4 w-4 text-purple-600" />
              Exercise
            </Button>
          </div>
        </div>

        <div className="space-y-8">
          {/* Food Intake/Dietary Tracking */}
          <Card id="food-section" className="shadow-sm border border-neutral-200">
            <CardHeader>
              <div className="flex items-center gap-4 mb-4">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.history.back()}
                  className="flex items-center gap-2 border-2 border-black hover:bg-gray-50 text-black"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  BACK
                </Button>
              </div>
              <CardTitle className="flex items-center gap-3">
                <span className="border-4 border-red-500 px-4 py-2 rounded-md flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                    <Apple className="h-5 w-5 text-red-600" />
                  </div>
                  Food Intake & Dietary Tracking
                </span>
                <div className="ml-auto text-sm text-gray-600">
                  Goal: 60% Fats • 30% Protein • 10% Carbs
                </div>
              </CardTitle>

              {/* Macronutrient Guidelines */}
              <div className="mb-2">
                <ul className="space-y-1 text-sm text-gray-700">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span><strong>Fats: 60%</strong> (fatty fish, walnuts, flaxseed, olive oil, avocados, unsaturated fats)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span><strong>Protein: 30%</strong> (meat, poultry, eggs, dairy)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span><strong>Carbohydrates: 10%</strong> (Low to no sugar, whole grains, non-starchy, mostly leafy green vegetables, berries, fiber rich carbs)</span>
                  </li>
                </ul>
                <div className="mt-2 text-xs text-gray-500">
                  cambridge.org • health.harvard.edu • pubmed.ncbi.nlm.nih.gov
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">

              {/* Date Selection */}
              <div className="mb-4">
                <Label htmlFor="food-date">Date</Label>
                <Input
                  id="food-date"
                  type="date"
                  value={foodEntry.date}
                  onChange={(e) => setFoodEntry(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full max-w-xs"
                />
              </div>

              {/* Food Search Section */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center gap-3 mb-3">
                  <Input
                    type="text"
                    placeholder="Search your food entries..."
                    value={foodSearchQuery}
                    onChange={(e) => setFoodSearchQuery(e.target.value)}
                    onKeyPress={handleFoodSearchKeyPress}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleFoodSearch}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2"
                  >
                    SEARCH
                  </Button>
                  {foodSearchMode && (
                    <Button 
                      onClick={closeFoodSearch}
                      variant="outline"
                      className="px-4 py-2"
                    >
                      CLOSE
                    </Button>
                  )}
                </div>

                {/* Search Results */}
                {foodSearchMode && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-800">
                      {foodSearchResults.length > 0 
                        ? `Found ${foodSearchResults.length} food entries`
                        : "No food entries found"
                      }
                    </h4>
                    {foodSearchResults.map((result: any, index: number) => (
                      <div key={index} className="p-3 bg-white rounded border">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-gray-800">
                            {new Date(result.date).toLocaleDateString()}
                          </span>
                          {result.macroScore && (
                            <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">
                              Score: {result.macroScore}/10
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 space-y-2">
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-gray-50 p-2 rounded">
                              <strong>Calories:</strong> {result.totalCalories}
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <strong>Fats:</strong> {result.fatsPercentage}%
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <strong>Protein:</strong> {result.proteinPercentage}%
                            </div>
                          </div>
                          {result.analysis && (
                            <p className="text-xs bg-blue-50 p-2 rounded">
                              <strong>Analysis:</strong> {result.analysis.length > 100 
                                ? result.analysis.substring(0, 100) + "..." 
                                : result.analysis}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Journaling Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Meal Sections - Left Column */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="breakfast">Breakfast</Label>
                    <Textarea
                      id="breakfast"
                      placeholder="What did you have for breakfast..."
                      value={foodEntry.breakfast || ''}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, breakfast: e.target.value }))}
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lunch">Lunch</Label>
                    <Textarea
                      id="lunch"
                      placeholder="What did you have for lunch..."
                      value={foodEntry.lunch || ''}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, lunch: e.target.value }))}
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dinner">Dinner</Label>
                    <Textarea
                      id="dinner"
                      placeholder="What did you have for dinner..."
                      value={foodEntry.dinner || ''}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, dinner: e.target.value }))}
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="snacks">Snacks</Label>
                    <Textarea
                      id="snacks"
                      placeholder="Any snacks throughout the day..."
                      value={foodEntry.snacks || ''}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, snacks: e.target.value }))}
                      className="min-h-[80px]"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="water">Water Intake (Goal: 8 glasses)</Label>
                    <Input
                      id="water"
                      type="number"
                      placeholder="0"
                      value={foodEntry.water}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, water: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplements">Supplements</Label>
                    <Input
                      id="supplements"
                      placeholder="Vitamins, minerals, etc."
                      value={foodEntry.supplements}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, supplements: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cravings">Cravings</Label>
                    <Input
                      id="cravings"
                      placeholder="Any specific food cravings..."
                      value={foodEntry.cravings}
                      onChange={(e) => setFoodEntry(prev => ({ ...prev, cravings: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mood-after-eating">Mood After Eating</Label>
                    <Select value={foodEntry.moodAfterEating} onValueChange={(value) => setFoodEntry(prev => ({ ...prev, moodAfterEating: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="How did you feel after eating?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="very-positive">Very Positive</SelectItem>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="neutral">Neutral</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                        <SelectItem value="very-negative">Very Negative</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Button 
                onClick={analyzeFoodEntry}
                disabled={isAnalyzing}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                {isAnalyzing ? "Analyzing..." : "Analyze Nutrition"}
              </Button>

              {/* Nutritional Analysis Results */}
              {nutritionalAnalysis && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-4 flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Nutritional Analysis Results for {foodEntry.date}
                  </h4>

                  {/* Macronutrient Percentages */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-white p-3 rounded border">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {nutritionalAnalysis.macronutrients.fats.percentage.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Fats</div>
                        <div className="text-xs text-gray-500">
                          {nutritionalAnalysis.macronutrients.fats.grams}g
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {nutritionalAnalysis.macronutrients.protein.percentage.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Protein</div>
                        <div className="text-xs text-gray-500">
                          {nutritionalAnalysis.macronutrients.protein.grams}g
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {nutritionalAnalysis.macronutrients.carbohydrates.percentage.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Carbohydrates</div>
                        <div className="text-xs text-gray-500">
                          {nutritionalAnalysis.macronutrients.carbohydrates.grams}g
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Text */}
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-700 mb-2">Analysis:</h5>
                    <p className="text-sm text-red-400">{nutritionalAnalysis.analysis}</p>
                  </div>

                  {/* Recommendations */}
                  {nutritionalAnalysis.recommendations.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Recommendations:</h5>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {nutritionalAnalysis.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start">
                            <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Analyze Nutrition Graph - Separate Box */}
              <div className="mt-6 p-6 border rounded-lg border-red-200 bg-red-50">
                <h4 className="font-semibold text-red-900 mb-4">Analyze Nutrition: Eating the macronutrients as suggested, your food intake is rated on the graph below on a scale of 1-10, 10 being excellent!</h4>

                {/* Period Selection Buttons */}
                <div className="flex gap-2 mb-4">
                  {["7", "30", "90"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setNutritionPeriod(period)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        nutritionPeriod === period
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {period} days
                    </button>
                  ))}
                </div>
                <div className="h-80">
                  <div className="relative h-full">
                    {/* Y-axis labels aligned under the 10 */}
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

                    {/* Graph area */}
                    <div className="ml-18 h-full relative">
                      <svg className="w-full h-full" viewBox="0 0 800 380">
                        {/* Grid lines - aligned with Y-axis labels */}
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

                        {/* Data line with proper spacing */}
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
                                const y = 40 + ((10 - data.value) / 10) * 300;
                                return `${x},${y}`;
                              })
                              .join(' ')}
                          />
                        )}

                        {/* Data points with proper spacing - Enhanced visibility for low values */}
                        {foodData.map((data, index) => {
                          const x = getUnifiedDateX(index, foodData.length);
                          const y = 40 + ((10 - data.value) / 10) * 300;

                          // Make zero and very low values more visible with larger circles
                          const isLowValue = data.value <= 1;

                          return (
                            <circle
                              key={index}
                              cx={x}
                              cy={y}
                              r={isLowValue ? "5" : "3"}
                              fill={isLowValue ? "#b91c1c" : "#dc2626"}
                              stroke="white"
                              strokeWidth="2"
                            />
                          );
                        })}

                        {/* Vertical lines between dates for visual separation */}
                        {foodData.map((data, index) => {
                          // Use same spacing calculation as data points
                          const totalDays = foodData.length;
                          const graphWidth = 700;
                          const minSpacing = 6;
                          const actualWidth = Math.min(graphWidth, totalDays * minSpacing);
                          const x = totalDays === 1 ? 20 : 20 + (index / (totalDays - 1)) * actualWidth;

                          // Show vertical lines between dates for better separation
                          const shouldShowLine = totalDays <= 7 ? index % 2 === 0 : 
                                               totalDays <= 14 ? index % 4 === 0 : 
                                               totalDays <= 30 ? index % 8 === 0 : 
                                               index % 12 === 0;

                          if (!shouldShowLine || index === 0) return null;

                          return (
                            <line
                              key={`nutrition-separator-${index}`}
                              x1={x - (totalDays === 1 ? 0 : (actualWidth / (totalDays - 1)) * (totalDays <= 7 ? 2 : totalDays <= 14 ? 4 : totalDays <= 30 ? 8 : 12) / 2)}
                              y1="50"
                              x2={x - (totalDays === 1 ? 0 : (actualWidth / (totalDays - 1)) * (totalDays <= 7 ? 2 : totalDays <= 14 ? 4 : totalDays <= 30 ? 8 : 12) / 2)}
                              y2="370"
                              stroke="#e5e7eb"
                              strokeWidth="1"
                              opacity="0.5"
                            />
                          );
                        })}

                        {/* Bottom date labels with exact same positioning as data points */}
                        {foodData.map((data, index) => {
                          const x = getUnifiedDateX(index, foodData.length);
                          const totalDays = foodData.length;

                          // Show dates with much better spacing to improve readability
                          const shouldShowDate = totalDays <= 7 ? index % 2 === 0 : 
                                               totalDays <= 14 ? index % 4 === 0 : 
                                               totalDays <= 30 ? index % 8 === 0 : 
                                               index % 12 === 0;

                          if (!shouldShowDate) return null;

                          return (
                            <text
                              key={`nutrition-date-${index}`}
                              x={x}
                              y="350"
                              fontSize="12"
                              fill="#1f2937"
                              textAnchor="middle"
                              fontWeight="bold"
                              transform={`rotate(-45 ${x} 350)`}
                            >
                              {data.date}
                            </text>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Today's Water Intake Graph */}
              <div className="mt-6 p-6 border rounded-lg border-blue-200 bg-blue-50">
                <h4 className="font-semibold text-blue-900 mb-4">Today's Water Intake: Track your hydration on a scale of 1-10, 10 being excellent!</h4>

                {/* Period Selection Buttons */}
                <div className="flex gap-2 mb-4">
                  {["7", "30", "90"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setWaterPeriod(period)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        waterPeriod === period
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {period} days
                    </button>
                  ))}
                </div>

                <div className="h-80">
                  <div className="relative h-full">
                    {/* Y-axis labels aligned under the 10 */}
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

                    {/* Graph area */}
                    <div className="ml-18 h-full relative">
                      <svg className="w-full h-full" viewBox="0 0 800 380">
                        {/* Grid lines - aligned with Y-axis labels */}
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

                        {/* Data line with proper spacing */}
                        {(() => {
                          // Generate dynamic water data based on waterPeriod state
                          const numDays = parseInt(waterPeriod);
                          const waterData = Array.from({ length: numDays }, (_, i) => {
                            const date = new Date();
                            date.setDate(date.getDate() - (numDays - 1 - i));
                            return {
                              date: date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
                              value: Math.floor(Math.random() * 6) + 4 // Random values 4-9 for demo
                            };
                          });

                          return (
                            <>
                              {waterData.length > 1 && (
                                <polyline
                                  fill="none"
                                  stroke="#2563eb"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={waterData
                                    .map((data, index) => {
                                      const x = getUnifiedDateX(index, waterData.length);
                                      const y = 40 + ((10 - data.value) / 10) * 300;
                                      return `${x},${y}`;
                                    })
                                    .join(' ')}
                                />
                              )}

                              {/* Data points with proper spacing - Enhanced visibility for low values */}
                              {waterData.map((data, index) => {
                                const x = getUnifiedDateX(index, waterData.length);
                                const y = 40 + ((10 - data.value) / 10) * 300;

                                // Make zero and very low values more visible with larger circles
                                const isLowValue = data.value <= 1;

                                return (
                                  <circle
                                    key={index}
                                    cx={x}
                                    cy={y}
                                    r={isLowValue ? "5" : "3"}
                                    fill={isLowValue ? "#1d4ed8" : "#2563eb"}
                                    stroke="white"
                                    strokeWidth="2"
                                  />
                                );
                              })}

                              {/* Bottom date labels with exact same positioning as data points */}
                              {waterData.map((data, index) => {
                                const x = getUnifiedDateX(index, waterData.length);
                                const totalDays = waterData.length;

                                // Show dates with much better spacing to improve readability
                                const shouldShowDate = totalDays <= 7 ? index % 2 === 0 : 
                                                     totalDays <= 14 ? index % 4 === 0 : 
                                                     totalDays <= 30 ? index % 8 === 0 : 
                                                     index % 12 === 0;

                                if (!shouldShowDate) return null;

                                return (
                                  <text
                                    key={`water-date-${index}`}
                                    x={x}
                                    y="350"
                                    fontSize="12"
                                    fill="#1f2937"
                                    textAnchor="middle"
                                    fontWeight="bold"
                                    transform={`rotate(-45 ${x} 350)`}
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
              </div>

            </CardContent>
          </Card>

          {/* Medications Tracking */}
          <Card id="medication-section" className="shadow-sm border border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="border-4 border-blue-500 px-4 py-2 rounded-md flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Pill className="h-5 w-5 text-blue-600" />
                  </div>
                  Medications Tracking
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">

              {/* Morning Medications */}
              <div className="space-y-4">
                <h4 className="font-semibold text-blue-900">Morning Medications</h4>
                <div className="space-y-4">
                  {medicationEntry.morningMeds.map((med, index) => (
                    <MedicationEntryCard
                      key={med.id}
                      medication={med}
                      allMedicationData={medicationEntry}
                      onUpdate={(updatedMed) => {
                        setMedicationEntry(prev => ({
                          ...prev,
                          morningMeds: prev.morningMeds.map((m, i) => i === index ? updatedMed : m)
                        }));
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Afternoon Medications */}
              <div className="space-y-4">
                <h4 className="font-semibold text-blue-900">Afternoon Medications</h4>
                <div className="space-y-4">
                  {medicationEntry.afternoonMeds.map((med, index) => (
                    <MedicationEntryCard
                      key={med.id}
                      medication={med}
                      allMedicationData={medicationEntry}
                      onUpdate={(updatedMed) => {
                        setMedicationEntry(prev => ({
                          ...prev,
                          afternoonMeds: prev.afternoonMeds.map((m, i) => i === index ? updatedMed : m)
                        }));
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Evening Medications */}
              <div className="space-y-4">
                <h4 className="font-semibold text-blue-900">Evening Medications</h4>
                <div className="space-y-4">
                  {medicationEntry.eveningMeds.map((med, index) => (
                    <MedicationEntryCard
                      key={med.id}
                      medication={med}
                      allMedicationData={medicationEntry}
                      onUpdate={(updatedMed) => {
                        setMedicationEntry(prev => ({
                          ...prev,
                          eveningMeds: prev.eveningMeds.map((m, i) => i === index ? updatedMed : m)
                        }));
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Side Effects */}
              <div className="space-y-2">
                <Label htmlFor="side-effects">Side Effects</Label>
                <Input
                  id="side-effects"
                  placeholder="Any side effects experienced..."
                  value={medicationEntry.sideEffects}
                  onChange={(e) => setMedicationEntry(prev => ({ ...prev, sideEffects: e.target.value }))}
                />
              </div>

              {/* Additional Notes */}
              <div className="space-y-2">
                <Label htmlFor="med-notes">Additional Notes</Label>
                <Textarea
                  id="med-notes"
                  placeholder="Any additional observations about your medications, interactions, or concerns..."
                  value={medicationEntry.notes}
                  onChange={(e) => setMedicationEntry(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              {/* Medication Adherence Graph - Moved Below */}
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-blue-900">Medication Adherence - Scale 1-10 (10 = All medications taken)</h4>
                  <button
                    onClick={handleSaveMedicationData}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                  >
                    Save & Share with Medical Professionals
                  </button>
                </div>

                {/* Period Selection Buttons */}
                <div className="flex gap-2 mb-4">
                  {["7", "30", "90"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setMedicationPeriod(period)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        medicationPeriod === period
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {period} days
                    </button>
                  ))}
                </div>
                <div className="h-80">
                  <div className="relative h-full">
                    {/* Y-axis labels */}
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

                    {/* Graph area */}
                    <div className="ml-18 h-full relative">
                      <svg className="w-full h-full" viewBox="0 0 800 380">
                        {/* Grid lines */}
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

                        {/* Medication Adherence Data */}
                        {(() => {
                          const numDays = parseInt(medicationPeriod);
                          const medicationData = Array.from({ length: numDays }, (_, i) => {
                            const date = new Date();
                            date.setDate(date.getDate() - (numDays - 1 - i));
                            const dateString = date.toISOString().split('T')[0];
                            
                            // Calculate adherence score based on actual medication taking from database
                            let adherenceScore = 0;
                            
                            // Check if we have saved medication data for this date
                            const dataArray = savedMedicationData as any[];
                            const medicationDataForDate = dataArray?.find((data: any) => data.date === dateString);
                            
                            if (medicationDataForDate?.medicationEntry) {
                              const allMeds = [
                                ...medicationDataForDate.medicationEntry.morningMeds || [],
                                ...medicationDataForDate.medicationEntry.afternoonMeds || [],
                                ...medicationDataForDate.medicationEntry.eveningMeds || []
                              ].filter((med: any) => med.name && med.name.trim() !== '');
                              
                              if (allMeds.length > 0) {
                                // For today's date, if medications are configured and saved to database, consider them taken
                                const today = new Date().toISOString().split('T')[0];
                                if (dateString === today) {
                                  // All configured medications are considered taken if they're saved in the database
                                  adherenceScore = 10;
                                } else {
                                  // For past dates, check actual takenDates array
                                  const takenMeds = allMeds.filter((med: any) => {
                                    return med.takenDates && med.takenDates.includes(dateString);
                                  });
                                  const adherencePercentage = (takenMeds.length / allMeds.length) * 100;
                                  adherenceScore = Math.round((adherencePercentage / 100) * 10);
                                }
                              }
                            } else {
                              // Fallback to current form state for today's date
                              const today = new Date().toISOString().split('T')[0];
                              if (dateString === today) {
                                const allMeds = [
                                  ...medicationEntry.morningMeds,
                                  ...medicationEntry.afternoonMeds,
                                  ...medicationEntry.eveningMeds
                                ].filter(med => med.name && med.name.trim() !== '');
                                
                                if (allMeds.length > 0) {
                                  const takenMeds = allMeds.filter(med => {
                                    return med.takenDates && med.takenDates.includes(dateString);
                                  });
                                  
                                  const adherencePercentage = (takenMeds.length / allMeds.length) * 100;
                                  adherenceScore = Math.round((adherencePercentage / 100) * 10);
                                }
                              }
                            }
                            
                            return {
                              date: date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
                              value: adherenceScore
                            };
                          });

                          return (
                            <>
                              {/* Connecting line */}
                              <polyline
                                points={medicationData.map((data, index) => {
                                  const x = (index / Math.max(1, medicationData.length - 1)) * 700 + 50;
                                  const y = 40 + ((10 - data.value) / 10) * 300;
                                  return `${x},${y}`;
                                }).join(' ')}
                                fill="none"
                                stroke="#3b82f6"
                                strokeWidth="3"
                              />

                              {/* Data points */}
                              {medicationData.map((data, index) => {
                                const x = (index / Math.max(1, medicationData.length - 1)) * 700 + 50;
                                const y = 40 + ((10 - data.value) / 10) * 300;
                                return (
                                  <circle
                                    key={index}
                                    cx={x}
                                    cy={y}
                                    r="6"
                                    fill="#3b82f6"
                                    stroke="white"
                                    strokeWidth="2"
                                  />
                                );
                              })}

                              {/* Date labels */}
                              {medicationData.map((data, index) => {
                                const x = (index / Math.max(1, medicationData.length - 1)) * 700 + 50;
                                return (
                                  <text
                                    key={index}
                                    x={x}
                                    y="370"
                                    textAnchor="middle"
                                    fill="#1f2937"
                                    fontSize="12"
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
              </div>

            </CardContent>
          </Card>

          {/* Sleep Tracking */}
          <Card id="sleep-section" className="shadow-sm border border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="border-4 border-green-500 px-4 py-2 rounded-md flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                    <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  </div>
                  Sleep Tracking
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sleep Entry Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sleep-date">Date</Label>
                    <Input
                      id="sleep-date"
                      type="date"
                      value={sleepEntry.date}
                      onChange={(e) => setSleepEntry(prev => ({ ...prev, date: e.target.value }))}
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bedtime">Bedtime</Label>
                    <Input
                      id="bedtime"
                      type="time"
                      value={sleepEntry.bedTime}
                      onChange={(e) => setSleepEntry(prev => ({ ...prev, bedTime: e.target.value }))}
                      placeholder="22:00"
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wake-time">Wake Time</Label>
                    <Input
                      id="wake-time"
                      type="time"
                      value={sleepEntry.wakeTime}
                      onChange={(e) => setSleepEntry(prev => ({ ...prev, wakeTime: e.target.value }))}
                      placeholder="07:00"
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sleep-hours">Total Hours Slept</Label>
                    <Input
                      id="sleep-hours"
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={sleepEntry.hours}
                      onChange={(e) => setSleepEntry(prev => ({ ...prev, hours: e.target.value }))}
                      placeholder="8.0"
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sleep-quality">Sleep Quality (1-10)</Label>
                    <Select value={sleepEntry.quality} onValueChange={(value) => setSleepEntry(prev => ({ ...prev, quality: value }))}>
                      <SelectTrigger className="border-green-300 focus:border-green-500">
                        <SelectValue placeholder="Rate your sleep quality" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 - Very Poor</SelectItem>
                        <SelectItem value="2">2 - Poor</SelectItem>
                        <SelectItem value="3">3 - Below Average</SelectItem>
                        <SelectItem value="4">4 - Fair</SelectItem>
                        <SelectItem value="5">5 - Average</SelectItem>
                        <SelectItem value="6">6 - Good</SelectItem>
                        <SelectItem value="7">7 - Very Good</SelectItem>
                        <SelectItem value="8">8 - Excellent</SelectItem>
                        <SelectItem value="9">9 - Outstanding</SelectItem>
                        <SelectItem value="10">10 - Perfect</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sleep-interruptions">Sleep Interruptions</Label>
                    <Input
                      id="sleep-interruptions"
                      type="number"
                      min="0"
                      placeholder="0"
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sleep-supplements">Sleep Aids/Supplements</Label>
                    <Input
                      id="sleep-supplements"
                      placeholder="Melatonin, chamomile tea, etc."
                      className="border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sleep-environment">Sleep Environment</Label>
                    <Select>
                      <SelectTrigger className="border-green-300 focus:border-green-500">
                        <SelectValue placeholder="How was your sleep environment?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent (Dark, Quiet, Cool)</SelectItem>
                        <SelectItem value="good">Good (Minor disturbances)</SelectItem>
                        <SelectItem value="fair">Fair (Some disruptions)</SelectItem>
                        <SelectItem value="poor">Poor (Many disruptions)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sleep-notes">Sleep Notes</Label>
                <Textarea
                  id="sleep-notes"
                  value={sleepEntry.notes}
                  onChange={(e) => setSleepEntry(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any observations about your sleep patterns, dreams, or factors that affected your sleep..."
                  className="border-green-300 focus:border-green-500"
                />
              </div>

              <Button 
                className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                onClick={async () => {
                  try {
                    const response = await apiRequest('POST', '/api/sleep-tracking', {
                      date: sleepEntry.date,
                      sleepQuality: parseInt(sleepEntry.quality) || 0,
                      sleepHours: parseFloat(sleepEntry.hours) || 0,
                      bedTime: sleepEntry.bedTime,
                      wakeTime: sleepEntry.wakeTime,
                      notes: sleepEntry.notes
                    });
                    
                    if (response.ok) {
                      toast({
                        title: "Sleep Entry Saved",
                        description: "Your sleep tracking data has been saved successfully.",
                      });
                    }
                  } catch (error) {
                    console.error('Error saving sleep entry:', error);
                    toast({
                      title: "Error",
                      description: "Failed to save sleep entry. Please try again.",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Save className="h-4 w-4 mr-2" />
                Save Sleep Entry
              </Button>

              {/* Sleep Quality Graph */}
              <div className="mt-8">
                <h4 className="font-semibold text-green-900 mb-4">Sleep Quality & Duration Tracking</h4>

                {/* Period Selection Buttons */}
                <div className="flex gap-2 mb-4">
                  {["7", "30", "90"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setSleepPeriod(period)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        sleepPeriod === period
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {period} days
                    </button>
                  ))}
                </div>

                <div className="h-80">
                  <div className="relative h-full">
                    {/* Y-axis labels */}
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

                    {/* Graph area */}
                    <div className="ml-18 h-full relative">
                      <svg className="w-full h-full" viewBox="0 0 800 380">
                        {/* Grid lines */}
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

                        {/* Sleep quality data line */}
                        {(() => {
                          const numDays = parseInt(sleepPeriod);
                          const sleepDataArray = Array.from({ length: numDays }, (_, i) => {
                            const date = new Date();
                            date.setDate(date.getDate() - (numDays - 1 - i));
                            const dateString = date.toISOString().split('T')[0];
                            
                            // Find actual sleep data for this date
                            const sleepDataForDate = sleepData?.find((data: any) => data.date === dateString);
                            
                            let sleepQuality = 0;
                            if (sleepDataForDate) {
                              sleepQuality = sleepDataForDate.sleepQuality || 0;
                            } else {
                              // Check if today's date matches form data
                              const today = new Date().toISOString().split('T')[0];
                              if (dateString === today && sleepEntry.quality) {
                                sleepQuality = parseInt(sleepEntry.quality) || 0;
                              }
                            }
                            
                            return {
                              date: date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
                              quality: sleepQuality,
                              hours: sleepDataForDate?.sleepHours || 0
                            };
                          });

                          return (
                            <>
                              {/* Sleep quality line */}
                              <polyline
                                fill="none"
                                stroke="#16a34a"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={sleepDataArray
                                  .map((data, index) => {
                                    const x = getUnifiedDateX(index, sleepDataArray.length);
                                    const y = 40 + ((10 - data.quality) / 10) * 300;
                                    return `${x},${y}`;
                                  })
                                  .join(' ')}
                              />

                              {/* Data points */}
                              {sleepDataArray.map((data, index) => {
                                const x = getUnifiedDateX(index, sleepDataArray.length);
                                const y = 40 + ((10 - data.quality) / 10) * 300;
                                return (
                                  <circle
                                    key={index}
                                    cx={x}
                                    cy={y}
                                    r="4"
                                    fill="#16a34a"
                                    stroke="white"
                                    strokeWidth="2"
                                  />
                                );
                              })}

                              {/* Date labels */}
                              {sleepDataArray.map((data, index) => {
                                const x = getUnifiedDateX(index, sleepDataArray.length);
                                return (
                                  <text
                                    key={`sleep-date-${index}`}
                                    x={x}
                                    y="350"
                                    fontSize="12"
                                    fill="#1f2937"
                                    textAnchor="middle"
                                    fontWeight="bold"
                                    transform={`rotate(-45 ${x} 350)`}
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

                {/* Sleep Stats Summary */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h5 className="font-semibold text-green-900 mb-2">Average Sleep Quality</h5>
                    <div className="text-2xl font-bold text-green-700">7.1/10</div>
                    <p className="text-sm text-green-600">Last 7 days</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h5 className="font-semibold text-green-900 mb-2">Average Sleep Duration</h5>
                    <div className="text-2xl font-bold text-green-700">7.9 hrs</div>
                    <p className="text-sm text-green-600">Last 7 days</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h5 className="font-semibold text-green-900 mb-2">Sleep Goal Progress</h5>
                    <div className="text-2xl font-bold text-green-700">86%</div>
                    <p className="text-sm text-green-600">8+ hours achieved</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercise/Activity/Outside Engagement */}
          <Card id="exercise-section" className="shadow-sm border border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="border-4 border-purple-600 px-4 py-2 rounded-lg text-purple-700 bg-purple-50 flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-purple-600" />
                  Exercise, Activity & Outside Engagement
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="activities">Today's Exercise & Activities</Label>

                  {/* Text/Voice Input Buttons */}
                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={() => setExerciseInputMode('text')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        exerciseInputMode === 'text'
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Keyboard className="h-4 w-4" />
                      Text
                    </button>
                    <button
                      onClick={() => setExerciseInputMode('voice')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        exerciseInputMode === 'voice'
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Mic className="h-4 w-4" />
                      Voice
                    </button>
                  </div>

                  {/* Language Selection for Text Mode */}
                  {exerciseInputMode === 'text' && (
                    <div className="mb-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Text Language
                      </label>
                      <select
                        value={exerciseTextLanguage}
                        onChange={(e) => setExerciseTextLanguage(e.target.value)}
                        className="w-48 p-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value="en-US">English (US)</option>
                        <option value="es-ES">Spanish</option>
                        <option value="fr-FR">French</option>
                        <option value="de-DE">German</option>
<option value="it-IT">Italian</option>
                                                <option value="pt-BR">Portuguese</option>
                        <option value="zh-CN">Chinese (Mandarin)</option>
                        <option value="ja-JP">Japanese</option>
                        <option value="ko-KR">Korean</option>
                        <option value="ar-SA">Arabic</option>
                        <option value="hi-IN">Hindi</option>
                        <option value="ru-RU">Russian</option>
                        <option value="nl-NL">Dutch</option>
                        <option value="sv-SE">Swedish</option>
                        <option value="da-DK">Danish</option>
                        <option value="no-NO">Norwegian</option>
                        <option value="fi-FI">Finnish</option>
                        <option value="pl-PL">Polish</option>
                        <option value="tr-TR">Turkish</option>
                        <option value="th-TH">Thai</option>
                      </select>
                    </div>
                  )}

                  {/* Language Selection for Voice Mode */}
                  {exerciseInputMode === 'voice' && (
                    <div className="mb-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Voice Language
                      </label>
                      <select
                        value={exerciseVoiceLanguage}
                        onChange={(e) => setExerciseVoiceLanguage(e.target.value)}
                        className="w-48 p-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value="en-US">English (US)</option>
                        <option value="es-ES">Spanish</option>
                        <option value="fr-FR">French</option>
                        <option value="de-DE">German</option>
                        <option value="it-IT">Italian</option>
                        <option value="pt-BR">Portuguese</option>
                        <option value="zh-CN">Chinese (Mandarin)</option>
                        <option value="ja-JP">Japanese</option>
                        <option value="ko-KR">Korean</option>
                        <option value="ar-SA">Arabic</option>
                        <option value="hi-IN">Hindi</option>
                        <option value="ru-RU">Russian</option>
                        <option value="nl-NL">Dutch</option>
                        <option value="sv-SE">Swedish</option>
                        <option value="da-DK">Danish</option>
                        <option value="no-NO">Norwegian</option>
                        <option value="fi-FI">Finnish</option>
                        <option value="pl-PL">Polish</option>
                        <option value="tr-TR">Turkish</option>
                        <option value="th-TH">Thai</option>
                      </select>
                    </div>
                  )}

                  {/* Voice Recording Interface */}
                  {exerciseInputMode === 'voice' && (
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 mb-3">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-purple-900">Voice Recording</span>
                        <div className="flex gap-2">
                          <button
                            onClick={exerciseIsRecording ? stopExerciseRecording : startExerciseRecording}
                            className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-colors ${
                              exerciseIsRecording
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-purple-600 text-white hover:bg-purple-700'
                            }`}
                          >
                            {exerciseIsRecording ? (
                              <>
                                <FileText className="h-4 w-4" />
                                Stop Recording
                              </>
                            ) : (
                              <>
                                <Mic className="h-4 w-4" />
                                Start Recording
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      {exerciseIsRecording && (
                        <div className="flex items-center gap-2 text-red-600">
                          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                          <span className="text-sm">Recording... Speak about your exercise and activities</span>
                        </div>
                      )}

                    </div>
                  )}

                  <Textarea
                    id="activities"
                    placeholder={exerciseInputMode === 'voice' 
                      ? "Voice transcription will appear here... You can also type additional notes."
                      : "Describe your exercise, activities, how you felt, energy levels, outdoor time, social interactions..."}
                    value={exerciseEntry.activities}
                    onChange={(e) => setExerciseEntry(prev => ({ ...prev, activities: e.target.value }))}
                    className="min-h-[120px]"
                  />

                  {/* Multilingual Support Notice */}
                  <p className="text-xs text-gray-500 mt-1">
                    This app has comprehensive multilingual support and can analyze text in languages other than English
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      placeholder="30"
                      value={exerciseEntry.duration}
                      onChange={(e) => setExerciseEntry(prev => ({ ...prev, duration: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="intensity">Exercise Intensity</Label>
                    <Select value={exerciseEntry.intensity} onValueChange={(value) => setExerciseEntry(prev => ({ ...prev, intensity: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="How intense was your activity?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="vigorous">Vigorous</SelectItem>
                        <SelectItem value="high">High Intensity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="outdoor-time">Outdoor Time (minutes)</Label>
                    <Input
                      id="outdoor-time"
                      type="number"
                      placeholder="60"
                      value={exerciseEntry.outdoorTime}
                      onChange={(e) => setExerciseEntry(prev => ({ ...prev, outdoorTime: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="social-interaction">Social Interaction</Label>
                    <Input
                      id="social-interaction"
                      placeholder="Activities with friends, family, or groups..."
                      value={exerciseEntry.socialInteraction}
                      onChange={(e) => setExerciseEntry(prev => ({ ...prev, socialInteraction: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="exercise-notes">Additional Notes</Label>
                <Textarea
                  id="exercise-notes"
                  placeholder="Any additional observations about your activity levels, energy, or motivation..."
                  value={exerciseEntry.notes}
                  onChange={(e) => setExerciseEntry(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
              <Button className="w-full sm:w-auto">
                <Save className="h-4 w-4 mr-2" />
                Save Activity Entry
              </Button>

              {/* Graph Section */}
              <div className="mt-6">
                <h4 className="font-semibold text-purple-900 mb-4">Activity Level</h4>

                {/* Period Selection Buttons */}
                <div className="flex gap-2 mb-4">
                  {["7", "30", "90"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setExercisePeriod(period)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        exercisePeriod === period
                          ? "bg-purple-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {period} days
                    </button>
                  ))}
                </div>
                <div className="h-80">
                  <div className="relative h-full">
                    {/* Y-axis labels */}
                    <div className="absolute left-0 top-0 h-full w-8 flex flex-col justify-between text-xs text-neutral-500 py-4">
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-neutral-400 mb-1">Excellent</span>
                        <span>10</span>
                      </div>
                      <span className="text-center">8</span>
                      <span className="text-center">6</span>
                      <span className="text-center">4</span>
                      <span className="text-center">2</span>
                      <span className="text-center">0</span>
                    </div>

                    {/* Graph area */}
                    <div className="ml-10 h-full relative">
                      <svg className="w-full h-full" viewBox="0 0 800 350">
                        {/* Grid lines - darker for visibility */}
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <line
                            key={i}
                            x1="0"
                            y1={50 + (i * 40)}
                            x2="800"
                            y2={50 + (i * 40)}
                            stroke="#9ca3af"
                            strokeWidth="1"
                          />
                        ))}

                        {/* Data line with proper spacing */}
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
                                const y = 250 - ((data.value / 10) * 200);
                                return `${x},${y}`;
                              })
                              .join(' ')}
                          />
                        )}

                        {/* Data points with proper spacing */}
                        {exerciseData.map((data, index) => {
                          const x = getUnifiedDateX(index, exerciseData.length);
                          const y = 250 - ((data.value / 10) * 200);
                          return (
                            <circle
                              key={index}
                              cx={x}
                              cy={y}
                              r="3"
                              fill="#7c3aed"
                              stroke="white"
                              strokeWidth="2"
                            />
                          );
                        })}

                        {/* Bottom date labels with exact same positioning as data points */}
                        {exerciseData.map((data, index) => {
                          const x = getUnifiedDateX(index, exerciseData.length);
                          const totalDays = exerciseData.length;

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
                              y="330"
                              fontSize="12"
                              fill="#1f2937"
                              textAnchor="middle"
                              fontWeight="bold"
                              transform={`rotate(-45 ${x} 330)`}
                            >
                              {data.date}
                            </text>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Structured Goal Setting Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-bold text-slate-900">
                <BarChart3 className="h-6 w-6" />
                Structured Goal Setting
              </CardTitle>
              <p className="text-slate-600">
                Set specific goals with clear timelines and actionable steps. Track your progress with structured planning.
              </p>
            </CardHeader>
            <CardContent>
              {/* Add New Goal Form */}
              <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-4">Add New Goal</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="goal-description">Goal Description</Label>
                      <Input
                        id="goal-description"
                        placeholder="What do you want to achieve?"
                        value={newGoal.description}
                        onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="target-completion">Target Completion Date</Label>
                      <Input
                        id="target-completion"
                        type="date"
                        value={newGoal.targetCompletionDate}
                        onChange={(e) => setNewGoal({...newGoal, targetCompletionDate: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Three Action Steps</Label>
                    <div className="space-y-3">
                      {newGoal.steps.map((step, index) => (
                        <div key={step.id} className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <div className="md:col-span-2">
                            <Input
                              placeholder={`Step ${index + 1} - What specific action will you take?`}
                              value={step.description}
                              onChange={(e) => {
                                const updatedSteps = [...newGoal.steps];
                                updatedSteps[index].description = e.target.value;
                                setNewGoal({...newGoal, steps: updatedSteps});
                              }}
                            />
                          </div>
                          <div>
                            <Input
                              type="date"
                              value={step.targetDate}
                              onChange={(e) => {
                                const updatedSteps = [...newGoal.steps];
                                updatedSteps[index].targetDate = e.target.value;
                                setNewGoal({...newGoal, steps: updatedSteps});
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    onClick={addGoal}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Add Goal
                  </Button>
                </div>
              </div>

              {/* Existing Goals List */}
              {goals.length > 0 && (
                <div className="space-y-6">
                  <h3 className="font-semibold text-slate-900 text-xl">Your Goals</h3>
                  {goals.map((goal) => (
                    <div key={goal.id} className="p-6 bg-white rounded-lg border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg text-slate-900">{goal.description}</h4>
                          <p className="text-sm text-slate-600 mt-1">
                            Entry Date: {new Date(goal.entryDate).toLocaleDateString()} • 
                            Target: {new Date(goal.targetCompletionDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={goal.completed ? "default" : "outline"}
                            onClick={() => updateGoal(goal.id, { completed: !goal.completed })}
                          >
                            {goal.completed ? <Check className="h-4 w-4" /> : "Mark Complete"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteGoal(goal.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <h5 className="font-medium text-slate-800">Action Steps:</h5>
                        {goal.steps.map((step, index) => (
                          <div key={step.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-md">
                            <button
                              onClick={() => updateGoalStep(goal.id, step.id, { completed: !step.completed })}
                              className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                                step.completed 
                                  ? 'bg-green-500 border-green-500 text-white' 
                                  : 'border-slate-300 hover:border-slate-400'
                              }`}
                            >
                              {step.completed && <Check className="h-3 w-3" />}
                            </button>
                            <div className="flex-1">
                              <p className={`${step.completed ? 'line-through text-slate-500' : 'text-slate-700'}`}>
                                {step.description || `Step ${index + 1}`}
                              </p>
                              {step.targetDate && (
                                <p className="text-xs text-slate-500 mt-1">
                                  Target: {new Date(step.targetDate).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notification Preferences with Return to Top Button */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="lg:col-span-1">
              <NotificationPreferences />
            </div>
            <div className="lg:col-span-1 flex justify-end items-start">
              <Button
                onClick={() => {
                  // Multiple methods to ensure cross-browser compatibility
                  if (window.scrollTo) {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    // Fallback for older browsers
                    document.documentElement.scrollTop = 0;
                    document.body.scrollTop = 0;
                  }

                  // Additional fallback with timeout for smooth scrolling
                  setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }, 50);
                }}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                ↑ Return to the Top of the Page
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}