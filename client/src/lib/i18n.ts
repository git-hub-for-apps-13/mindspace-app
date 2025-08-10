// Internationalization system for Mind Space
export interface TranslationStrings {
  // Navigation
  'nav.journal': string;
  'nav.summary': string;
  'nav.habits': string;
  'nav.moodTracking': string;
  'nav.inspiration': string;

  // Landing Page
  'landing.title': string;
  'landing.subtitle': string;
  'landing.getStarted': string;
  'landing.login': string;
  'landing.alreadyAccount': string;
  'landing.voiceJournaling.title': string;
  'landing.voiceJournaling.description': string;
  'landing.habitBuilding.title': string;
  'landing.habitBuilding.description': string;
  'landing.dbtGoalSetting.title': string;
  'landing.dbtGoalSetting.description': string;
  'landing.dataTracking.title': string;
  'landing.dataTracking.description': string;
  'landing.crisisDetection.title': string;
  'landing.crisisDetection.description': string;
  'landing.encouragement.title': string;
  'landing.encouragement.description': string;
  'landing.shareableReports.title': string;
  'landing.shareableReports.description': string;
  'landing.multilingualSupport.title': string;
  'landing.multilingualSupport.description': string;

  // Journal Page
  'journal.title': string;
  'journal.voiceRecording': string;
  'journal.textEntry': string;
  'journal.saveDraft': string;
  'journal.analyzeEntry': string;
  'journal.howFeeling': string;
  'journal.supportResources': string;
  'journal.moodFromJournaling': string;
  'journal.excellent': string;

  // Notification Preferences
  'notificationPreferences': string;
  'dailyReminders': string;
  'dailyRemindersDesc': string;
  'reminderTime': string;
  'reminderFrequency': string;
  'daily': string;
  'weekdaysOnly': string;
  'custom': string;
  'testNotification': string;
  'saving': string;
  'savePreferences': string;

  // Summary Page
  'summary.title': string;
  'summary.subtitle': string;
  'summary.patientName': string;
  'summary.patientNamePlaceholder': string;
  'summary.patientNameHelp': string;

  // Habits Page
  'habits.title': string;
  'habits.foodTracking': string;
  'habits.medicationTracking': string;
  'habits.exerciseTracking': string;

  // Crisis Support Page
  'crisis.title': string;
  'crisis.emergency': string;
  'crisis.supportLines': string;
  'crisis.nonEmergency': string;
  'crisis.friendFamily': string;
  'crisis.preventionTools': string;

  // Language Selection Page
  'language.title': string;
  'language.description': string;
  'language.currentSelection': string;
  'language.apply': string;
  'language.cancel': string;
  'language.note': string;

  // Common
  'common.backToHome': string;
  'common.home': string;
  'common.cancel': string;
  'common.save': string;
  'common.loading': string;
}

