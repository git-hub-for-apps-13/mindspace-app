// Enhanced text processing for multilingual journal entries
export interface ProcessedText {
  cleanedText: string;
  detectedLanguage: string;
  confidence: number;
  languageMetrics: {
    wordCount: number;
    sentenceCount: number;
    averageWordsPerSentence: number;
    complexityScore: number;
  };
  speechArtifacts: {
    fillerWords: string[];
    repetitions: string[];
    incompleteSegments: string[];
  };
  culturalIndicators: {
    formalityLevel: 'very-informal' | 'informal' | 'neutral' | 'formal' | 'very-formal';
    emotionalExpressiveness: 'low' | 'medium' | 'high';
    directness: 'indirect' | 'mixed' | 'direct';
  };
}

// Common filler words across languages
const FILLER_WORDS = {
  en: ['um', 'uh', 'like', 'you know', 'actually', 'basically', 'literally', 'sort of', 'kind of'],
  es: ['eh', 'este', 'pues', 'o sea', 'bueno', 'entonces', 'como que', 'digamos'],
  fr: ['euh', 'ben', 'alors', 'donc', 'en fait', 'genre', 'tu vois', 'quoi'],
  de: ['äh', 'ähm', 'also', 'ja', 'halt', 'eben', 'sozusagen', 'irgendwie'],
  pt: ['né', 'tipo', 'então', 'assim', 'meio que', 'sabe', 'entende'],
  it: ['ehm', 'allora', 'cioè', 'diciamo', 'praticamente', 'insomma'],
  zh: ['那个', '就是', '然后', '嗯', '这个', '其实'],
  ja: ['えーと', 'あの', 'その', 'まあ', 'ちょっと', 'なんか'],
  ko: ['어', '음', '그', '그런데', '뭔가', '좀'],
  hi: ['अरे', 'यार', 'मतलब', 'वो', 'बस'],
  ar: ['يعني', 'طيب', 'أه', 'إيه', 'كده'],
  ru: ['ну', 'вот', 'короче', 'типа', 'как бы', 'блин']
};

// Language detection patterns
const LANGUAGE_PATTERNS = {
  en: /\b(the|and|or|but|in|on|at|to|for|of|with|by)\b/gi,
  es: /\b(el|la|los|las|y|o|pero|en|con|de|para|por)\b/gi,
  fr: /\b(le|la|les|et|ou|mais|dans|avec|de|pour|par)\b/gi,
  de: /\b(der|die|das|und|oder|aber|in|mit|von|für|durch)\b/gi,
  pt: /\b(o|a|os|as|e|ou|mas|em|com|de|para|por)\b/gi,
  it: /\b(il|la|lo|gli|le|e|o|ma|in|con|di|per|da)\b/gi,
  zh: /[\u4e00-\u9fff]/g,
  ja: /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/g,
  ko: /[\uac00-\ud7af]/g,
  hi: /[\u0900-\u097f]/g,
  ar: /[\u0600-\u06ff]/g,
  ru: /[\u0400-\u04ff]/g
};

export function detectLanguage(text: string): { language: string; confidence: number } {
  const scores: { [key: string]: number } = {};
  const totalLength = text.length;
  
  if (totalLength === 0) return { language: 'en', confidence: 0 };
  
  // Score each language based on pattern matches
  for (const [lang, pattern] of Object.entries(LANGUAGE_PATTERNS)) {
    const matches = text.match(pattern);
    const matchCount = matches ? matches.length : 0;
    scores[lang] = matchCount / totalLength * 100;
  }
  
  // Find the highest scoring language
  const sortedScores = Object.entries(scores).sort(([,a], [,b]) => b - a);
  const [topLang, topScore] = sortedScores[0];
  
  // Calculate confidence based on score difference
  const [, secondScore] = sortedScores[1] || ['', 0];
  const confidence = Math.min(0.95, Math.max(0.1, (topScore - secondScore) / 10));
  
  return {
    language: topScore > 0.5 ? topLang : 'en', // Default to English if no clear match
    confidence
  };
}

export function cleanSpeechArtifacts(text: string, language: string): {
  cleanedText: string;
  artifacts: ProcessedText['speechArtifacts'];
} {
  const fillerWords = FILLER_WORDS[language as keyof typeof FILLER_WORDS] || FILLER_WORDS.en;
  const artifacts: ProcessedText['speechArtifacts'] = {
    fillerWords: [],
    repetitions: [],
    incompleteSegments: []
  };
  
  let cleanedText = text;
  
  // Remove excessive filler words but keep some for natural flow
  for (const filler of fillerWords) {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches && matches.length > 2) {
      artifacts.fillerWords.push(...matches.slice(2)); // Keep first 2, track excess
      cleanedText = cleanedText.replace(regex, (match, offset, string) => {
        const beforeContext = string.slice(Math.max(0, offset - 10), offset);
        const afterContext = string.slice(offset + match.length, offset + match.length + 10);
        // Keep filler if it provides important pause/emphasis context
        if (beforeContext.includes('...') || afterContext.includes('...')) {
          return match;
        }
        return matches.indexOf(match) < 2 ? match : '';
      });
    }
  }
  
  // Detect and clean repetitions
  const words = cleanedText.split(/\s+/);
  const repetitionPattern = /\b(\w+)\s+\1\b/gi;
  const repetitions = text.match(repetitionPattern);
  if (repetitions) {
    artifacts.repetitions = repetitions;
    cleanedText = cleanedText.replace(repetitionPattern, '$1');
  }
  
  // Identify incomplete segments (sentences ending with "and", "but", etc.)
  const incompletePattern = /[.!?]\s+(?:and|but|or|so|because|since|although)\s*$/gi;
  const incompleteMatches = text.match(incompletePattern);
  if (incompleteMatches) {
    artifacts.incompleteSegments = incompleteMatches;
  }
  
  // Clean up extra spaces and normalize punctuation
  cleanedText = cleanedText
    .replace(/\s+/g, ' ')
    .replace(/\s+([.!?])/g, '$1')
    .trim();
  
  return { cleanedText, artifacts };
}

