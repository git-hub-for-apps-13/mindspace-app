import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mic, MicOff, Square, Trash2, AlertCircle, Settings, Globe } from "lucide-react";
import { useBrowserSpeech } from "@/hooks/use-browser-speech";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  onTranscriptChange: (transcript: string, confidence: number) => void;
  onRecordingStateChange: (isRecording: boolean) => void;
}

export function VoiceRecorder({ onTranscriptChange, onRecordingStateChange }: VoiceRecorderProps) {
  const {
    isRecording,
    transcript,
    confidence,
    error,
    isSupported,
    startRecording,
    stopRecording,
    clearTranscript
  } = useBrowserSpeech();

  const [recordingTime, setRecordingTime] = useState(0);
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('auto');

  const languageOptions = [
    { value: 'auto', label: 'Auto-detect' },
    { value: 'en-US', label: 'English (US)' },
    { value: 'en-GB', label: 'English (UK)' },
    { value: 'en-AU', label: 'English (Australia)' },
    { value: 'en-CA', label: 'English (Canada)' },
    { value: 'en-IN', label: 'English (India)' },
    { value: 'en-ZA', label: 'English (South Africa)' },
    { value: 'es-ES', label: 'Español (España)' },
    { value: 'es-MX', label: 'Español (México)' },
    { value: 'es-AR', label: 'Español (Argentina)' },
    { value: 'fr-FR', label: 'Français (France)' },
    { value: 'fr-CA', label: 'Français (Canada)' },
    { value: 'de-DE', label: 'Deutsch (Deutschland)' },
    { value: 'pt-BR', label: 'Português (Brasil)' },
    { value: 'pt-PT', label: 'Português (Portugal)' },
    { value: 'it-IT', label: 'Italiano' },
    { value: 'zh-CN', label: '中文 (普通话)' },
    { value: 'ja-JP', label: '日本語' },
    { value: 'ko-KR', label: '한국어' },
    { value: 'hi-IN', label: 'हिन्दी' },
    { value: 'ar-SA', label: 'العربية' },
    { value: 'ru-RU', label: 'Русский' },
  ];

  const testMicrophoneAccess = async () => {
    setRequestingPermission(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Microphone permission granted via test');
      stream.getTracks().forEach(track => track.stop());
      setRequestingPermission(false);
      // After permission granted, try starting recording
      startRecording();
    } catch (error: any) {
      console.error('Microphone test failed:', error);
      setRequestingPermission(false);
    }
  };

  const handleRecordingToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  useEffect(() => {
    onRecordingStateChange(isRecording);
  }, [isRecording, onRecordingStateChange]);

  useEffect(() => {
    onTranscriptChange(transcript, confidence);
  }, [transcript, confidence, onTranscriptChange]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isSupported) {
    return (
      <Card className="bg-red-50 border-red-200">
        <CardContent className="pt-6">
          <div className="text-center">
            <MicOff className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">Speech Recognition Not Supported</h3>
            <p className="text-sm text-red-700">
              Your browser doesn't support speech recognition. Please use a modern browser like Chrome or Edge.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Language Selection */}
      <Card className="bg-neutral-50 mb-4">
        <CardContent className="pt-4">
          <div className="flex items-center gap-3">
            <Globe className="h-4 w-4 text-neutral-600" />
            <div className="flex-1">
              <label className="text-sm font-medium text-neutral-700 mb-2 block">
                Voice Recognition Language
              </label>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languageOptions.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-neutral-500 mt-2">
            Select your preferred language or accent for better voice recognition accuracy
          </p>
        </CardContent>
      </Card>

      {/* Recording Controls */}
      <Card className="bg-neutral-50">
        <CardContent className="pt-6">
          <div className="text-center">
            {error && error.includes('service-not-allowed') ? (
              <div className="space-y-3">
                <Button
                  onClick={testMicrophoneAccess}
                  className="w-16 h-16 rounded-full bg-blue-500 hover:bg-blue-600 transition-all duration-200"
                  disabled={requestingPermission}
                >
                  {requestingPermission ? (
                    <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <Settings className="h-6 w-6" />
                  )}
                </Button>
                <p className="text-sm text-neutral-600">
                  {requestingPermission ? "Requesting microphone access..." : "Tap to request microphone permission"}
                </p>
              </div>
            ) : (
              <>
                <Button
                  onClick={handleRecordingToggle}
                  className={cn(
                    "w-16 h-16 rounded-full mb-4 transition-all duration-200",
                    isRecording 
                      ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                      : "bg-primary hover:bg-primary/90"
                  )}
                  disabled={!isSupported || requestingPermission}
                >
                  {requestingPermission ? (
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  ) : isRecording ? (
                    <Square className="h-6 w-6" />
                  ) : (
                    <Mic className="h-6 w-6" />
                  )}
                </Button>
                
                <p className="text-sm text-neutral-600 mb-2">
                  {requestingPermission ? "Requesting permission..." : 
                   isRecording ? "Recording... Tap to stop" : "Tap to start recording"}
                </p>
              </>
            )}
            
            {isRecording && (
              <div className="text-xs text-neutral-500">
                <div className="flex items-center justify-center gap-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span>{formatTime(recordingTime)}</span>
                </div>
              </div>
            )}

            {error && (
              <Alert className="mt-4 bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-sm">
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium text-amber-800">Voice Recording Issue</p>
                      <p className="text-amber-700 mt-1">{error}</p>
                    </div>
                    
                    <div className="bg-white border border-amber-200 rounded p-3">
                      <p className="text-xs font-medium text-amber-800 mb-2">Quick fixes:</p>
                      {error.includes('service-not-allowed') ? (
                        <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                          <li>Speech recognition service is blocked. This usually happens with privacy/security settings.</li>
                          <li>In Chrome: Go to Settings → Privacy and security → Site Settings → Microphone</li>
                          <li>In Safari: Go to Safari → Settings → Websites → Microphone</li>
                          <li>Make sure this site is allowed to use your microphone</li>
                          <li>Try using Chrome or Edge if Safari restrictions are too strict</li>
                          <li>Disable ad blockers or privacy extensions temporarily</li>
                        </ul>
                      ) : (
                        <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                          <li>Click the microphone icon 🎤 in your browser's address bar</li>
                          <li>Select "Allow" when prompted for microphone access</li>
                          <li>Make sure no other apps are using your microphone</li>
                          <li>Try refreshing the page if the issue persists</li>
                          <li>Use Chrome or Safari for best voice recognition support</li>
                        </ul>
                      )}
                      <div className="mt-3 flex gap-2">
                        <Button
                          onClick={testMicrophoneAccess}
                          variant="outline"
                          size="sm"
                          className="text-xs bg-blue-100 border-blue-300 hover:bg-blue-200"
                          disabled={requestingPermission}
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          {requestingPermission ? "Requesting..." : "Request Microphone Access"}
                        </Button>
                        <Button
                          onClick={() => window.location.reload()}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                        >
                          Refresh Page
                        </Button>
                        <Button
                          onClick={clearTranscript}
                          variant="outline"
                          size="sm"
                          className="text-xs bg-blue-100 border-blue-300 hover:bg-blue-200"
                        >
                          Clear & Continue
                        </Button>
                      </div>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transcription Display */}
      <Card className="border border-neutral-200">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-neutral-700">Live Transcription</h4>
            <div className="flex items-center gap-2">
              {confidence > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {confidence}% confidence
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearTranscript}
                className="h-6 px-2 text-xs"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>
          </div>
          
          <div className="min-h-48 max-h-64 overflow-y-auto bg-white border border-neutral-200 rounded-lg p-4">
            {transcript ? (
              <div className="text-neutral-900 leading-relaxed">
                <span className="opacity-75">{transcript}</span>
              </div>
            ) : (
              <div className="text-neutral-400 italic text-center py-8">
                {isRecording ? (
                  <div className="space-y-2">
                    <div className="animate-pulse">Listening for speech...</div>
                    <div className="text-xs">Speak naturally about your thoughts and feelings</div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div>Start recording to see live transcription</div>
                    <div className="text-xs">Voice input will be processed and analyzed for mood patterns</div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Auto-save enabled</span>
            <span>{transcript.length} characters</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
