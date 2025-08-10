import OpenAI from "openai";
import { processMultilingualText, type ProcessedText } from "./text-processing";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

// Initialize OpenAI with robust error handling
try {
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && apiKey.length > 20 && apiKey.startsWith('sk-')) {
    openai = new OpenAI({ apiKey });
    console.log('OpenAI initialized successfully');
  } else {
    console.log('OpenAI API key not provided or invalid format - using enhanced fallback analysis');
  }
} catch (error) {
  console.log('OpenAI initialization failed - using enhanced fallback analysis');
  openai = null;
}

interface BipolarInsightAnalysis {
  moodScore: number;
  moodIndicators: string[];
  patterns: {
    type: 'positive' | 'warning' | 'insight';
    title: string;
    description: string;
    confidence: number;
  }[];
  keywords: string[];
  riskFactors: string[];
  copingStrategies: string[];
  recommendations: string[];
  languageInfo?: {
    detectedLanguage: string;
    confidence: number;
    culturalContext: ProcessedText['culturalIndicators'];
  };
}

interface NutritionalAnalysis {
  totalCalories: number;
  macronutrients: {
    fats: {
      grams: number;
      percentage: number;
    };
    protein: {
      grams: number;
      percentage: number;
    };
    carbohydrates: {
      grams: number;
      percentage: number;
    };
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

// Food database with nutritional information per 100g
const FOOD_DATABASE = {
  // Proteins
  'egg': { calories: 155, fats: 11, protein: 13, carbs: 1.1 },
  'chicken': { calories: 165, fats: 3.6, protein: 31, carbs: 0 },
  'salmon': { calories: 208, fats: 12, protein: 25, carbs: 0 },
  'beef': { calories: 250, fats: 15, protein: 26, carbs: 0 },
  'tuna': { calories: 144, fats: 5, protein: 23, carbs: 0 },
  'turkey': { calories: 135, fats: 1, protein: 30, carbs: 0 },
  
  // Fats
  'avocado': { calories: 160, fats: 15, protein: 2, carbs: 9 },
  'olive oil': { calories: 884, fats: 100, protein: 0, carbs: 0 },
  'butter': { calories: 717, fats: 81, protein: 0.9, carbs: 0.1 },
  'almonds': { calories: 579, fats: 50, protein: 21, carbs: 22 },
  'nuts': { calories: 607, fats: 54, protein: 20, carbs: 16 },
  'cheese': { calories: 402, fats: 33, protein: 25, carbs: 1.3 },
  
  // Carbohydrates
  'bread': { calories: 265, fats: 3.2, protein: 9, carbs: 49 },
  'rice': { calories: 130, fats: 0.3, protein: 2.7, carbs: 28 },
  'pasta': { calories: 131, fats: 1.1, protein: 5, carbs: 25 },
  'potato': { calories: 77, fats: 0.1, protein: 2, carbs: 17 },
  'oats': { calories: 389, fats: 6.9, protein: 17, carbs: 66 },
  
  // Vegetables
  'spinach': { calories: 23, fats: 0.4, protein: 2.9, carbs: 3.6 },
  'broccoli': { calories: 34, fats: 0.4, protein: 2.8, carbs: 7 },
  'vegetables': { calories: 30, fats: 0.3, protein: 2, carbs: 6 },
  'salad': { calories: 20, fats: 0.2, protein: 1.5, carbs: 4 },
  
  // Fruits
  'apple': { calories: 52, fats: 0.2, protein: 0.3, carbs: 14 },
  'banana': { calories: 89, fats: 0.3, protein: 1.1, carbs: 23 },
  'berries': { calories: 57, fats: 0.3, protein: 0.7, carbs: 14 }
};

function analyzeMealNutrition(mealText: string): { calories: number; fats: number; protein: number; carbs: number } {
  if (!mealText || mealText.trim() === '') {
    return { calories: 0, fats: 0, protein: 0, carbs: 0 };
  }

  const text = mealText.toLowerCase();
  
  // Check for explicit "no food" phrases first
  const noFoodPhrases = [
    "didn't eat", "did not eat", "nothing", "no food", "skipped", 
    "fasting", "no meal", "empty", "none", "didn't have"
  ];
  
  for (const phrase of noFoodPhrases) {
    if (text.includes(phrase)) {
      return { calories: 0, fats: 0, protein: 0, carbs: 0 };
    }
  }
  
  let calories = 0, fats = 0, protein = 0, carbs = 0;
  let itemsFound = 0;

  // Search for food items in the text
  for (const [food, nutrition] of Object.entries(FOOD_DATABASE)) {
    if (text.includes(food)) {
      // Estimate portion size based on common serving sizes
      let portionMultiplier = 0.5; // Default 50g serving
      
      // Adjust for typical portions
      if (food === 'egg' && text.includes('2')) portionMultiplier = 1.2; // ~120g for 2 eggs
      else if (food === 'egg') portionMultiplier = 0.6; // ~60g for 1 egg
      else if (food === 'chicken' || food === 'salmon' || food === 'beef') portionMultiplier = 1.5; // ~150g protein serving
      else if (food === 'bread' && text.includes('slice')) portionMultiplier = 0.3; // ~30g slice
      else if (food === 'olive oil' || food === 'butter') portionMultiplier = 0.15; // ~15g (1 tbsp)
      else if (food === 'almonds' || food === 'nuts') portionMultiplier = 0.3; // ~30g handful
      else if (food === 'vegetables' || food === 'salad') portionMultiplier = 1.0; // ~100g serving
      
      calories += nutrition.calories * portionMultiplier;
      fats += nutrition.fats * portionMultiplier;
      protein += nutrition.protein * portionMultiplier;
      carbs += nutrition.carbs * portionMultiplier;
      itemsFound++;
    }
  }

  // Only provide estimates if actual food items were found
  // Do NOT provide fallback nutrition for unrecognized text
  if (itemsFound === 0) {
    return { calories: 0, fats: 0, protein: 0, carbs: 0 };
  }

  return { calories: Math.round(calories), fats: Math.round(fats), protein: Math.round(protein), carbs: Math.round(carbs) };
}

// Calculate macro score based on bipolar-optimal goals (60% fats, 30% protein, 10% carbs) with 10% variance
function calculateMacroScore(fatsPercentage: number, proteinPercentage: number, carbsPercentage: number): number {
  const targetFats = 60;
  const targetProtein = 30;
  const targetCarbs = 10;

  // Calculate how close each macro is to target
  const fatsScore = Math.max(0, 100 - Math.abs(fatsPercentage - targetFats));
  const proteinScore = Math.max(0, 100 - Math.abs(proteinPercentage - targetProtein));
  const carbsScore = Math.max(0, 100 - Math.abs(carbsPercentage - targetCarbs));

  // Average the scores and convert to 1-10 scale
  const averageScore = (fatsScore + proteinScore + carbsScore) / 3;
  return Math.max(1, Math.min(10, Math.round(averageScore / 10)));
}

export async function analyzeFoodEntry(foodData: {
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  supplements: string;
  water?: string;
}): Promise<NutritionalAnalysis> {
  try {
    console.log("Starting food analysis with data:", foodData);
    
    // Check if we have any food data
    const hasData = foodData.breakfast || foodData.lunch || foodData.dinner || foodData.snacks;
    if (!hasData) {
      throw new Error("No food data provided for analysis");
    }

    // Try OpenAI analysis first if valid API key is available
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith('sk-') && process.env.OPENAI_API_KEY.length > 20) {
      try {
        const prompt = `You are a professional nutritionist AI that analyzes daily food intake and calculates accurate macronutrient percentages.

Analyze the following daily food entries and provide detailed nutritional breakdown:

BREAKFAST: ${foodData.breakfast || "None"}
LUNCH: ${foodData.lunch || "None"}  
DINNER: ${foodData.dinner || "None"}
SNACKS: ${foodData.snacks || "None"}
SUPPLEMENTS: ${foodData.supplements || "None"}
WATER INTAKE: ${foodData.water || "0"} glasses (Goal: 8 glasses)

You must provide analysis in this exact JSON format with real numbers:
{
  "totalCalories": 1800,
  "macronutrients": {
    "fats": {"grams": 100, "percentage": 50.0},
    "protein": {"grams": 135, "percentage": 30.0},
    "carbohydrates": {"grams": 90, "percentage": 20.0}
  },
  "mealBreakdown": {
    "breakfast": {"calories": 450, "fats": 25, "protein": 34, "carbs": 23},
    "lunch": {"calories": 600, "fats": 33, "protein": 45, "carbs": 30},
    "dinner": {"calories": 600, "fats": 33, "protein": 45, "carbs": 30},
    "snacks": {"calories": 150, "fats": 9, "protein": 11, "carbs": 7}
  },
  "analysis": "This meal plan provides a ketogenic macronutrient ratio with moderate protein and low carbohydrates, which may support bipolar mood stability.",
  "recommendations": ["Increase fiber-rich vegetables", "Consider omega-3 fatty acids", "Monitor blood sugar levels"]
}`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0.3,
          max_tokens: 1000
        });

        if (response.choices[0].message.content) {
          const result = JSON.parse(response.choices[0].message.content);
          if (result.totalCalories && result.macronutrients && result.analysis) {
            return result as NutritionalAnalysis;
          }
        }
      } catch (openaiError) {
        console.log("OpenAI analysis failed, using fallback database analysis");
      }
    }