export function analyzeCulturalIndicators(text: string, language: string): ProcessedText['culturalIndicators'] {
  const formalMarkers = {
    en: ['please', 'kindly', 'would you', 'could you', 'thank you', 'sincerely'],
    es: ['por favor', 'le agradezco', 'disculpe', 'con todo respeto'],
    fr: ['s\'il vous plaît', 'je vous prie', 'veuillez', 'avec respect'],
    de: ['bitte', 'danke', 'mit freundlichen grüßen', 'sehr geehrte'],
    pt: ['por favor', 'obrigado', 'com licença', 'respeitosamente'],
    it: ['per favore', 'grazie', 'prego', 'cordialmente'],
  };
  
  const informalMarkers = {
    en: ['gonna', 'wanna', 'gotta', 'yeah', 'nah', 'cool', 'awesome'],
    es: ['va', 'ok', 'súper', 'genial', 'chévere'],
    fr: ['ouais', 'sympa', 'cool', 'génial'],
    de: ['ja', 'nee', 'geil', 'krass', 'cool'],
    pt: ['tá', 'beleza', 'legal', 'massa'],
    it: ['vabbè', 'figo', 'forte', 'dai'],
  };
  
  const emotionalMarkers = {
    high: ['!!!', '???', '😭', '😍', '🔥', 'AMAZING', 'TERRIBLE', 'INCREDIBLE'],
    medium: ['!', '?', 'great', 'awful', 'nice', 'bad'],
    low: ['.', 'okay', 'fine', 'alright']
  };
  
  // Calculate formality
  const formalWords = (formalMarkers[language as keyof typeof formalMarkers] || [])
    .filter(word => text.toLowerCase().includes(word)).length;
  const informalWords = (informalMarkers[language as keyof typeof informalMarkers] || [])
    .filter(word => text.toLowerCase().includes(word)).length;
  
  let formalityLevel: ProcessedText['culturalIndicators']['formalityLevel'];
  if (formalWords > informalWords * 2) formalityLevel = 'very-formal';
  else if (formalWords > informalWords) formalityLevel = 'formal';
  else if (informalWords > formalWords * 2) formalityLevel = 'very-informal';
  else if (informalWords > formalWords) formalityLevel = 'informal';
  else formalityLevel = 'neutral';
  
  // Calculate emotional expressiveness
  const highEmotional = emotionalMarkers.high.filter(marker => text.includes(marker)).length;
  const mediumEmotional = emotionalMarkers.medium.filter(marker => text.includes(marker)).length;
  
  let emotionalExpressiveness: ProcessedText['culturalIndicators']['emotionalExpressiveness'];
  if (highEmotional > 2) emotionalExpressiveness = 'high';
  else if (highEmotional > 0 || mediumEmotional > 3) emotionalExpressiveness = 'medium';
  else emotionalExpressiveness = 'low';
  
  // Calculate directness (based on sentence structure and hedging words)
  const hedgeWords = ['maybe', 'perhaps', 'possibly', 'might', 'could', 'sort of', 'kind of'];
  const hedgeCount = hedgeWords.filter(word => text.toLowerCase().includes(word)).length;
  const directStatements = (text.match(/\. [A-Z]/g) || []).length;
  
  let directness: ProcessedText['culturalIndicators']['directness'];
  if (hedgeCount > directStatements) directness = 'indirect';
  else if (hedgeCount === 0 && directStatements > 2) directness = 'direct';
  else directness = 'mixed';
  
  return {
    formalityLevel,
    emotionalExpressiveness,
    directness
  };
}

export function processMultilingualText(text: string): ProcessedText {
  if (!text || text.trim().length === 0) {
    return {
      cleanedText: '',
      detectedLanguage: 'en',
      confidence: 0,
      languageMetrics: {
        wordCount: 0,
        sentenceCount: 0,
        averageWordsPerSentence: 0,
        complexityScore: 0
      },
      speechArtifacts: {
        fillerWords: [],
        repetitions: [],
        incompleteSegments: []
      },
      culturalIndicators: {
        formalityLevel: 'neutral',
        emotionalExpressiveness: 'low',
        directness: 'mixed'
      }
    };
  }
  
  // Detect language
  const { language, confidence } = detectLanguage(text);
  
  // Clean speech artifacts
  const { cleanedText, artifacts } = cleanSpeechArtifacts(text, language);
  
  // Calculate language metrics
  const words = cleanedText.split(/\s+/).filter(word => word.length > 0);
  const sentences = cleanedText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const averageWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;
  
  // Simple complexity score based on word length and sentence structure
  const averageWordLength = words.reduce((sum, word) => sum + word.length, 0) / wordCount || 0;
  const complexityScore = Math.min(10, (averageWordLength + averageWordsPerSentence) / 2);
  
  // Analyze cultural indicators
  const culturalIndicators = analyzeCulturalIndicators(cleanedText, language);
  
  return {
    cleanedText,
    detectedLanguage: language,
    confidence,
    languageMetrics: {
      wordCount,
      sentenceCount,
      averageWordsPerSentence,
      complexityScore
    },
    speechArtifacts: artifacts,
    culturalIndicators
  };
}