export const translations: Record<string, TranslationStrings> = {
  en: {
    // Navigation
    'nav.journal': 'Daily Journal',
    'nav.summary': 'Shareable Reports',
    'nav.habits': 'Daily Habits',
    'nav.moodTracking': 'Mood Pattern Tracking',
    'nav.inspiration': 'Inspiration',

    // Landing Page
    'landing.title': 'Track Your Moods, Build Resilience, Reclaim Control',
    'landing.subtitle': 'The trusted bipolar therapy app helping you find hope, stability, and clarity through intelligent mood tracking, medication management, and therapeutic journaling designed specifically for the bipolar community',
    'landing.getStarted': 'Get Started Here',
    'landing.login': 'Log In',
    'landing.alreadyAccount': 'Already have an account?',
    'landing.voiceJournaling.title': 'Text & Voice-to-Text Journaling',
    'landing.voiceJournaling.description': 'Express yourself through writing or voice recording in 20+ languages',
    'landing.habitBuilding.title': 'Habit Building',
    'landing.habitBuilding.description': 'Track your food, medicine, sleep, and exercise habits',
    'landing.dbtGoalSetting.title': 'DBT & Goal Setting',
    'landing.dbtGoalSetting.description': 'Dialectical behavior therapy tools and structured goal achievement frameworks',
    'landing.dataTracking.title': 'Comprehensive Data Tracking',
    'landing.dataTracking.description': 'Vizualize and graph your mood and habit data in one place',
    'landing.crisisDetection.title': 'Crisis Support',
    'landing.crisisDetection.description': 'Immediate support resources when you need them most - steps to take immediately',
    'landing.encouragement.title': 'Encouragement and Inspiration',
    'landing.encouragement.description': 'Daily inspirational quotes and motivational content to uplift your spirit',
    'landing.shareableReports.title': 'Shareable Reports',
    'landing.shareableReports.description': 'Generate reports for healthcare providers with privacy controls',
    'landing.multilingualSupport.title': 'Multilingual Support',
    'landing.multilingualSupport.description': 'Supports 20+ languages with cultural sensitivity in analysis',

    // Journal Page
    'journal.title': 'Daily Journal',
    'journal.voiceRecording': 'Voice Recording',
    'journal.textEntry': 'Text Entry',
    'journal.saveDraft': 'Save Draft',
    'journal.analyzeEntry': 'Analyze Entry',
    'journal.howFeeling': 'How You\'re Feeling',
    'journal.supportResources': 'Support Resources',
    'journal.moodFromJournaling': 'Mood from Journaling',
    'journal.excellent': 'Excellent',

    // Notification Preferences
    'notificationPreferences': 'Notification Preferences',
    'dailyReminders': 'Daily Reminders',
    'dailyRemindersDesc': 'Get reminders to journal and track your mood',
    'reminderTime': 'Reminder Time',
    'reminderFrequency': 'Reminder Frequency',
    'daily': 'Daily',
    'weekdaysOnly': 'Weekdays Only',
    'custom': 'Custom',
    'testNotification': 'Test Notification',
    'saving': 'Saving...',
    'savePreferences': 'Save Preferences',

    // Summary Page
    'summary.title': 'Shareable Reports: Summary & Insights',
    'summary.subtitle': 'View your mental health patterns, trends, and analytics over time. Gather information that is shareable with your health care providers.',
    'summary.patientName': 'Patient Name',
    'summary.patientNamePlaceholder': 'Enter your full name',
    'summary.patientNameHelp': 'This helps healthcare providers identify your report',

    // Habits Page
    'habits.title': 'Daily Habits',
    'habits.foodTracking': 'Food Intake & Dietary Tracking',
    'habits.medicationTracking': 'Medications Tracking',
    'habits.exerciseTracking': 'Exercise, Activity & Outside Engagement',

    // Crisis Support Page
    'crisis.title': 'Mental Health Crisis Support',
    'crisis.emergency': 'If it\'s an emergency:',
    'crisis.supportLines': 'Crisis Support Lines (U.S.):',
    'crisis.nonEmergency': 'If it\'s not an emergency but still serious:',
    'crisis.friendFamily': 'What a friend/family member can do:',
    'crisis.preventionTools': 'Other tools to have in place:',

    // Language Selection Page
    'language.title': 'Choose Your Language',
    'language.description': 'Select your preferred language for the MindSpace application. Our AI analysis and interface will adapt to provide culturally sensitive support in your chosen language.',
    'language.currentSelection': 'Current Selection',
    'language.apply': 'Apply Language Settings',
    'language.cancel': 'Cancel',
    'language.note': 'Language selection affects the entire application interface, AI analysis responses, and cultural sensitivity features. Your journal entries can be written in any language regardless of this setting.',

    // Common
    'common.backToHome': 'Back to Home',
    'common.home': 'Home',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.loading': 'Loading...',
  },

  es: {
    // Navigation
    'nav.journal': 'Diario Personal',
    'nav.summary': 'Informes Compartibles',
    'nav.habits': 'Hábitos Diarios',
    'nav.moodTracking': 'Seguimiento del Estado de Ánimo',
    'nav.inspiration': 'Inspiración',

    // Landing Page
    'landing.title': 'Journaling de Pensamientos y Estados de Ánimo: Una Brújula Bipolar',
    'landing.subtitle': 'Journaling de salud mental impulsado por IA diseñado específicamente para el manejo del trastorno bipolar',
    'landing.getStarted': 'Comenzar Aquí',
    'landing.login': 'Iniciar Sesión',
    'landing.alreadyAccount': '¿Ya tienes una cuenta?',
    'landing.voiceJournaling.title': 'Journaling de Texto y Voz-a-Texto',
    'landing.voiceJournaling.description': 'Exprésate a través de escritura o grabación de voz en más de 20 idiomas',
    'landing.habitBuilding.title': 'Construcción de Hábitos',
    'landing.habitBuilding.description': 'Rastrea comida, medicina, sueño, hábitos de ejercicio',
    'landing.dbtGoalSetting.title': 'DBT y Establecimiento de Metas',
    'landing.dbtGoalSetting.description': 'Herramientas de terapia dialéctica conductual y marcos estructurados para lograr metas',
    'landing.dataTracking.title': 'Seguimiento Integral de Datos',
    'landing.dataTracking.description': 'Visualiza y grafica tus datos de estado de ánimo y hábitos en un solo lugar',
    'landing.crisisDetection.title': 'Apoyo en Crisis',
    'landing.crisisDetection.description': 'Recursos de apoyo inmediatos cuando más los necesites - pasos a tomar inmediatamente',
    'landing.encouragement.title': 'Aliento e Inspiración',
    'landing.encouragement.description': 'Citas inspiradoras diarias y contenido motivacional para elevar tu espíritu',
    'landing.shareableReports.title': 'Informes Compartibles',
    'landing.shareableReports.description': 'Genera informes para proveedores de atención médica con controles de privacidad',
    'landing.multilingualSupport.title': 'Soporte Multilingüe',
    'landing.multilingualSupport.description': 'Soporta más de 20 idiomas con sensibilidad cultural en el análisis',

    // Journal Page
    'journal.title': 'Diario Personal',
    'journal.voiceRecording': 'Grabación de Voz',
    'journal.textEntry': 'Entrada de Texto',
    'journal.saveDraft': 'Guardar Borrador',
    'journal.analyzeEntry': 'Analizar Entrada',
    'journal.howFeeling': 'Cómo Te Sientes',
    'journal.supportResources': 'Recursos de Apoyo',
    'journal.moodFromJournaling': 'Estado de Ánimo del Journaling',
    'journal.excellent': 'Excelente',

    // Notification Preferences
    'notificationPreferences': 'Preferencias de Notificación',
    'dailyReminders': 'Recordatorios Diarios',
    'dailyRemindersDesc': 'Recibe recordatorios para escribir en el diario y seguir tu estado de ánimo',
    'reminderTime': 'Hora del Recordatorio',
    'reminderFrequency': 'Frecuencia del Recordatorio',
    'daily': 'Diario',
    'weekdaysOnly': 'Solo Días de Semana',
    'custom': 'Personalizado',
    'testNotification': 'Probar Notificación',
    'saving': 'Guardando...',
    'savePreferences': 'Guardar Preferencias',

    // Summary Page
    'summary.title': 'Informes Compartibles: Resumen e Insights',
    'summary.subtitle': 'Ve tus patrones de salud mental, tendencias y análisis a lo largo del tiempo. Reúne información que se puede compartir con tus proveedores de atención médica.',
    'summary.patientName': 'Nombre del Paciente',
    'summary.patientNamePlaceholder': 'Ingresa tu nombre completo',
    'summary.patientNameHelp': 'Esto ayuda a los proveedores de atención médica a identificar tu informe',

    // Habits Page
    'habits.title': 'Hábitos Diarios',
    'habits.foodTracking': 'Seguimiento de Ingesta de Alimentos y Dieta',
    'habits.medicationTracking': 'Seguimiento de Medicamentos',
    'habits.exerciseTracking': 'Ejercicio, Actividad y Compromiso Exterior',

    // Crisis Support Page
    'crisis.title': 'Apoyo en Crisis de Salud Mental',
    'crisis.emergency': 'Si es una emergencia:',
    'crisis.supportLines': 'Líneas de Apoyo en Crisis (EE.UU.):',
    'crisis.nonEmergency': 'Si no es una emergencia pero sigue siendo serio:',
    'crisis.friendFamily': 'Lo que puede hacer un amigo/familiar:',
    'crisis.preventionTools': 'Otras herramientas para tener en su lugar:',

    // Language Selection Page
    'language.title': 'Elige Tu Idioma',
    'language.description': 'Selecciona tu idioma preferido para la aplicación Mind Space. Nuestro análisis de IA e interfaz se adaptarán para proporcionar apoyo culturalmente sensible en tu idioma elegido.',
    'language.currentSelection': 'Selección Actual',
    'language.apply': 'Aplicar Configuración de Idioma',
    'language.cancel': 'Cancelar',
    'language.note': 'La selección de idioma afecta toda la interfaz de la aplicación, las respuestas de análisis de IA y las características de sensibilidad cultural. Tus entradas de diario pueden escribirse en cualquier idioma independientemente de esta configuración.',

    // Common
    'common.backToHome': 'Volver al Inicio',
    'common.home': 'Inicio',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.loading': 'Cargando...',
  }
};

// Simple language management
let currentLanguage = 'en';

// Initialize from localStorage if available
if (typeof window !== 'undefined' && window.localStorage) {
  currentLanguage = localStorage.getItem('mindspace-language') || 'en';
}

export function setLanguage(lang: string) {
  currentLanguage = lang;
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem('mindspace-language', lang);
    // Trigger a page reload to apply translations
    window.location.reload();
  }
}

export function getCurrentLanguage(): string {
  return currentLanguage;
}

export function t(key: keyof TranslationStrings): string {
  return translations[currentLanguage]?.[key] || translations.en[key] || key;
}