    // Fallback to database analysis
    console.log("Using built-in nutritional database analysis");
    
    const breakfastNutrition = analyzeMealNutrition(foodData.breakfast);
    const lunchNutrition = analyzeMealNutrition(foodData.lunch);
    const dinnerNutrition = analyzeMealNutrition(foodData.dinner);
    const snacksNutrition = analyzeMealNutrition(foodData.snacks);

    const totalCalories = breakfastNutrition.calories + lunchNutrition.calories + dinnerNutrition.calories + snacksNutrition.calories;
    const totalFats = breakfastNutrition.fats + lunchNutrition.fats + dinnerNutrition.fats + snacksNutrition.fats;
    const totalProtein = breakfastNutrition.protein + lunchNutrition.protein + dinnerNutrition.protein + snacksNutrition.protein;
    const totalCarbs = breakfastNutrition.carbs + lunchNutrition.carbs + dinnerNutrition.carbs + snacksNutrition.carbs;

    // Calculate percentages (Fat: 9 cal/g, Protein: 4 cal/g, Carbs: 4 cal/g)
    const fatCalories = totalFats * 9;
    const proteinCalories = totalProtein * 4;
    const carbCalories = totalCarbs * 4;
    const totalMacroCalories = fatCalories + proteinCalories + carbCalories;

