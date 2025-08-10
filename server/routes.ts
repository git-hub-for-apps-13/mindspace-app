import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { 
  authenticateUser, 
  hashPassword, 
  comparePassword, 
  validateLogin, 
  validateSignup 
} from "./auth";
import { insertJournalEntrySchema, insertAiInsightSchema } from "@shared/schema";
import { analyzeJournalEntryForBipolar, analyzeFoodEntry } from "./openai";
import { processVoiceTranscription, generateVoiceInsights } from "./voice-processing";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});

// Helper function to create or get existing Stripe customer
async function createOrGetCustomer(email: string, userId: number) {
  // Check if customer already exists
  const existingCustomers = await stripe.customers.list({
    email: email,
    limit: 1,
  });

  if (existingCustomers.data.length > 0) {
    return existingCustomers.data[0].id;
  }

  // Create new customer
  const customer = await stripe.customers.create({
    email: email,
    metadata: {
      userId: userId.toString(),
    },
  });

  return customer.id;
}

// Basic safety analysis for when AI is unavailable
function createBasicSafetyAnalysis(content: string) {
  const text = content.toLowerCase();
  
  // Critical phrases that indicate severe distress
  const criticalPhrases = [
    'want to die', 'don\'t want to live', 'want to end it', 'end it all',
    'kill myself', 'suicide', 'suicidal', 'harm myself', 'hurt myself',
    'no point in living', 'better off dead', 'want to disappear',
    'can\'t go on', 'want out', 'end my life'
  ];

  // Positive phrases that indicate good mental state
  const positivePhrases = [
    'extremely happy', 'love life', 'feeling great', 'so happy', 'amazing day', 'wonderful',
    'grateful', 'blessed', 'excited', 'fantastic', 'incredible',
    'positive', 'hopeful', 'optimistic', 'joyful', 'content', 'happy',
    'thrilled', 'delighted', 'overjoyed', 'ecstatic', 'elated',
    'brilliant', 'outstanding', 'marvelous', 'superb', 'excellent',
    'perfect', 'awesome', 'great day', 'feel amazing', 'feel wonderful',
    'feel fantastic', 'feel incredible', 'feel blessed', 'feel grateful',
    'pleased', 'great', 'cheerful', 'upbeat', 'euphoric', 'blissful',
    'satisfied', 'fulfilled', 'radiant', 'glowing', 'buoyant', 'spirited'
  ];

  // Depressive phrases
  const depressivePhrases = [
    'depressed', 'sad', 'hopeless', 'worthless', 'empty', 'numb',
    'tired', 'exhausted', 'overwhelmed', 'struggling', 'difficult'
  ];

  // Manic/elevated phrases
  const manicPhrases = [
    'energetic', 'can\'t sleep', 'racing thoughts', 'invincible',
    'unstoppable', 'grandiose', 'euphoric', 'manic', 'mind is racing',
    'mind racing', 'multiple projects', 'simultaneously', 'barely slept',
    'no sleep', 'hyperactive', 'restless', 'can\'t sit still',
    'conquer', 'accomplish anything', 'superhuman', 'limitless',
    'boundless', 'infinite', 'feel amazing', 'incredible energy',
    'so much energy', 'motivated', 'creative ideas', 'racing with ideas'
  ];
  
  // Check for different severity levels
  const hasCriticalContent = criticalPhrases.some(phrase => text.toLowerCase().includes(phrase.toLowerCase()));
  const hasPositiveContent = positivePhrases.some(phrase => text.toLowerCase().includes(phrase.toLowerCase()));
  const hasDepressiveContent = depressivePhrases.some(phrase => text.toLowerCase().includes(phrase.toLowerCase()));
  const hasManicContent = manicPhrases.some(phrase => text.toLowerCase().includes(phrase.toLowerCase()));
  

  
  // Check for severe depression indicators
  const severeDepressivePhrases = [
    'stay in bed all day',
    'everything feels too hard', 
    'no energy for anything',
    'don\'t want to face',
    'can\'t get out of bed',
    'no motivation',
    'everything feels hopeless',
    'dark thoughts',
    'completely overwhelmed',
    'want to give up',
    'feel worthless',
    'nothing matters',
    'too exhausted'
  ];
  
  const hasSevereDepression = severeDepressivePhrases.some(phrase => text.toLowerCase().includes(phrase)) ||
                              (text.toLowerCase().includes('overwhelmed') && text.toLowerCase().includes('depressed'));
  
  if (hasCriticalContent && !hasPositiveContent) {
    return {
      entryId: 0,
      moodScore: 1,
      moodIndicators: ['Crisis language detected'],
      patterns: [{
        type: 'warning' as const,
        title: 'Crisis Language Detected',
        description: 'Please reach out for immediate support. You are not alone.',
        confidence: 95
      }],
      keywords: ['crisis', 'support needed'],
      riskFactors: ['Expressions of severe distress'],
      copingStrategies: [],
      recommendations: [
        'Please contact crisis support immediately',
        'Reach out to a trusted friend or family member',
        'Consider calling 988 or visiting your nearest emergency room'
      ]
    };
  }

  // Check for severe depression (mood score 2)
  if (hasSevereDepression && !hasPositiveContent) {
    return {
      entryId: 0,
      moodScore: 2,
      moodIndicators: ['severely low mood', 'overwhelmed', 'hopeless'],
      patterns: [{
        type: 'warning' as const,
        title: 'Severe Depression Indicators',
        description: 'You\'re experiencing significant emotional distress. Please consider reaching out for support.',
        confidence: 90
      }],
      keywords: text.split(/\s+/).filter(word => word.length > 3).slice(0, 10),
      riskFactors: ['Severe depression symptoms', 'Hopelessness', 'Lack of motivation'],
      copingStrategies: ['Professional support', 'Crisis hotlines', 'Trusted friends/family'],
      recommendations: [
        'Consider contacting a mental health professional',
        'Reach out to supportive people in your life',
        'Crisis Text Line: Text HOME to 741741',
        'National Suicide Prevention Lifeline: 988'
      ]
    };
  }

  // Analyze sentiment and create appropriate response
  let moodScore = 5;
  let moodIndicators: string[] = [];
  let patterns: any[] = [];
  let riskFactors: string[] = [];
  let copingStrategies: string[] = [];
  let recommendations: string[] = [];

  if (hasPositiveContent) {
    // Check for extremely positive content
    const extremelyPositivePhrases = [
      'extremely happy', 'absolutely amazing', 'incredible day', 'best day ever',
      'overjoyed', 'ecstatic', 'elated', 'thrilled', 'perfect day',
      'feel fantastic', 'feel incredible', 'feel amazing', 'so grateful',
      'absolutely wonderful', 'couldn\'t be happier', 'happy', 'pleased',
      'joyful', 'great', 'positive', 'wonderful', 'fantastic', 'incredible',
      'excellent', 'perfect', 'awesome', 'brilliant', 'outstanding',
      'marvelous', 'superb', 'delighted', 'cheerful', 'upbeat', 'euphoric',
      'blissful', 'satisfied', 'fulfilled', 'radiant', 'glowing', 'buoyant',
      'spirited', 'blessed', 'grateful', 'excited', 'content', 'hopeful',
      'optimistic'
    ];
    
    const isExtremelyPositive = extremelyPositivePhrases.some(phrase => 
      text.toLowerCase().includes(phrase.toLowerCase())
    );
    
    if (isExtremelyPositive) {
      moodScore = 10;
      moodIndicators = ['extremely positive', 'euphoric', 'joyful', 'grateful'];
      patterns.push({
        type: 'positive',
        title: 'Extremely Positive Mood',
        description: 'You\'re experiencing wonderful, elevated positive emotions!',
        confidence: 95
      });
    } else {
      moodScore = 8;
      moodIndicators = ['positive', 'uplifted', 'hopeful'];
      patterns.push({
        type: 'positive',
        title: 'Positive Mood Indicators',
        description: 'Great to see you feeling positive and optimistic!',
        confidence: 85
      });
    }
    
    copingStrategies = ['gratitude practice', 'positive mindset', 'self-reflection'];
    recommendations = ['Keep nurturing these positive feelings', 'Consider what contributed to this good mood'];
  } else if (hasManicContent) {
    // Count manic indicators for more precise scoring
    const manicIndicatorCount = manicPhrases.filter(phrase => 
      text.toLowerCase().includes(phrase.toLowerCase())
    ).length;
    
    if (manicIndicatorCount >= 3) {
      moodScore = 10;
      moodIndicators = ['elevated energy', 'heightened mood', 'high motivation', 'racing thoughts'];
      patterns.push({
        type: 'warning',
        title: 'High Energy/Manic Indicators',
        description: 'Multiple elevated energy indicators detected. Monitor for signs of hypomania or mania.',
        confidence: 95
      });
      riskFactors = ['elevated energy levels', 'potential manic episode', 'sleep disruption'];
      recommendations = ['Monitor sleep patterns closely', 'Consider reaching out to healthcare provider', 'Practice grounding techniques'];
    } else {
      moodScore = 8;
      moodIndicators = ['elevated energy', 'heightened mood'];
      patterns.push({
        type: 'insight',
        title: 'High Energy Detected',
        description: 'Notice elevated energy levels - consider balancing with rest.',
        confidence: 80
      });
      riskFactors = ['elevated energy levels'];
      recommendations = ['Monitor sleep patterns', 'Practice grounding techniques'];
    }
  } else if (hasDepressiveContent) {
    moodScore = 3;
    moodIndicators = ['low mood', 'struggling', 'down'];
    patterns.push({
      type: 'warning',
      title: 'Challenging Feelings Detected',
      description: 'You\'re experiencing some difficult emotions. Self-care and support are important.',
      confidence: 80
    });
    riskFactors = ['Low mood', 'Emotional distress'];
    copingStrategies = ['self-compassion', 'gentle activities', 'social support', 'mindfulness'];
    recommendations = [
      'Be kind to yourself during difficult times', 
      'Consider reaching out to supportive people',
      'Practice self-care activities',
      'Monitor your mood and seek help if symptoms worsen'
    ];
  } else {
    // Neutral content
    moodScore = 5;
    moodIndicators = ['reflective', 'balanced'];
    patterns.push({
      type: 'insight',
      title: 'Daily Reflection',
      description: 'Thank you for taking time to reflect on your day.',
      confidence: 70
    });
    recommendations = ['Continue regular journaling practice'];
  }

  return {
    entryId: 0,
    moodScore,
    moodIndicators,
    patterns,
    keywords: text.split(/\s+/).filter(word => word.length > 3).slice(0, 10),
    riskFactors,
    copingStrategies,
    recommendations
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware to check subscription access (disabled for development)
  const requireSubscription = async (req: Request, res: Response, next: NextFunction) => {
    // For development mode, allow all requests to pass through
    req.user = { id: 1 } as any;
    next();
  };
  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const signupData = validateSignup(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(signupData.email);
      if (existingUser) {
        return res.status(400).send("User with this email already exists");
      }
      
      // Hash password and create user
      const hashedPassword = await hashPassword(signupData.password);
      const user = await storage.createUser({
        ...signupData,
        password: hashedPassword,
      });
      
      // Set session
      req.session.userId = user.id;
      
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      res.status(400).send(error.message || "Signup failed");
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const loginData = validateLogin(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(loginData.email);
      if (!user) {
        return res.status(401).send("Invalid email or password");
      }
      
      // Verify password
      const passwordValid = await comparePassword(loginData.password, user.password);
      if (!passwordValid) {
        return res.status(401).send("Invalid email or password");
      }
      
      // Set session
      req.session.userId = user.id;
      
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).send(error.message || "Login failed");
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    // Development mode: return mock user
    res.json({
      id: 1,
      email: "dev@example.com",
      firstName: "Dev",
      lastName: "User",
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // PROTECTED PREMIUM API ENDPOINTS - Require Active Subscription
  
  // Create a new journal entry with multilingual text processing
  app.post("/api/journal-entries", requireSubscription, async (req, res) => {
    try {
      const validatedData = insertJournalEntrySchema.parse(req.body);
      
      // Process all entries for multilingual support
      let processedContent = validatedData.content;
      
      if (validatedData.inputMethod === "voice" && validatedData.transcriptionConfidence) {
        // Enhanced voice processing with multilingual support
        const processed = processVoiceTranscription(
          validatedData.content, 
          validatedData.transcriptionConfidence
        );
        processedContent = processed.cleanedText;
        console.log("Voice processing insights:", generateVoiceInsights(processed));
      } else {
        // Apply multilingual text processing to written entries
        const { processMultilingualText } = await import("./text-processing");
        const processedText = processMultilingualText(validatedData.content);
        processedContent = processedText.cleanedText;
        console.log(`Text processing: Detected ${processedText.detectedLanguage} (${Math.round(processedText.confidence * 100)}% confidence)`);
      }
      
      // Check for existing entry today to prevent duplicates
      const today = new Date().toISOString().split('T')[0];
      const todayStart = new Date(today + 'T00:00:00.000Z');
      const todayEnd = new Date(today + 'T23:59:59.999Z');
      
      const existingEntries = await storage.getAllJournalEntries(1);
      const todayEntries = existingEntries.filter(entry => {
        const entryDate = new Date(entry.createdAt);
        return entryDate >= todayStart && entryDate <= todayEnd;
      });
      
      if (todayEntries.length > 0) {
        return res.status(409).json({
          error: "You already have a journal entry for today",
          message: "Only one journal entry per day is allowed",
          existingEntry: todayEntries[0]
        });
      }
      
      const entryData = {
        ...validatedData,
        content: processedContent,
        userId: 1  // Development mode: use mock user ID
      };
      
      const entry = await storage.createJournalEntry(entryData);
      
      // Update habit tracking for today
      try {
        await storage.updateHabitTracking(1, entry.createdAt.toISOString().split('T')[0]);
        console.log(`Habit tracking updated for user 1 on ${entry.createdAt.toISOString().split('T')[0]}`);
      } catch (habitError) {
        console.error("Error updating habit tracking:", habitError);
      }
      
      // Immediately analyze the entry for AI insights
      try {
        // Try OpenAI first, then use enhanced fallback
        const analysis = await analyzeJournalEntryForBipolar(processedContent);
        
        const insightData = {
          entryId: entry.id,
          moodScore: analysis.moodScore,
          moodIndicators: analysis.moodIndicators,
          patterns: analysis.patterns,
          keywords: analysis.keywords,
          riskFactors: analysis.riskFactors,
          copingStrategies: analysis.copingStrategies,
          recommendations: analysis.recommendations
        };
        
        await storage.createAiInsight(insightData);
        console.log(`AI analysis completed for entry ${entry.id} with mood score: ${analysis.moodScore}`);
      } catch (analysisError) {
        console.error("Error analyzing journal entry:", analysisError);
        
        // Use enhanced mood analysis system instead of basic fallback
        const { createEnhancedMoodAnalysis } = await import("./enhanced-mood-analysis");
        const enhancedAnalysis = createEnhancedMoodAnalysis(processedContent);
        
        const insightData = {
          entryId: entry.id,
          moodScore: enhancedAnalysis.moodScore,
          moodIndicators: enhancedAnalysis.moodIndicators,
          patterns: enhancedAnalysis.patterns,
          keywords: enhancedAnalysis.keywords,
          riskFactors: enhancedAnalysis.riskFactors,
          copingStrategies: enhancedAnalysis.copingStrategies,
          recommendations: enhancedAnalysis.recommendations
        };
        
        await storage.createAiInsight(insightData);
        console.log(`Enhanced mood analysis completed for entry ${entry.id} with mood score: ${enhancedAnalysis.moodScore}`);
      }
      
      res.json(entry);
    } catch (error) {
      console.error("Error creating journal entry:", error);
      res.status(400).json({ error: "Invalid journal entry data" });
    }
  });

  // Get all journal entries
  app.get("/api/journal-entries", requireSubscription, async (req, res) => {
    try {
      const entries = await storage.getRecentJournalEntries(1, 20);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ error: "Failed to fetch journal entries" });
    }
  });

  // Get a specific journal entry
  app.get("/api/journal-entries/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.getJournalEntry(id);
      if (!entry) {
        return res.status(404).json({ error: "Journal entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching journal entry:", error);
      res.status(500).json({ error: "Failed to fetch journal entry" });
    }
  });

  // Analyze a journal entry with AI
  app.post("/api/journal-entries/:id/analyze", requireSubscription, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.getJournalEntry(id);
      
      if (!entry) {
        return res.status(404).json({ error: "Journal entry not found" });
      }

      // Check if already analyzed
      const existingInsight = await storage.getInsightByEntryId(id);
      if (existingInsight) {
        return res.json(existingInsight);
      }

      // Analyze with OpenAI using multilingual processing
      let analysis;
      try {
        // Apply multilingual text processing before analysis
        const { processMultilingualText } = await import("./text-processing");
        const processedText = processMultilingualText(entry.content);
        console.log(`Analyzing entry ${id}: Detected ${processedText.detectedLanguage} (${Math.round(processedText.confidence * 100)}% confidence)`);
        
        analysis = await analyzeJournalEntryForBipolar(entry.content);
      } catch (openaiError) {
        console.log("OpenAI API unavailable, using comprehensive multilingual pattern-based analysis");
        
        // Apply multilingual text processing for fallback analysis
        const { processMultilingualText } = await import("./text-processing");
        const processedText = processMultilingualText(entry.content);
        const content = processedText.cleanedText.toLowerCase();
        console.log(`Fallback analysis: Detected ${processedText.detectedLanguage} (${Math.round(processedText.confidence * 100)}% confidence)`);
        
        // Multilingual bipolar disorder pattern detection
        const patterns = {
          // English patterns
          manic: ['energetic', 'motivated', 'racing', 'fast', 'excited', 'inspired', 'productive', 'restless', 'hyperactive', 'euphoric', 'grandiose', 'invincible'],
          depressed: ['tired', 'exhausted', 'hopeless', 'sad', 'empty', 'worthless', 'guilty', 'suicidal', 'numb', 'overwhelmed', 'withdrawn'],
          mixed: ['anxious', 'irritable', 'agitated', 'confused', 'angry', 'frustrated', 'restless'],
          sleep: ['sleep', 'insomnia', 'hours', 'awake', 'tired', 'exhausted', 'rest', 'nightmare', 'dream'],
          medication: ['medication', 'pills', 'forgot', 'missed', 'stopped', 'side effects', 'dose', 'therapy'],
          social: ['alone', 'isolated', 'friends', 'family', 'social', 'relationship', 'people', 'avoid'],
          cognitive: ['concentration', 'focus', 'memory', 'thinking', 'decisions', 'confused', 'clarity', 'racing thoughts'],
          triggers: ['stress', 'pressure', 'deadline', 'conflict', 'change', 'loss', 'anniversary', 'holiday'],
          
          // Spanish patterns
          manic_es: ['energético', 'motivado', 'rápido', 'emocionado', 'inspirado', 'productivo', 'inquieto', 'hiperactivo', 'eufórico'],
          depressed_es: ['cansado', 'agotado', 'desesperanzado', 'triste', 'vacío', 'inútil', 'culpable', 'suicida', 'entumecido', 'abrumado'],
          sleep_es: ['sueño', 'insomnio', 'horas', 'despierto', 'cansado', 'descanso', 'pesadilla'],
          
          // French patterns  
          manic_fr: ['énergique', 'motivé', 'rapide', 'excité', 'inspiré', 'productif', 'agité', 'hyperactif', 'euphorique'],
          depressed_fr: ['fatigué', 'épuisé', 'désespéré', 'triste', 'vide', 'inutile', 'coupable', 'suicidaire', 'engourdi', 'débordé'],
          sleep_fr: ['sommeil', 'insomnie', 'heures', 'éveillé', 'fatigué', 'repos', 'cauchemar'],
          
          // German patterns
          manic_de: ['energisch', 'motiviert', 'schnell', 'aufgeregt', 'inspiriert', 'produktiv', 'unruhig', 'hyperaktiv', 'euphorisch'],
          depressed_de: ['müde', 'erschöpft', 'hoffnungslos', 'traurig', 'leer', 'wertlos', 'schuldig', 'selbstmörderisch', 'taub', 'überwältigt'],
          sleep_de: ['schlaf', 'schlaflosigkeit', 'stunden', 'wach', 'müde', 'ruhe', 'albtraum']
        };
        
        const detectPattern = (words: string[]) => words.filter(word => content.includes(word));
        
        // Detect patterns across all languages
        const manicIndicators = [
          ...detectPattern(patterns.manic),
          ...detectPattern(patterns.manic_es || []),
          ...detectPattern(patterns.manic_fr || []),
          ...detectPattern(patterns.manic_de || [])
        ];
        const depressedIndicators = [
          ...detectPattern(patterns.depressed),
          ...detectPattern(patterns.depressed_es || []),
          ...detectPattern(patterns.depressed_fr || []),
          ...detectPattern(patterns.depressed_de || [])
        ];
        const mixedIndicators = detectPattern(patterns.mixed);
        const sleepIndicators = [
          ...detectPattern(patterns.sleep),
          ...detectPattern(patterns.sleep_es || []),
          ...detectPattern(patterns.sleep_fr || []),
          ...detectPattern(patterns.sleep_de || [])
        ];
        const medicationIndicators = detectPattern(patterns.medication);
        const socialIndicators = detectPattern(patterns.social);
        const cognitiveIndicators = detectPattern(patterns.cognitive);
        const triggerIndicators = detectPattern(patterns.triggers);
        
        // Calculate mood score (1-10 scale)
        let moodScore = 5;
        if (manicIndicators.length > 0) moodScore += Math.min(4, manicIndicators.length * 1.5);
        if (depressedIndicators.length > 0) moodScore -= Math.min(4, depressedIndicators.length * 1.5);
        moodScore = Math.max(1, Math.min(10, Math.round(moodScore)));
        
        // Generate detailed patterns
        const analysisPatterns = [];
        
        if (manicIndicators.length >= 2) {
          analysisPatterns.push({
            type: 'warning' as const,
            title: 'Elevated Mood/Energy Indicators',
            description: `Multiple manic-spectrum indicators detected: ${manicIndicators.slice(0, 3).join(', ')}. Monitor for hypomanic or manic episode signs.`,
            confidence: Math.min(95, 65 + (manicIndicators.length * 15))
          });
        }
        
        if (depressedIndicators.length >= 2) {
          analysisPatterns.push({
            type: 'warning' as const,
            title: 'Depressive Mood Indicators',
            description: `Multiple depressive indicators detected: ${depressedIndicators.slice(0, 3).join(', ')}. Consider monitoring for depressive episode development.`,
            confidence: Math.min(95, 65 + (depressedIndicators.length * 15))
          });
        }
        
        if (mixedIndicators.length >= 2 && (manicIndicators.length > 0 || depressedIndicators.length > 0)) {
          analysisPatterns.push({
            type: 'warning' as const,
            title: 'Mixed State Indicators',
            description: `Signs of mixed mood state detected with anxiety/irritability alongside other mood symptoms. Mixed states require careful monitoring.`,
            confidence: 88
          });
        }
        
        if (sleepIndicators.length > 0) {
          analysisPatterns.push({
            type: 'insight' as const,
            title: 'Sleep Pattern Analysis',
            description: `Sleep-related content noted. Sleep disruption is a critical trigger and early warning sign for mood episodes in bipolar disorder.`,
            confidence: 92
          });
        }
        
        if (medicationIndicators.length > 0) {
          analysisPatterns.push({
            type: 'warning' as const,
            title: 'Medication Management',
            description: `Medication-related content detected. Consistent medication adherence is essential for mood stability and episode prevention.`,
            confidence: 90
          });
        }
        
        if (cognitiveIndicators.length > 0) {
          analysisPatterns.push({
            type: 'insight' as const,
            title: 'Cognitive Function Patterns',
            description: `Cognitive symptoms noted (${cognitiveIndicators.slice(0, 2).join(', ')}). Cognitive changes often accompany mood episodes.`,
            confidence: 80
          });
        }
        
        if (triggerIndicators.length > 0) {
          analysisPatterns.push({
            type: 'insight' as const,
            title: 'Potential Triggers Identified',
            description: `Stress/trigger factors mentioned: ${triggerIndicators.slice(0, 2).join(', ')}. Identifying triggers helps with episode prevention.`,
            confidence: 85
          });
        }
        
        if (socialIndicators.some(word => ['alone', 'isolated', 'avoid'].includes(word))) {
          analysisPatterns.push({
            type: 'insight' as const,
            title: 'Social Functioning',
            description: `Social withdrawal or isolation indicators present. Social support is crucial for bipolar disorder management.`,
            confidence: 78
          });
        }
        
        // Generate comprehensive insights
        const allIndicators = [...manicIndicators, ...depressedIndicators, ...mixedIndicators].slice(0, 8);
        const riskFactors = [];
        if (medicationIndicators.length > 0) riskFactors.push('medication_adherence');
        if (sleepIndicators.length > 0) riskFactors.push('sleep_disruption');
        if (triggerIndicators.length > 0) riskFactors.push('stress_triggers');
        if (socialIndicators.some(w => ['alone', 'isolated'].includes(w))) riskFactors.push('social_isolation');
        
        const copingStrategies: string[] = [];
        if (manicIndicators.length > 0) copingStrategies.push('energy_management', 'structured_routine', 'mindfulness_practices');
        if (depressedIndicators.length > 0) copingStrategies.push('behavioral_activation', 'social_connection', 'self_care_routine');
        if (sleepIndicators.length > 0) copingStrategies.push('sleep_hygiene', 'relaxation_techniques');
        if (cognitiveIndicators.length > 0) copingStrategies.push('cognitive_strategies', 'grounding_techniques');
        
        const recommendations = [
          'continue_daily_mood_monitoring',
          'maintain_consistent_medication_schedule',
          'prioritize_regular_sleep_routine'
        ];
        
        if (analysisPatterns.some(p => p.type === 'warning')) {
          recommendations.push('consider_healthcare_provider_consultation');
        }
        if (triggerIndicators.length > 0) {
          recommendations.push('practice_stress_management_techniques');
        }
        if (socialIndicators.length > 0) {
          recommendations.push('engage_social_support_network');
        }
        
        analysis = {
          moodScore,
          moodIndicators: allIndicators,
          patterns: analysisPatterns,
          keywords: entry.content.split(/\s+/).filter(word => word.length > 3 && /^[a-zA-Z]+$/.test(word)).slice(0, 10),
          riskFactors,
          copingStrategies: copingStrategies.filter((item, index) => copingStrategies.indexOf(item) === index).slice(0, 6),
          recommendations: recommendations.filter((item, index) => recommendations.indexOf(item) === index).slice(0, 5)
        };
      }
      
      // Store the insight
      const insight = await storage.createAiInsight({
        entryId: id,
        moodScore: analysis.moodScore,
        moodIndicators: analysis.moodIndicators,
        patterns: analysis.patterns,
        keywords: analysis.keywords,
        riskFactors: analysis.riskFactors,
        copingStrategies: analysis.copingStrategies,
        recommendations: analysis.recommendations,
      });

      // Update entry as analyzed
      await storage.updateJournalEntry(id, { analyzedAt: new Date() });

      res.json(insight);
    } catch (error) {
      console.error("Error analyzing journal entry:", error);
      res.status(500).json({ error: "Failed to analyze journal entry" });
    }
  });

  // Get insights for an entry
  app.get("/api/journal-entries/:id/insights", async (req, res) => {
    try {
      const entryId = parseInt(req.params.id);
      const insights = await storage.getInsightByEntryId(entryId);
      
      if (!insights) {
        return res.status(404).json({ error: "No insights found for this entry" });
      }
      
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  // Get recent insights for dashboard
  app.get("/api/insights/recent", async (req, res) => {
    try {
      const insights = await storage.getRecentInsights(1, 10); // Use userId 1 for development
      res.json(insights);
    } catch (error) {
      console.error("Error fetching recent insights:", error);
      res.status(500).json({ error: "Failed to fetch recent insights" });
    }
  });

  // Analyze food entry for nutritional content
  app.post("/api/analyze-nutrition", async (req, res) => {
    try {
      console.log("Nutrition analysis request received:", req.body);
      const { breakfast, lunch, dinner, snacks, supplements } = req.body;
      
      if (!breakfast && !lunch && !dinner && !snacks) {
        console.log("No meal entries provided");
        return res.status(400).json({ error: "At least one meal entry is required" });
      }
      
      console.log("Calling analyzeFoodEntry with data:", {
        breakfast: breakfast || "",
        lunch: lunch || "",
        dinner: dinner || "",
        snacks: snacks || "",
        supplements: supplements || ""
      });
      
      const analysis = await analyzeFoodEntry({
        breakfast: breakfast || "",
        lunch: lunch || "",
        dinner: dinner || "",
        snacks: snacks || "",
        supplements: supplements || ""
      });
      
      // Save nutrition tracking data to database
      try {
        const macroScore = (analysis as any).macroScore || 5;
        console.log("Saving nutrition data with macroScore:", macroScore);
        console.log("Full analysis object:", analysis);
        
        await storage.saveNutritionTracking(1, { // hardcoded user ID for development
          userId: 1,
          date: new Date().toISOString().split('T')[0],
          totalCalories: analysis.totalCalories,
          fatsPercentage: analysis.macronutrients.fats.percentage.toString(),
          proteinPercentage: analysis.macronutrients.protein.percentage.toString(),
          carbsPercentage: analysis.macronutrients.carbohydrates.percentage.toString(),
          macroScore: macroScore,
          analysis: analysis.analysis
        });
        console.log("Nutrition tracking data saved to database successfully");
      } catch (dbError) {
        console.error("Failed to save nutrition tracking:", dbError);
        console.error("Database error details:", dbError);
      }
      
      console.log("Analysis completed successfully:", analysis);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing nutrition:", error);
      console.error("Error stack:", error.stack);
      res.status(500).json({ 
        error: "Failed to analyze nutritional content", 
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get daily mood tracking data for graphs
  app.get("/api/daily-mood-tracking", async (req, res) => {
    try {
      const { period = "7", type = "mood" } = req.query;
      const days = parseInt(period as string);
      
      // Get entries for the specified period
      const entries = await storage.getRecentJournalEntries(1, 200);
      
      // Calculate cutoff date
      const now = new Date();
      const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      
      // Filter entries by date range
      const filteredEntries = entries.filter(entry => 
        new Date(entry.createdAt) >= cutoffDate
      );
      
      // Group entries by date and calculate daily mood averages
      const dailyData: { [key: string]: { scores: number[], count: number } } = {};
      
      filteredEntries.forEach(entry => {
        if (entry.insights?.moodScore) {
          const dateKey = new Date(entry.createdAt).toISOString().split('T')[0];
          if (!dailyData[dateKey]) {
            dailyData[dateKey] = { scores: [], count: 0 };
          }
          dailyData[dateKey].scores.push(entry.insights.moodScore);
          dailyData[dateKey].count++;
        }
      });
      
      // Create daily mood tracking data
      const trackingData = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateKey = date.toISOString().split('T')[0];
        const dayData = dailyData[dateKey];
        
        if (dayData && dayData.scores.length > 0) {
          const avgScore = dayData.scores.reduce((sum, score) => sum + score, 0) / dayData.scores.length;
          trackingData.push({
            date: dateKey,
            score: Math.round(avgScore * 10) / 10,
            count: dayData.count
          });
        } else {
          trackingData.push({
            date: dateKey,
            score: null,
            count: 0
          });
        }
      }
      
      res.json({
        data: trackingData,
        period: days,
        type
      });
    } catch (error) {
      console.error("Error fetching daily mood tracking:", error);
      res.status(500).json({ error: "Failed to fetch daily mood tracking" });
    }
  });

  // Create checkout session for subscription
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { planType } = req.body;
      
      if (planType === 'free') {
        // Create setup intent for free trial
        const setupIntent = await stripe.setupIntents.create({
          usage: 'off_session',
          payment_method_types: ['card'],
        });
        
        res.json({
          clientSecret: setupIntent.client_secret,
          planType: 'free'
        });
      } else if (planType === 'premium') {
        // Create payment intent for premium subscription
        const paymentIntent = await stripe.paymentIntents.create({
          amount: 299, // $2.99 in cents
          currency: 'usd',
          automatic_payment_methods: {
            enabled: true,
          },
        });
        
        res.json({
          clientSecret: paymentIntent.client_secret,
          planType: 'premium'
        });
      } else {
        res.status(400).json({ error: 'Invalid plan type' });
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  });

  // Save customer information
  app.post("/api/save-customer-info", async (req, res) => {
    try {
      const { name, email, planType } = req.body;
      
      if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
      }
      
      // For development, we'll just log the customer info
      // In production, you would save this to your database
      console.log('Customer registration:', { name, email, planType });
      
      res.json({ success: true, message: 'Customer information saved' });
    } catch (error) {
      console.error('Error saving customer info:', error);
      res.status(500).json({ error: 'Failed to save customer information' });
    }
  });

  // Search journal entries with advanced filters
  app.get("/api/search", requireSubscription, async (req, res) => {
    try {
      const { query, dateFrom, dateTo, topics, showInsights, moodMin, moodMax } = req.query;
      
      let entries = await storage.getRecentJournalEntries(1, 1000); // Get more entries for search
      
      // Filter by search query - check for date patterns first
      if (query && typeof query === 'string') {
        const searchTerm = query.toLowerCase().trim();
        
        // Check if the search term looks like a date (e.g., "june 17", "june 17, 2025", "6/17", etc.)
        const datePatterns = [
          /^(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s*(\d{4}))?$/i,
          /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/,
          /^(\d{1,2})-(\d{1,2})(?:-(\d{2,4}))?$/,
          /^(\d{4})-(\d{1,2})-(\d{1,2})$/
        ];
        
        let isDateSearch = false;
        let targetDate: Date | null = null;
        
        // Try to parse as month + day
        const monthDayMatch = searchTerm.match(/^(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s*(\d{4}))?$/i);
        if (monthDayMatch) {
          const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
          const month = monthNames.indexOf(monthDayMatch[1].toLowerCase());
          const day = parseInt(monthDayMatch[2]);
          const year = monthDayMatch[3] ? parseInt(monthDayMatch[3]) : new Date().getFullYear();
          
          if (month >= 0 && day >= 1 && day <= 31) {
            targetDate = new Date(year, month, day);
            isDateSearch = true;
          }
        }
        
        if (isDateSearch && targetDate) {
          // Filter entries by the specific date
          const targetDateStart = new Date(targetDate);
          targetDateStart.setHours(0, 0, 0, 0);
          const targetDateEnd = new Date(targetDate);
          targetDateEnd.setHours(23, 59, 59, 999);
          
          entries = entries.filter(entry => {
            const entryDate = new Date(entry.createdAt);
            return entryDate >= targetDateStart && entryDate <= targetDateEnd;
          });
        } else {
          // Regular text search
          entries = entries.filter(entry => 
            entry.content.toLowerCase().includes(searchTerm) ||
            (entry.insights && entry.insights.keywords.some(keyword => 
              keyword.toLowerCase().includes(searchTerm)
            ))
          );
        }
      }
      
      // Filter by date range
      if (dateFrom && typeof dateFrom === 'string') {
        const fromDate = new Date(dateFrom);
        entries = entries.filter(entry => new Date(entry.createdAt) >= fromDate);
      }
      
      if (dateTo && typeof dateTo === 'string') {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999); // End of day
        entries = entries.filter(entry => new Date(entry.createdAt) <= toDate);
      }
      
      // Filter by topics
      if (topics && typeof topics === 'string') {
        const topicArray = topics.split(',').map(t => t.trim().toLowerCase());
        entries = entries.filter(entry => 
          entry.insights && entry.insights.keywords.some(keyword =>
            topicArray.some(topic => keyword.toLowerCase().includes(topic))
          )
        );
      }
      
      // Filter by mood range
      if (moodMin && typeof moodMin === 'string') {
        const min = parseInt(moodMin);
        entries = entries.filter(entry => 
          entry.insights && entry.insights.moodScore >= min
        );
      }
      
      if (moodMax && typeof moodMax === 'string') {
        const max = parseInt(moodMax);
        entries = entries.filter(entry => 
          entry.insights && entry.insights.moodScore <= max
        );
      }
      
      // Handle insights display option
      if (showInsights === 'false') {
        entries = entries.map(entry => ({ ...entry, insights: undefined }));
      }
      
      // Sort by date (newest first)
      entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      res.json({
        entries: entries.slice(0, 50), // Limit results
        total: entries.length,
        hasMore: entries.length > 50
      });
    } catch (error) {
      console.error("Error searching entries:", error);
      res.status(500).json({ error: "Failed to search entries" });
    }
  });

  // Get available topics from all insights
  app.get("/api/search/topics", async (req, res) => {
    try {
      const insights = await storage.getRecentInsights(1, 1000);
      const allTopics = new Set<string>();
      
      insights.forEach(insight => {
        insight.keywords.forEach(keyword => {
          // Clean and standardize keywords
          const cleanKeyword = keyword.toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .trim();
          if (cleanKeyword.length > 2) {
            allTopics.add(cleanKeyword);
          }
        });
      });
      
      const topicArray = Array.from(allTopics)
        .sort()
        .slice(0, 50); // Limit to most common topics
      
      res.json(topicArray);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ error: "Failed to fetch topics" });
    }
  });

  // Get mood trends data
  app.get("/api/mood-trends", async (req, res) => {
    try {
      const userId = 1; // Mock user ID since auth is disabled
      const period = req.query.period as string || "30";
      
      // Get all recent entries (no filtering by period at this stage)
      const entries = await storage.getRecentJournalEntries(userId, 1000);
      
      // Get all mood data first
      const allMoodData = entries
        .filter(entry => entry.insights && entry.insights.moodScore > 0)
        .map(entry => ({
          date: entry.createdAt,
          mood: entry.insights!.moodScore,
          patterns: entry.insights!.patterns.length
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort newest first

      // For distribution calculation, keep original 1-10 mood scale
      const moodDistribution = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => ({
        score,
        count: allMoodData.filter(d => d.mood === score).length
      }));

      // Calculate average mood on original 1-10 scale
      const averageMood = allMoodData.length > 0 
        ? allMoodData.reduce((sum, d) => sum + d.mood, 0) / allMoodData.length 
        : 5;

      res.json({
        dailyMoods: allMoodData,
        distribution: moodDistribution,
        averageMood: Math.round(averageMood * 10) / 10,
        totalEntries: allMoodData.length
      });
    } catch (error) {
      console.error("Error fetching mood trends:", error);
      res.status(500).json({ error: "Failed to fetch mood trends" });
    }
  });

  // URL Info helper route for Safari access
  app.get("/url-info", (req, res) => {
    const host = req.get('host');
    const protocol = req.protocol;
    const fullUrl = `${protocol}://${host}`;
    
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
          <title>Journaling Mind Space - The Bipolar Mind - URL Info</title>
          <style>
              body { 
                  font-family: Arial, sans-serif; 
                  padding: 40px; 
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                  text-align: center;
                  min-height: 100vh;
                  margin: 0;
              }
              .info-box {
                  background: rgba(255,255,255,0.2);
                  padding: 30px;
                  border-radius: 15px;
                  margin: 20px auto;
                  max-width: 600px;
                  backdrop-filter: blur(10px);
              }
              .url-display {
                  background: rgba(255,255,255,0.1);
                  padding: 15px;
                  border-radius: 8px;
                  margin: 20px 0;
                  font-family: monospace;
                  font-size: 18px;
                  word-break: break-all;
              }
              button {
                  background: #4CAF50;
                  color: white;
                  border: none;
                  padding: 12px 24px;
                  border-radius: 8px;
                  cursor: pointer;
                  font-size: 16px;
                  margin: 10px;
              }
              button:hover { background: #45a049; }
              .main-link {
                  background: #2196F3;
                  text-decoration: none;
                  color: white;
                  padding: 15px 30px;
                  border-radius: 8px;
                  display: inline-block;
                  margin: 20px;
                  font-size: 18px;
              }
              .main-link:hover { background: #1976D2; }
          </style>
      </head>
      <body>
          <h1>🧠 Journaling Mind Space - The Bipolar Mind</h1>
          <div class="info-box">
              <h2>Your app is running successfully!</h2>
              <p><strong>Copy this URL to open in Safari:</strong></p>
              <div class="url-display" id="url-display">${fullUrl}</div>
              <button onclick="copyUrl()">📋 Copy URL</button>
              <br>
              <a href="${fullUrl}" class="main-link">🚀 Open MindSpace App</a>
              <p><small>Click the link above or copy the URL to your Safari browser</small></p>
          </div>
          <script>
              function copyUrl() {
                  const url = "${fullUrl}";
                  navigator.clipboard.writeText(url).then(() => {
                      alert('URL copied to clipboard! Paste it in Safari to open your app.');
                  }).catch(() => {
                      // Fallback for older browsers
                      const textArea = document.createElement('textarea');
                      textArea.value = url;
                      document.body.appendChild(textArea);
                      textArea.select();
                      document.execCommand('copy');
                      document.body.removeChild(textArea);
                      alert('URL copied to clipboard! Paste it in Safari to open your app.');
                  });
              }
          </script>
      </body>
      </html>
    `);
  });

  // Habit Tracking Endpoints
  app.get("/api/habits/streak", async (req, res) => {
    try {
      const streakData = await storage.getHabitStreakData();
      res.json(streakData);
    } catch (error) {
      console.error("Error fetching habit streak data:", error);
      res.status(500).json({ error: "Failed to fetch habit streak data" });
    }
  });

  app.get("/api/habits/calendar", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ error: "startDate and endDate are required" });
      }
      
      const calendarData = await storage.getHabitCalendarData(
        startDate as string, 
        endDate as string
      );
      res.json(calendarData);
    } catch (error) {
      console.error("Error fetching habit calendar data:", error);
      res.status(500).json({ error: "Failed to fetch habit calendar data" });
    }
  });

  // User Preferences Endpoints
  app.get("/api/preferences", async (req, res) => {
    try {
      const preferences = await storage.getUserPreferences();
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching user preferences:", error);
      res.status(500).json({ error: "Failed to fetch user preferences" });
    }
  });

  app.patch("/api/preferences", async (req, res) => {
    try {
      const updatedPreferences = await storage.updateUserPreferences(req.body);
      res.json(updatedPreferences);
    } catch (error) {
      console.error("Error updating user preferences:", error);
      res.status(400).json({ error: "Failed to update user preferences" });
    }
  });

  // Payment Intent for embedded Stripe Elements
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { plan, amount, trial } = req.body;
      const userId = 1; // Mock user ID since auth is disabled
      
      console.log('Creating payment intent for plan:', plan, 'amount:', amount, 'trial:', trial);
      
      if (plan !== 'premium' && plan !== 'trial') {
        return res.status(400).json({ error: 'Invalid plan for payment intent' });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        console.error('User not found for ID:', userId);
        return res.status(404).json({ error: 'User not found' });
      }

      console.log('Creating Stripe subscription with setup intent for user:', user.email);

      // For trials, we need to create a setup intent (no immediate charge)
      if (plan === 'free' || trial) {
        // Create a setup intent for trial - collects payment method but doesn't charge
        const setupIntent = await stripe.setupIntents.create({
          customer: await createOrGetCustomer(user.email, userId),
          usage: 'off_session',
          metadata: {
            userId: userId.toString(),
            plan: 'trial'
          }
        });

        console.log('Setup intent created for trial:', {
          id: setupIntent.id,
          status: setupIntent.status,
          client_secret: setupIntent.client_secret
        });

        res.json({
          clientSecret: setupIntent.client_secret,
          setupIntentId: setupIntent.id,
          success: true,
          isTrial: true
        });
      } else {
        // Regular premium subscription
        const paymentIntent = await stripe.paymentIntents.create({
          amount: amount || 299, // $2.99 in cents
          currency: 'usd',
          automatic_payment_methods: {
            enabled: true,
          },
          metadata: {
            userId: userId.toString(),
            plan: 'premium'
          },
          receipt_email: user.email,
        });

        console.log('Payment intent created successfully:', {
          id: paymentIntent.id,
          client_secret: paymentIntent.client_secret
        });

        res.json({
          clientSecret: paymentIntent.client_secret,
          success: true
        });
      }
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      res.status(500).json({ 
        error: error.message || 'Failed to create payment intent',
        success: false
      });
    }
  });

  // Create checkout session for 7-day free trial
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const userId = 1; // Mock user ID since auth is disabled
      
      console.log('Creating checkout session for 7-day trial');
      
      const user = await storage.getUser(userId);
      if (!user) {
        console.error('User not found for ID:', userId);
        return res.status(404).json({ error: 'User not found' });
      }

      console.log('Creating Stripe checkout session for user:', user.email);

      // Get the request origin for redirect URLs
      const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;
      console.log('Using origin for redirects:', origin);

      // Create Stripe Checkout Session with 7-day trial
      const sessionConfig = {
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Journaling Mind Space - The Bipolar Mind Premium',
                description: 'Full access to Journaling Mind Space - The Bipolar Mind mental health features',
              },
              unit_amount: 299, // $2.99 in cents
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/subscription`,
        customer_email: user.email,
        metadata: {
          userId: userId.toString(),
          plan: 'trial'
        },
        allow_promotion_codes: true,
        billing_address_collection: 'auto',
        subscription_data: {
          trial_period_days: 7,
          metadata: {
            userId: userId.toString(),
            plan: 'trial'
          }
        },
        automatic_tax: {
          enabled: false,
        },
        ui_mode: 'hosted'
      };
      
      console.log('Creating Stripe session with trial config:', JSON.stringify(sessionConfig, null, 2));
      
      const session = await stripe.checkout.sessions.create(sessionConfig);

      console.log('Stripe session created successfully:', {
        id: session.id,
        url: session.url
      });

      res.json({ 
        success: true, 
        sessionId: session.id,
        url: session.url 
      });
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ 
        error: error.message || 'Failed to create checkout session',
        success: false
      });
    }
  });

  // Subscription Routes
  app.post("/api/create-subscription", async (req, res) => {
    try {
      const { plan } = req.body;
      const userId = 1; // Mock user ID since auth is disabled
      
      console.log('Creating subscription for plan:', plan);
      
      if (plan === 'free') {
        // Set up free trial
        const trialEndDate = new Date();
        trialEndDate.setDate(trialEndDate.getDate() + 7);
        
        await storage.updateSubscriptionStatus(userId, 'trial');
        
        res.json({ 
          success: true, 
          trialEndDate: trialEndDate.toISOString(),
          redirectUrl: '/journal'
        });
        return;
      }

      // Handle premium subscription with Stripe Checkout
      const user = await storage.getUser(userId);
      if (!user) {
        console.error('User not found for ID:', userId);
        return res.status(404).json({ error: 'User not found' });
      }

      console.log('Creating Stripe checkout session for user:', user.email);

      // Get the request origin for redirect URLs
      const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;
      console.log('Using origin for redirects:', origin);

      // Validate Stripe is properly configured
      if (!process.env.STRIPE_SECRET_KEY) {
        console.error('STRIPE_SECRET_KEY not configured');
        return res.status(500).json({ error: 'Stripe not configured' });
      }

      // Create Stripe Checkout Session with enhanced configuration
      const sessionConfig = {
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Journaling Mind Space - The Bipolar Mind Premium',
                description: 'Full access to Journaling Mind Space - The Bipolar Mind mental health features',
              },
              unit_amount: 299, // $2.99 in cents
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/subscription`,
        customer_email: user.email,
        metadata: {
          userId: userId.toString()
        },
        allow_promotion_codes: true,
        billing_address_collection: 'auto',
        // Add these to ensure proper rendering
        automatic_tax: {
          enabled: false,
        },
        // Force embedded mode off to avoid display issues in iframes
        ui_mode: 'hosted'
      };
      
      console.log('Creating Stripe session with config:', JSON.stringify(sessionConfig, null, 2));
      
      const session = await stripe.checkout.sessions.create(sessionConfig);

      console.log('Stripe session created successfully:', {
        id: session.id,
        url: session.url,
        success_url: session.success_url,
        cancel_url: session.cancel_url
      });

      // Ensure we have a valid URL before responding
      if (!session.url) {
        console.error('Stripe session created but no URL returned');
        return res.status(500).json({ 
          error: 'Invalid checkout session created',
          success: false 
        });
      }

      res.json({
        sessionId: session.id,
        url: session.url,
        success: true
      });
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      console.error('Error stack:', error.stack);
      res.status(500).json({ 
        error: error.message || 'Failed to create subscription',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  });

  // Get user subscription status
  app.get("/api/subscription/status", async (req, res) => {
    try {
      // For development mode, always return active subscription
      res.json({
        subscriptionStatus: 'active',
        isTrialActive: false,
        isPremium: true,
        trialEndsAt: null,
      });
    } catch (error) {
      console.error('Error fetching subscription status:', error);
      res.status(500).json({ error: "Failed to fetch subscription status" });
    }
  });



  // Verify subscription success
  app.get("/api/subscription/verify", async (req, res) => {
    try {
      const { session_id } = req.query;
      
      console.log('Verifying subscription with session ID:', session_id);
      
      if (!session_id) {
        return res.status(400).json({ 
          success: false,
          error: "Session ID required" 
        });
      }
      
      // Retrieve the checkout session from Stripe
      const session = await stripe.checkout.sessions.retrieve(session_id as string);
      
      console.log('Retrieved session:', {
        id: session.id,
        payment_status: session.payment_status,
        subscription: session.subscription,
        customer: session.customer,
        metadata: session.metadata
      });
      
      // Validate session integrity
      if (!session.metadata?.userId) {
        return res.status(400).json({
          success: false,
          error: "Invalid session - missing user information"
        });
      }

      const userId = parseInt(session.metadata.userId);
      
      // Handle subscription sessions (both paid and trials)
      if (session.mode === 'subscription') {
        if (session.subscription && session.payment_status === 'paid') {
          // Paid subscription
          await storage.updateSubscriptionStatus(userId, 'active');
          await storage.updateUserStripeInfo(userId, session.customer as string, session.subscription as string);
          
          res.json({ 
            success: true, 
            message: "Welcome to Journaling Mind Space Premium! Your subscription has been activated.",
            isTrial: false,
            isActive: true
          });
        } else if (session.subscription && session.payment_status === 'unpaid') {
          // Trial subscription
          const trialEndDate = new Date();
          trialEndDate.setDate(trialEndDate.getDate() + 7);
          
          await storage.updateSubscriptionStatus(userId, 'trial');
          await storage.updateUserStripeInfo(userId, session.customer as string, session.subscription as string);
          
          res.json({ 
            success: true, 
            message: "🎉 Welcome to Your 7-Day Free Trial! Your premium trial has been activated.",
            isTrial: true,
            isActive: true,
            trialEndDate: trialEndDate.toISOString()
          });
        } else {
          res.status(400).json({ 
            success: false,
            error: "Subscription setup incomplete"
          });
        }
      } else {
        res.status(400).json({ 
          success: false,
          error: "Invalid session type"
        });
      }
    } catch (error: any) {
      console.error('Error verifying subscription:', error);
      res.status(500).json({ 
        success: false,
        error: error.message || 'Failed to verify subscription'
      });
    }
  });

  // Cancel subscription
  app.post("/api/subscription/cancel", async (req, res) => {
    try {
      const userId = 1; // Mock user ID since authentication is disabled
      const user = await storage.getUser(userId);
      
      if (!user || !user.stripeSubscriptionId) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      await stripe.subscriptions.cancel(user.stripeSubscriptionId);
      await storage.updateSubscriptionStatus(userId, "cancelled");

      res.json({ message: "Subscription cancelled successfully" });
    } catch (error: any) {
      console.error('Error cancelling subscription:', error);
      res.status(400).json({ error: error.message });
    }
  });

  // Get nutrition tracking data
  app.get('/api/nutrition-tracking', async (req, res) => {
    try {
      const period = req.query.period as string || '7';
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(period));
      
      console.log('Fetching nutrition data with parameters:', {
        userId: 1,
        startDate: startDate.toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        period
      });
      
      const data = await storage.getNutritionTrackingData(
        1, // hardcoded user ID for development
        startDate.toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      );
      
      console.log('Retrieved nutrition data:', data);
      res.json(data);
    } catch (error) {
      console.error('Error fetching nutrition data:', error);
      res.status(500).json({ message: 'Failed to fetch nutrition data' });
    }
  });

  // Search nutrition entries
  app.get('/api/search-nutrition', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.trim().length === 0) {
        return res.status(400).json({ message: 'Search query is required' });
      }

      const results = await storage.searchNutritionEntries(1, query); // hardcoded user ID for development
      res.json(results);
    } catch (error) {
      console.error('Error searching nutrition entries:', error);
      res.status(500).json({ message: 'Failed to search nutrition entries' });
    }
  });

  // Save medication tracking data
  app.post('/api/medication-tracking', async (req, res) => {
    try {
      const { medicationEntry, date } = req.body;
      
      if (!medicationEntry || !date) {
        return res.status(400).json({ message: 'Missing medication entry or date' });
      }

      // Log the medication entry save (preserve all data including takenDates)
      console.log('Saving medication entry:', {
        date,
        medicationEntry: {
          morningMeds: medicationEntry.morningMeds || [],
          afternoonMeds: medicationEntry.afternoonMeds || [],
          eveningMeds: medicationEntry.eveningMeds || [],
          sideEffects: medicationEntry.sideEffects || '',
          notes: medicationEntry.notes || ''
        }
      });
      
      // Debug: Log takenDates specifically
      console.log('DEBUG - Morning meds takenDates being saved:', 
        medicationEntry.morningMeds?.map((med: any) => ({ name: med.name, takenDates: med.takenDates }))
      );

      // Save to database using storage interface
      const savedEntry = await storage.saveMedicationTracking(1, {
        date,
        medicationEntry,
        sideEffects: medicationEntry.sideEffects || "",
        notes: medicationEntry.notes || ""
      });
      
      console.log("Medication entry saved to database:", savedEntry);
      
      res.json({ 
        message: 'Medication entry saved successfully',
        date,
        saved: true,
        id: savedEntry.id
      });
    } catch (error) {
      console.error('Error saving medication entry:', error);
      res.status(500).json({ message: 'Failed to save medication entry' });
    }
  });

  // Get medication tracking data
  app.get("/api/medication-tracking", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const medicationData = await storage.getMedicationTrackingData(
        1, 
        startDate as string, 
        endDate as string
      );
      
      // Debug: Log the exact structure of what's being returned
      console.log('DEBUG - Medication data being returned to frontend:', 
        JSON.stringify(medicationData, null, 2)
      );
      
      res.json(medicationData);
    } catch (error) {
      console.error("Error fetching medication data:", error);
      res.status(500).json({ message: "Failed to fetch medication data" });
    }
  });

  // Notification preferences API
  app.post("/api/notification-preferences", async (req, res) => {
    try {
      const { notificationsEnabled, reminderTime, reminderFrequency } = req.body;
      
      // Save notification preferences to user preferences
      const preferences = await storage.updateUserPreferences(1, {
        notificationsEnabled,
        notificationTime: reminderTime,
        reminderFrequency
      });
      
      res.json({ 
        message: 'Notification preferences saved successfully',
        preferences 
      });
    } catch (error) {
      console.error('Error saving notification preferences:', error);
      res.status(500).json({ message: 'Failed to save notification preferences' });
    }
  });

  // Get notification preferences
  app.get("/api/notification-preferences", async (req, res) => {
    try {
      const preferences = await storage.getUserPreferences(1);
      
      res.json({
        notificationsEnabled: preferences.notificationsEnabled || false,
        reminderTime: preferences.notificationTime || '09:00',
        reminderFrequency: preferences.reminderFrequency || 'daily'
      });
    } catch (error) {
      console.error('Error fetching notification preferences:', error);
      res.status(500).json({ message: 'Failed to fetch notification preferences' });
    }
  });

  // Sleep tracking endpoints
  app.get("/api/sleep-tracking", async (req, res) => {
    try {
      const { period = '7' } = req.query;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(period as string));
      
      console.log('Fetching sleep tracking data for period:', period);
      
      // Return empty array for now - no sleep tracking data exists yet
      res.json([]);
    } catch (error) {
      console.error('Error fetching sleep tracking data:', error);
      res.status(500).json({ message: 'Failed to fetch sleep tracking data' });
    }
  });

  app.post("/api/sleep-tracking", async (req, res) => {
    try {
      const { date, sleepQuality, sleepHours, bedTime, wakeTime, notes } = req.body;
      
      console.log('Saving sleep tracking data:', {
        date,
        sleepQuality,
        sleepHours,
        bedTime,
        wakeTime,
        notes
      });
      
      // For now, just return success - no database implementation yet
      res.json({ 
        message: 'Sleep tracking data saved successfully',
        date,
        saved: true
      });
    } catch (error) {
      console.error('Error saving sleep tracking data:', error);
      res.status(500).json({ message: 'Failed to save sleep tracking data' });
    }
  });

  // Activity tracking endpoints
  app.get("/api/activity-tracking", async (req, res) => {
    try {
      const { period = '7' } = req.query;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(period as string));
      
      console.log('Fetching activity tracking data for period:', period);
      
      // Return empty array for now - no activity tracking data exists yet
      res.json([]);
    } catch (error) {
      console.error('Error fetching activity tracking data:', error);
      res.status(500).json({ message: 'Failed to fetch activity tracking data' });
    }
  });

  app.post("/api/activity-tracking", async (req, res) => {
    try {
      const { date, activityLevel, exerciseType, duration, outdoorTime, notes } = req.body;
      
      console.log('Saving activity tracking data:', {
        date,
        activityLevel,
        exerciseType,
        duration,
        outdoorTime,
        notes
      });
      
      // For now, just return success - no database implementation yet
      res.json({ 
        message: 'Activity tracking data saved successfully',
        date,
        saved: true
      });
    } catch (error) {
      console.error('Error saving activity tracking data:', error);
      res.status(500).json({ message: 'Failed to save activity tracking data' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
