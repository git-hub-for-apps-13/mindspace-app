// Voice-to-text processing utilities for mental health journaling
export interface ProcessedVoiceInput {
  cleanedText: string;
  emotionalIndicators: string[];
  moodKeywords: string[];
  confidenceScore: number;
  speechPatterns: {
    speakingPace: 'slow' | 'normal' | 'fast';
    repetitiveWords: string[];
    fillerWords: number;
    sentenceStructure: 'fragmented' | 'normal' | 'complex';
  };
}

export function processVoiceTranscription(
  rawText: string, 
  confidence: number
): ProcessedVoiceInput {
  const text = rawText.toLowerCase().trim();
  
  // Mental health and bipolar-specific keywords
  const moodKeywords = [
    'energetic', 'excited', 'motivated', 'racing', 'fast', 'manic', 'high',
    'tired', 'exhausted', 'low', 'depressed', 'sad', 'empty', 'numb',
    'anxious', 'worried', 'stressed', 'overwhelmed', 'panic',
    'stable', 'balanced', 'calm', 'peaceful', 'centered',
    'irritable', 'angry', 'frustrated', 'agitated', 'restless'
  ];

  const emotionalIndicators = [
    'feel', 'feeling', 'emotions', 'mood', 'mental', 'thoughts',
    'crying', 'laughing', 'happy', 'hopeful', 'hopeless',
    'worthless', 'confident', 'insecure', 'lonely', 'connected'
  ];

  const medicationKeywords = [
    'medication', 'meds', 'pills', 'therapy', 'therapist',
    'doctor', 'psychiatrist', 'treatment', 'prescription'
  ];

  const sleepKeywords = [
    'sleep', 'sleeping', 'tired', 'insomnia', 'awake',
    'hours', 'rest', 'bed', 'dreams', 'nightmares'
  ];

  // Detect found keywords
  const foundMoodKeywords = moodKeywords.filter(keyword => 
    text.includes(keyword)
  );

  const foundEmotionalIndicators = emotionalIndicators.filter(indicator => 
    text.includes(indicator)
  );

  // Analyze speech patterns from transcription
  const words = text.split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  // Detect filler words
  const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'well'];
  const fillerCount = fillerWords.reduce((count, filler) => {
    const matches = text.match(new RegExp(`\\b${filler}\\b`, 'g'));
    return count + (matches ? matches.length : 0);
  }, 0);

  // Detect repetitive words (potential sign of racing thoughts or anxiety)
  const wordFreq: Record<string, number> = {};
  words.forEach(word => {
    if (word.length > 3) { // Only count meaningful words
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    }
  });
  
  const repetitiveWords = Object.entries(wordFreq)
    .filter(([word, count]) => count > 2)
    .map(([word]) => word);

  // Analyze speaking pace (based on word density and filler words)
  const avgWordsPerSentence = words.length / Math.max(sentences.length, 1);
  let speakingPace: 'slow' | 'normal' | 'fast' = 'normal';
  
  if (avgWordsPerSentence > 15 || repetitiveWords.length > 3) {
    speakingPace = 'fast';
  } else if (avgWordsPerSentence < 5 || fillerCount > words.length * 0.1) {
    speakingPace = 'slow';
  }

  // Analyze sentence structure
  let sentenceStructure: 'fragmented' | 'normal' | 'complex' = 'normal';
  
  if (sentences.some(s => s.trim().split(/\s+/).length > 25)) {
    sentenceStructure = 'complex';
  } else if (sentences.some(s => s.trim().split(/\s+/).length < 3)) {
    sentenceStructure = 'fragmented';
  }

  // Clean up the text for better readability
  const cleanedText = rawText
    // Fix common speech-to-text errors
    .replace(/\s+/g, ' ')
    .replace(/([.!?])\s*([a-z])/g, (match, punct, letter) => 
      punct + ' ' + letter.toUpperCase())
    .replace(/^([a-z])/, (match, letter) => letter.toUpperCase())
    // Add periods to sentences that end abruptly
    .replace(/([^.!?])\s*$/g, '$1.')
    .trim();

  return {
    cleanedText,
    emotionalIndicators: foundEmotionalIndicators,
    moodKeywords: foundMoodKeywords,
    confidenceScore: confidence,
    speechPatterns: {
      speakingPace,
      repetitiveWords,
      fillerWords: fillerCount,
      sentenceStructure
    }
  };
}

export function generateVoiceInsights(processed: ProcessedVoiceInput): string[] {
  const insights: string[] = [];
  
  if (processed.speechPatterns.speakingPace === 'fast') {
    insights.push('Speech pattern suggests elevated energy or racing thoughts');
  }
  
  if (processed.speechPatterns.speakingPace === 'slow') {
    insights.push('Speech pattern may indicate low energy or depression');
  }
  
  if (processed.speechPatterns.repetitiveWords.length > 2) {
    insights.push('Repetitive language patterns detected, may indicate anxiety or obsessive thoughts');
  }
  
  if (processed.speechPatterns.fillerWords > 10) {
    insights.push('High use of filler words may suggest uncertainty or anxiety');
  }
  
  if (processed.moodKeywords.some(k => ['racing', 'fast', 'energetic', 'manic'].includes(k))) {
    insights.push('Language suggests possible hypomanic or manic episode indicators');
  }
  
  if (processed.moodKeywords.some(k => ['depressed', 'low', 'sad', 'empty'].includes(k))) {
    insights.push('Language suggests possible depressive episode indicators');
  }
  
  if (processed.confidenceScore < 70) {
    insights.push('Lower transcription confidence may indicate unclear speech or audio issues');
  }
  
  return insights;
}