    const fatPercentage = totalMacroCalories > 0 ? (fatCalories / totalMacroCalories) * 100 : 0;
    const proteinPercentage = totalMacroCalories > 0 ? (proteinCalories / totalMacroCalories) * 100 : 0;
    const carbPercentage = totalMacroCalories > 0 ? (carbCalories / totalMacroCalories) * 100 : 0;

    // Analyze water intake
    const waterIntake = parseInt(foodData.water || "0");
    const waterGoal = 8;
    let waterStatus = "";
    
    if (waterIntake >= waterGoal) {
      waterStatus = "Excellent hydration - you've met your daily water goal.";
    } else if (waterIntake >= 6) {
      waterStatus = "Good hydration - close to your daily water goal.";
    } else if (waterIntake >= 4) {
      waterStatus = "Moderate hydration - consider increasing water intake.";
    } else {
      waterStatus = "Low hydration - significantly below recommended daily water intake.";
    }

    // Generate analysis based on macronutrient ratios and water intake
    let analysis = "";
    let recommendations = [];

    if (totalCalories === 0) {
      analysis = `No food consumed today. This could indicate fasting, missed meals, or potential appetite changes. ${waterStatus}`;
      recommendations = ["Consider small, nutrient-dense meals", "Monitor mood changes during fasting", "Consult healthcare provider if appetite loss continues"];
    } else if (fatPercentage >= 55) {
      analysis = `Your meal plan follows a ketogenic macronutrient ratio with high fats and low carbohydrates, which may help stabilize mood and energy levels for bipolar management. ${waterStatus}`;
      recommendations = ["Maintain this fat ratio for mood stability", "Ensure adequate fiber from low-carb vegetables", "Monitor ketone levels"];
    } else if (fatPercentage >= 35) {
      analysis = `Your meal plan has a moderate fat content with balanced macronutrients, providing steady energy throughout the day. ${waterStatus}`;
      recommendations = ["Consider increasing healthy fats for mood stability", "Add more omega-3 rich foods", "Include fiber-rich vegetables"];
    } else {
      analysis = `Your meal plan is lower in fats and higher in carbohydrates, which may cause blood sugar fluctuations affecting mood stability. ${waterStatus}`;
      recommendations = ["Increase healthy fats like avocado and nuts", "Reduce refined carbohydrates", "Add protein to each meal"];
    }

