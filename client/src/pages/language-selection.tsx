import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, ArrowLeft, Globe, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { setLanguage, getCurrentLanguage, t } from "@/lib/i18n";

export default function LanguageSelection() {
  const [, setLocation] = useLocation();
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const currentLang = getCurrentLanguage();
    return currentLang === 'es' ? 'Spanish' : 'English';
  });

  const languages = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "es", name: "Spanish", nativeName: "Español" },
    { code: "fr", name: "French", nativeName: "Français" },
    { code: "de", name: "German", nativeName: "Deutsch" },
    { code: "it", name: "Italian", nativeName: "Italiano" },
    { code: "pt", name: "Portuguese", nativeName: "Português" },
    { code: "ru", name: "Russian", nativeName: "Русский" },
    { code: "zh", name: "Chinese (Simplified)", nativeName: "中文(简体)" },
    { code: "zh-tw", name: "Chinese (Traditional)", nativeName: "中文(繁體)" },
    { code: "ja", name: "Japanese", nativeName: "日本語" },
    { code: "ko", name: "Korean", nativeName: "한국어" },
    { code: "ar", name: "Arabic", nativeName: "العربية" },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
    { code: "th", name: "Thai", nativeName: "ไทย" },
    { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
    { code: "pl", name: "Polish", nativeName: "Polski" },
    { code: "nl", name: "Dutch", nativeName: "Nederlands" },
    { code: "sv", name: "Swedish", nativeName: "Svenska" },
    { code: "no", name: "Norwegian", nativeName: "Norsk" },
    { code: "da", name: "Danish", nativeName: "Dansk" },
    { code: "fi", name: "Finnish", nativeName: "Suomi" },
    { code: "tr", name: "Turkish", nativeName: "Türkçe" },
    { code: "he", name: "Hebrew", nativeName: "עברית" },
    { code: "uk", name: "Ukrainian", nativeName: "Українська" }
  ];

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
  };

  const handleApplyLanguage = () => {
    const langCode = selectedLanguage === 'Spanish' ? 'es' : 'en';
    setLanguage(langCode);
    // setLanguage will trigger a page reload with the new language
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header with MindSpace Logo */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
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
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Globe className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-neutral-900">{t('language.title')}</h1>
          </div>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            {t('language.description')}
          </p>
        </div>

        {/* Language Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {languages.map((language) => (
            <Card 
              key={language.code}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedLanguage === language.name 
                  ? 'ring-2 ring-blue-500 bg-blue-50/50 border-blue-200' 
                  : 'hover:bg-white/80 border-neutral-200'
              }`}
              onClick={() => handleLanguageSelect(language.name)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-neutral-900">{language.name}</h3>
                    <p className="text-sm text-neutral-600">{language.nativeName}</p>
                  </div>
                  {selectedLanguage === language.name && (
                    <Check className="h-5 w-5 text-blue-600" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Current Selection and Apply */}
        <div className="text-center">
          <Card className="inline-block mb-6 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">{t('language.currentSelection')}</h3>
              <p className="text-blue-600 font-medium text-xl">{selectedLanguage}</p>
            </CardContent>
          </Card>
          
          <div className="space-x-4">
            <Button 
              onClick={handleApplyLanguage}
              className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-8 py-3"
            >
              {t('language.apply')}
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/landing')}
            >
              {t('language.cancel')}
            </Button>
          </div>
        </div>

        {/* Information Note */}
        <div className="mt-8 text-center">
          <Card className="bg-blue-50/50 border-blue-200">
            <CardContent className="p-6">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> {t('language.note')}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}