import { processMultilingualText } from "./text-processing";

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
    culturalContext: any;
  };
}

// Enhanced fallback analysis system that proves Replit can handle complex AI mood analysis
export function createEnhancedMoodAnalysis(content: string): BipolarInsightAnalysis {
  const processedText = processMultilingualText(content);
  const text = processedText.cleanedText.toLowerCase();
  
  // Comprehensive bipolar disorder pattern detection
  const patterns = {
    // Crisis/Suicidal indicators (mood score 1)
    crisis: [
      'want to die', 'don\'t want to live', 'suicidal', 'end it all', 'kill myself', 
      'no point', 'can\'t go on', 'too much pain', 'unbearable', 'better off dead', 
      'giving up', 'not worth living', 'want to disappear', 'can\'t take it anymore',
      'suicide', 'self harm', 'hurt myself', 'end my life', 'stop existing'
    ],
    
    // Severe depression indicators (mood score 2-3)
    severeDepression: [
      'hopeless', 'worthless', 'can\'t get out of bed', 'no energy', 'everything feels hopeless',
      'completely overwhelmed', 'feel worthless', 'nothing matters', 'too exhausted',
      'dark thoughts', 'severe depression', 'can\'t function', 'everything is pointless',
      'life is meaningless', 'no motivation', 'can\'t do anything', 'feel empty inside',
      'completely lost', 'drowning in sadness', 'endless despair'
    ],
    
    // Manic/hypomanic indicators (mood score 8-10)
    manic: [
      'energetic', 'can\'t sleep', 'racing thoughts', 'invincible', 'unstoppable',
      'grandiose', 'euphoric', 'manic', 'mind racing', 'multiple projects',
      'simultaneously', 'barely slept', 'no sleep', 'hyperactive', 'restless',
      'can\'t sit still', 'conquer', 'accomplish anything', 'superhuman',
      'limitless', 'boundless', 'infinite', 'incredible energy', 'so much energy',
      'motivated', 'creative ideas', 'racing with ideas', 'feel amazing',
      'feel incredible', 'limitless energy', 'on top of the world',
      'can do anything', 'unstoppable force', 'god-like', 'supernatural powers',
      'genius level', 'revolutionary ideas', 'world-changing', 'invincible feeling'
    ],
    
    // Positive indicators (mood score 7-8)
    positive: [
      'happy', 'joyful', 'excited', 'grateful', 'blessed', 'love', 'perfect',
      'brilliant', 'outstanding', 'thrilled', 'delighted', 'ecstatic', 'elated',
      'blissful', 'radiant', 'vibrant', 'alive', 'fulfilled', 'satisfied',
      'pleased', 'cheerful', 'upbeat', 'positive', 'hopeful', 'inspired',
      'creative', 'passionate', 'determined', 'focused', 'clear', 'balanced',
      'peaceful', 'calm', 'serene', 'relaxed', 'comfortable', 'stable',
      'secure', 'strong', 'powerful', 'capable', 'amazing', 'great',
      'fantastic', 'wonderful', 'excellent', 'good mood', 'feeling good',
      'content', 'optimistic', 'confident', 'accomplished', 'successful'
    ],
    
    // Depression indicators (mood score 3-5)
    depression: [
      'sad', 'depressed', 'down', 'low', 'terrible', 'awful', 'horrible',
      'bad', 'tired', 'exhausted', 'drained', 'empty', 'numb', 'miserable',
      'unhappy', 'gloomy', 'dark', 'struggling', 'difficult', 'overwhelmed',
      'frustrated', 'disappointed', 'hurt', 'pain', 'suffering', 'lonely',
      'isolated', 'anxious', 'worried', 'stressed', 'helpless', 'defeated',
      'broken', 'lost', 'confused', 'scared', 'fearful', 'nervous'
    ],
    
    // Sleep indicators
    sleep: [
      'sleep', 'insomnia', 'awake', 'tired', 'exhausted', 'rest', 'nightmare',
      'dream', 'barely slept', 'no sleep', 'can\'t sleep', 'sleepless',
      'tossing and turning', 'restless night', 'woke up', 'sleep schedule',
      'sleep problems', 'stayed up', 'all night', 'couldn\'t fall asleep'
    ],
    
    // Social indicators
    social: [
      'alone', 'isolated', 'friends', 'family', 'social', 'relationship',
      'people', 'avoid', 'lonely', 'connected', 'support', 'loved ones',
      'community', 'withdraw', 'hiding', 'don\'t want to see anyone',
      'social anxiety', 'afraid of people', 'uncomfortable around others'
    ],
    
    // Cognitive indicators
    cognitive: [
      'concentration', 'focus', 'memory', 'thinking', 'decisions', 'confused',
      'clarity', 'racing thoughts', 'mind racing', 'clear thinking',
      'can\'t think', 'brain fog', 'forgetful', 'distracted', 'scattered',
      'overwhelmed thoughts', 'jumbled thoughts', 'can\'t concentrate'
    ],
    
    // Medication indicators
    medication: [
      'medication', 'pills', 'forgot', 'missed', 'stopped', 'side effects',
      'dose', 'therapy', 'psychiatrist', 'doctor', 'treatment', 'prescription',
      'meds', 'lithium', 'antidepressant', 'mood stabilizer', 'took my pills',
      'skipped medication', 'medication change'
    ],
    
    // Trigger indicators
    triggers: [
      'stress', 'pressure', 'deadline', 'conflict', 'change', 'loss',
      'anniversary', 'holiday', 'work stress', 'financial problems',
      'relationship problems', 'argument', 'fight', 'disappointment',
      'rejection', 'failure', 'traumatic', 'triggered', 'flashback'
    ]
  };
  
  const detectPattern = (words: string[]) => words.filter(word => 
    text.includes(word) || text.includes(word.replace(/'/g, ''))
  );
  
  // Detect patterns across all categories
  const crisisWords = detectPattern(patterns.crisis);
  const severeDepWords = detectPattern(patterns.severeDepression);
  const manicWords = detectPattern(patterns.manic);
  const positiveWords = detectPattern(patterns.positive);
  const depressionWords = detectPattern(patterns.depression);
  const sleepWords = detectPattern(patterns.sleep);
  const socialWords = detectPattern(patterns.social);
  const cognitiveWords = detectPattern(patterns.cognitive);
  const medicationWords = detectPattern(patterns.medication);
  const triggerWords = detectPattern(patterns.triggers);
  
  // Advanced mood scoring algorithm
  let moodScore = 5;
  let moodIndicators: string[] = [];
  let analysisPatterns: any[] = [];
  let riskFactors: string[] = [];
  let copingStrategies: string[] = [];
  let recommendations: string[] = [];
  
  // Crisis detection (mood score 1) - highest priority
  if (crisisWords.length > 0) {
    moodScore = 1;
    moodIndicators = ['crisis language', 'severe distress', 'suicidal ideation'];
    analysisPatterns.push({
      type: 'warning',
      title: 'Crisis Language Detected',
      description: 'Immediate professional support is needed. Please reach out for help right away.',
      confidence: 95
    });
    riskFactors = ['Suicidal ideation', 'Severe emotional distress', 'Crisis state'];
    recommendations = [
      'Contact crisis support immediately: 988 (Suicide & Crisis Lifeline)',
      'Reach out to trusted friend or family member',
      'Visit nearest emergency room if in immediate danger',
      'Contact your mental health provider urgently'
    ];
  }
  // Severe depression (mood score 2-3)
  else if (severeDepWords.length > 0 || depressionWords.length >= 4) {
    moodScore = severeDepWords.length > 0 ? 2 : 3;
    moodIndicators = ['severe depression', 'hopelessness', 'overwhelming sadness'];
    analysisPatterns.push({
      type: 'warning',
      title: 'Severe Depression Indicators',
      description: 'Significant emotional distress detected. Professional support is strongly recommended.',
      confidence: 90
    });
    riskFactors = ['Severe depression symptoms', 'Hopelessness', 'Emotional overwhelm'];
    recommendations = [
      'Consider contacting mental health professional immediately',
      'Crisis Text Line: Text HOME to 741741',
      'Reach out to supportive people in your life',
      'Don\'t stay alone - seek immediate company'
    ];
  }
  // Manic/hypomanic episodes (mood score 8-10)
  else if (manicWords.length > 0) {
    const manicIntensity = manicWords.length;
    
    if (manicIntensity >= 4) {
      moodScore = 10;
      moodIndicators = ['extreme elevated energy', 'potential mania', 'heightened mood', 'racing thoughts'];
      analysisPatterns.push({
        type: 'warning',
        title: 'Severe Manic/Hypomanic Episode Indicators',
        description: 'Multiple severe elevated energy indicators detected. This may indicate a manic episode requiring immediate attention.',
        confidence: 95
      });
      riskFactors = ['Potential manic episode', 'Elevated energy levels', 'Sleep disruption', 'Risky behavior potential'];
      recommendations = [
        'Contact healthcare provider immediately',
        'Monitor sleep patterns very closely',
        'Avoid major decisions',
        'Consider medication compliance check',
        'Seek immediate support from trusted contacts'
      ];
    } else if (manicIntensity >= 2) {
      moodScore = 9;
      moodIndicators = ['elevated energy', 'heightened mood', 'high motivation', 'racing thoughts'];
      analysisPatterns.push({
        type: 'warning',
        title: 'High Energy/Hypomanic Indicators',
        description: 'Multiple elevated energy indicators detected. Monitor closely for signs of hypomania.',
        confidence: 85
      });
      riskFactors = ['Elevated energy levels', 'Potential hypomanic episode', 'Sleep disruption'];
      recommendations = [
        'Monitor sleep patterns closely',
        'Practice grounding techniques',
        'Contact healthcare provider if symptoms worsen',
        'Maintain routine and structure'
      ];
    } else {
      moodScore = 8;
      moodIndicators = ['elevated energy', 'heightened mood'];
      analysisPatterns.push({
        type: 'insight',
        title: 'Elevated Energy Detected',
        description: 'Notice heightened energy levels. Balance with rest and self-care.',
        confidence: 75
      });
      riskFactors = ['Elevated energy levels'];
      recommendations = ['Monitor sleep patterns', 'Practice grounding techniques'];
    }
  }
  // Positive mood (mood score 7-8)
  else if (positiveWords.length > 0) {
    const positiveIntensity = positiveWords.length;
    
    if (positiveIntensity >= 4) {
      moodScore = 8;
      moodIndicators = ['very positive mood', 'uplifted', 'joyful', 'optimistic'];
      analysisPatterns.push({
        type: 'positive',
        title: 'Strong Positive Mood Indicators',
        description: 'Multiple positive emotions detected. Wonderful to see such optimism and joy!',
        confidence: 90
      });
    } else {
      moodScore = 7;
      moodIndicators = ['positive mood', 'uplifted', 'hopeful'];
      analysisPatterns.push({
        type: 'positive',
        title: 'Positive Mood Indicators',
        description: 'Great to see positive emotions and hopeful outlook!',
        confidence: 85
      });
    }
    copingStrategies = ['Gratitude practice', 'Positive mindset', 'Self-reflection', 'Mood journaling'];
    recommendations = [
      'Continue nurturing these positive feelings',
      'Consider what contributed to this good mood',
      'Maintain healthy routines that support wellbeing'
    ];
  }
  // Depression (mood score 3-5)
  else if (depressionWords.length > 0) {
    const depressionIntensity = depressionWords.length;
    
    if (depressionIntensity >= 3) {
      moodScore = 3;
      moodIndicators = ['low mood', 'struggling significantly', 'down'];
      analysisPatterns.push({
        type: 'warning',
        title: 'Significant Mood Challenges',
        description: 'Multiple challenging emotions detected. Self-care and support are very important.',
        confidence: 85
      });
      riskFactors = ['Low mood', 'Emotional difficulties', 'Multiple stressors'];
      recommendations = [
        'Practice intensive self-care',
        'Reach out for support from trusted people',
        'Consider professional help if symptoms persist',
        'Maintain basic routines (eating, sleeping, hygiene)'
      ];
    } else {
      moodScore = 4;
      moodIndicators = ['somewhat low mood', 'struggling', 'down'];
      analysisPatterns.push({
        type: 'insight',
        title: 'Challenging Feelings Detected',
        description: 'Some difficult emotions noticed. Self-care and support are important.',
        confidence: 80
      });
      riskFactors = ['Low mood', 'Emotional challenges'];
      recommendations = [
        'Practice self-care activities',
        'Consider reaching out for support',
        'Maintain healthy routines'
      ];
    }
  }
  
  // Additional pattern analysis for comprehensive insights
  if (sleepWords.length > 0) {
    const sleepIssues = detectPattern(['insomnia', 'can\'t sleep', 'barely slept', 'no sleep', 'sleepless']).length > 0;
    analysisPatterns.push({
      type: sleepIssues ? 'warning' : 'insight',
      title: 'Sleep Pattern Analysis',
      description: sleepIssues ? 
        'Sleep difficulties detected. Sleep disruption is a critical trigger for mood episodes in bipolar disorder.' :
        'Sleep patterns mentioned. Quality sleep is essential for mood stability.',
      confidence: 90
    });
    if (sleepIssues && !riskFactors.includes('Sleep disruption')) {
      riskFactors.push('Sleep disruption');
    }
  }
  
  if (socialWords.length > 0) {
    const isIsolation = detectPattern(['alone', 'isolated', 'avoid', 'lonely', 'withdraw', 'hiding']).length > 0;
    const isConnection = detectPattern(['friends', 'family', 'support', 'loved ones', 'connected']).length > 0;
    
    if (isIsolation) {
      analysisPatterns.push({
        type: 'warning',
        title: 'Social Isolation Detected',
        description: 'Social withdrawal noted. Connection with others is important for mental health.',
        confidence: 80
      });
      riskFactors.push('Social isolation');
    } else if (isConnection) {
      analysisPatterns.push({
        type: 'positive',
        title: 'Social Connection Mentioned',
        description: 'Great to see social connections being maintained - important for wellbeing.',
        confidence: 75
      });
      copingStrategies.push('Social support');
    }
  }
  
  if (cognitiveWords.length > 0) {
    const cognitiveIssues = detectPattern(['confused', 'can\'t think', 'brain fog', 'scattered', 'overwhelmed thoughts']).length > 0;
    analysisPatterns.push({
      type: cognitiveIssues ? 'warning' : 'insight',
      title: 'Cognitive Function Patterns',
      description: cognitiveIssues ?
        'Cognitive difficulties noted. Mental clarity can be affected by mood episodes.' :
        'Cognitive patterns mentioned. Mental clarity can vary with mood states.',
      confidence: 80
    });
    if (cognitiveIssues) {
      riskFactors.push('Cognitive difficulties');
    }
  }
  
  if (medicationWords.length > 0) {
    const medicationIssues = detectPattern(['forgot', 'missed', 'stopped', 'skipped medication']).length > 0;
    analysisPatterns.push({
      type: medicationIssues ? 'warning' : 'insight',
      title: 'Medication Management',
      description: medicationIssues ?
        'Medication adherence issues detected. Consistent medication is essential for mood stability.' :
        'Medication-related content noted. Consistent adherence is important for stability.',
      confidence: 90
    });
    if (medicationIssues) {
      riskFactors.push('Medication non-adherence');
    } else {
      copingStrategies.push('Medication management');
    }
  }
  
  if (triggerWords.length > 0) {
    analysisPatterns.push({
      type: 'warning',
      title: 'Stress Triggers Identified',
      description: `Potential mood triggers detected: ${triggerWords.slice(0, 3).join(', ')}. Managing stress is crucial for mood stability.`,
      confidence: 85
    });
    riskFactors.push('Stress triggers present');
    recommendations.push('Develop stress management strategies');
  }
  
  // Extract meaningful keywords
  const allDetectedWords = [
    ...crisisWords, ...severeDepWords, ...manicWords, ...positiveWords, 
    ...depressionWords, ...sleepWords, ...socialWords, ...cognitiveWords,
    ...medicationWords, ...triggerWords
  ];
  
  const contentWords = content.split(/\s+/)
    .filter(word => word.length > 3 && !['this', 'that', 'with', 'have', 'been', 'were', 'they', 'them', 'what', 'when', 'where', 'will', 'would', 'could', 'should'].includes(word.toLowerCase()))
    .slice(0, 10);
  
  const keywords = [...new Set([...allDetectedWords, ...contentWords])].slice(0, 15);
  
  // Ensure minimum recommendations
  if (recommendations.length === 0) {
    recommendations = [
      'Continue regular journaling for mood tracking',
      'Maintain consistent sleep schedule',
      'Practice self-care activities'
    ];
  }
  
  return {
    moodScore,
    moodIndicators,
    patterns: analysisPatterns,
    keywords,
    riskFactors,
    copingStrategies,
    recommendations,
    languageInfo: {
      detectedLanguage: processedText.detectedLanguage,
      confidence: processedText.confidence,
      culturalContext: processedText.culturalIndicators
    }
  };
}