    // Add water-specific recommendations
    if (waterIntake < 6) {
      recommendations.push("Increase daily water intake to at least 8 glasses");
    }
    if (waterIntake < 4) {
      recommendations.push("Set hourly water reminders to improve hydration");
    }

    // Calculate macro score (only if there are actual calories)
    let macroScore = 1; // Default score for no food
    if (totalCalories > 0) {
      macroScore = calculateMacroScore(
        Math.round(fatPercentage * 10) / 10,
        Math.round(proteinPercentage * 10) / 10,
        Math.round(carbPercentage * 10) / 10
      );
    }

    const result: NutritionalAnalysis & { macroScore: number } = {
      totalCalories: Math.round(totalCalories),
      macronutrients: {
        fats: {
          grams: Math.round(totalFats),
          percentage: Math.round(fatPercentage * 10) / 10
        },
        protein: {
          grams: Math.round(totalProtein),
          percentage: Math.round(proteinPercentage * 10) / 10
        },
        carbohydrates: {
          grams: Math.round(totalCarbs),
          percentage: Math.round(carbPercentage * 10) / 10
        }
      },
      mealBreakdown: {
        breakfast: breakfastNutrition,
        lunch: lunchNutrition,
        dinner: dinnerNutrition,
        snacks: snacksNutrition
      },
      analysis: `${analysis} Macro compliance score: ${macroScore}/10.`,
      recommendations,
      macroScore
    };

    console.log("Analysis completed:", result);
    return result;
    
  } catch (error) {
    console.error("Error analyzing food entry:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error details:", errorMessage);
    throw new Error(`Failed to analyze nutritional content: ${errorMessage}`);
  }
}

export async function analyzeJournalEntryForBipolar(content: string): Promise<BipolarInsightAnalysis> {
  // Try OpenAI first if available
  if (openai) {
    try {
      // Process text for language detection and cleaning
      const processedText = processMultilingualText(content);
      console.log('Using OpenAI for mood analysis');
      
      const prompt = `
SPECIALIZED BIPOLAR DISORDER MOOD ANALYSIS SYSTEM

You are an expert AI assistant specialized in analyzing personal journal entries for individuals with bipolar disorder. Your primary goal is to provide accurate, supportive, and clinically-informed insights about mood patterns, triggers, and protective factors.

CULTURAL SENSITIVITY REQUIREMENTS:
- Respect different cultural expressions of distress and wellbeing
- Consider family/community dynamics that vary by culture
- Adapt recommendations to be culturally and linguistically appropriate
- Understand that emotional expression varies significantly across cultures
- Recognize that certain concepts (like individual vs. collective identity) affect mental health expression
- Account for different attitudes toward mental health treatment across cultures

IMPORTANT: Respond only with valid JSON in the exact format specified below.

PROCESSING INFO:
- Detected Language: ${processedText.detectedLanguage} (confidence: ${Math.round(processedText.confidence * 100)}%)
- Cultural Context: ${processedText.culturalIndicators.formalityLevel} formality, ${processedText.culturalIndicators.emotionalExpressiveness} emotional expression
- Speech Quality: ${processedText.speechArtifacts.fillerWords.length} filler words removed, ${processedText.speechArtifacts.repetitions.length} repetitions cleaned

Original Journal Entry:
"${content}"

Cleaned Journal Entry:
"${processedText.cleanedText}"

Please analyze this entry considering the cultural and linguistic context and provide insights in the following JSON format:
{
  "moodScore": <number between 1-10, where 1=thoughts of not wanting to live/severe distress, 2-3=feeling very low/struggling, 4-6=feeling balanced, 7-8=feeling energetic, 9-10=very high energy>,
  "moodIndicators": [<array of specific words or phrases that indicate mood state>],
  "patterns": [
    {
      "type": "<'positive' | 'warning' | 'insight'>",
      "title": "<brief title for the pattern>",
      "description": "<detailed description of the pattern observed>",
      "confidence": <number between 0-100 representing confidence in this analysis>
    }
  ],
  "keywords": [<array of important keywords related to emotions, triggers, or helpful strategies>],
  "riskFactors": [<array of things to keep an eye on like sleep changes, stress, or challenges mentioned>],
  "copingStrategies": [<array of positive strategies and things that help mentioned in the entry>],
  "recommendations": [<array of gentle, supportive suggestions based on the patterns noticed>]
}

Focus on:
- Sleep patterns and rest quality
- Energy levels and how they're feeling
- Emotional balance and stability
- Social connections and interactions
- Self-care routines and habits
- Stress levels and what's triggering them
- Helpful strategies being used
- Thought patterns and mental clarity
- Changes in behavior or routine
- Support from friends, family, or community

CRITICAL SAFETY REQUIREMENTS:
- Pay extremely close attention to expressions of suicidal ideation, self-harm, or not wanting to live
- Any mention of death wishes, suicidal thoughts, or severe hopelessness should result in a mood score of 1-2
- Be highly sensitive to phrases like "don't want to live", "want to die", "end it all", "no point in living", etc.
- Expressions of severe emotional pain, hopelessness, or despair should be scored as 1-3, never higher
- If someone expresses wanting to harm themselves or others, this is always a mood score of 1

Use warm, friendly language that feels supportive and encouraging while being accurate about emotional distress levels. Prioritize safety and accurate mood assessment over optimistic interpretations.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a specialized AI assistant for mental health journaling analysis, specifically trained to recognize patterns related to bipolar disorder. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 1500,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');

      // Validate and sanitize the response
      return {
        moodScore: Math.max(1, Math.min(10, Math.round(result.moodScore || 5))),
        moodIndicators: Array.isArray(result.moodIndicators) ? result.moodIndicators.slice(0, 10) : [],
        patterns: Array.isArray(result.patterns) ? result.patterns.slice(0, 5).map((p: any) => ({
          type: ['positive', 'warning', 'insight'].includes(p.type) ? p.type : 'insight',
          title: String(p.title || 'Insight').slice(0, 100),
          description: String(p.description || '').slice(0, 300),
          confidence: Math.max(0, Math.min(100, Math.round(p.confidence || 70)))
        })) : [],
        keywords: Array.isArray(result.keywords) ? result.keywords.slice(0, 15) : [],
        riskFactors: Array.isArray(result.riskFactors) ? result.riskFactors.slice(0, 10) : [],
        copingStrategies: Array.isArray(result.copingStrategies) ? result.copingStrategies.slice(0, 10) : [],
        recommendations: Array.isArray(result.recommendations) ? result.recommendations.slice(0, 5) : [],
        languageInfo: {
          detectedLanguage: processedText.detectedLanguage,
          confidence: processedText.confidence,
          culturalContext: processedText.culturalIndicators
        }
      };
    } catch (error) {
      console.log("OpenAI API error:", error.message);
      // Fall through to enhanced fallback
    }
  }
  
  // Use enhanced fallback analysis
  console.log('Using enhanced fallback mood analysis system');
  const { createEnhancedMoodAnalysis } = await import("./enhanced-mood-analysis");
  return createEnhancedMoodAnalysis(content);
}
