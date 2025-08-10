import { useState, useRef, useCallback, useEffect } from 'react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useBrowserSpeech() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition not supported in this browser.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;
    
    recognition.continuous = true;
    recognition.interimResults = true;
    
    // Enhanced multi-language and accent support
    const userLang = navigator.language || 'en-US';
    const supportedLanguages = [
      'en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IN', 'en-NZ', 'en-ZA', // English variants
      'es-ES', 'es-MX', 'es-AR', 'es-CO', 'es-CL', 'es-PE', 'es-VE', // Spanish variants
      'fr-FR', 'fr-CA', 'fr-BE', 'fr-CH', // French variants
      'de-DE', 'de-AT', 'de-CH', // German variants
      'pt-BR', 'pt-PT', // Portuguese variants
      'it-IT', 'nl-NL', 'sv-SE', 'da-DK', 'no-NO', 'fi-FI', // European languages
      'zh-CN', 'zh-TW', 'zh-HK', // Chinese variants
      'ja-JP', 'ko-KR', 'hi-IN', 'ar-SA', 'ru-RU', 'tr-TR' // Other major languages
    ];
    
    // Use user's language if supported, otherwise fallback to closest match
    let selectedLang = supportedLanguages.includes(userLang) ? userLang : 'en-US';
    
    // Try to match by language code prefix if exact match not found
    if (!supportedLanguages.includes(userLang)) {
      const langPrefix = userLang.split('-')[0];
      const prefixMatch = supportedLanguages.find(lang => lang.startsWith(langPrefix));
      if (prefixMatch) selectedLang = prefixMatch;
    }
    
    recognition.lang = selectedLang;
    recognition.maxAlternatives = 3; // Get multiple alternatives for better accent handling
    
    console.log(`Speech recognition configured for: ${selectedLang} (user preference: ${userLang})`);
    
    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsRecording(true);
      setError(null);
    };
    
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let bestConfidence = 0;
      let finalResults = 0;
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          // Use the best alternative from multiple recognition attempts
          let bestAlternative = result[0];
          let bestScore = result[0].confidence || 0.5;
          
          // Check all alternatives for better accuracy with accents
          for (let j = 0; j < Math.min(result.length, 3); j++) {
            const alternative = result[j];
            const confidence = alternative.confidence || 0.5;
            
            // Prefer alternatives with higher confidence or better accent patterns
            if (confidence > bestScore || 
                (confidence > 0.7 && alternative.transcript.length > bestAlternative.transcript.length)) {
              bestAlternative = alternative;
              bestScore = confidence;
            }
          }
          
          finalTranscript += bestAlternative.transcript + ' ';
          bestConfidence = Math.max(bestConfidence, bestScore);
          finalResults++;
          
          console.log(`Speech result: "${bestAlternative.transcript}" (confidence: ${Math.round(bestScore * 100)}%)`);
        }
      }
      
      if (finalTranscript.trim()) {
        setTranscript(prev => prev + finalTranscript);
        if (finalResults > 0) {
          setConfidence(Math.round(bestConfidence * 100));
        }
      }
    };
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error details:', {
        error: event.error,
        message: event.message,
        timeStamp: event.timeStamp
      });
      
      let errorMessage = 'Recording failed';
      
      switch (event.error) {
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please check browser settings and allow microphone access.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service blocked by browser security settings. Try Chrome or check your browser permissions.';
          break;
        case 'no-speech':
          errorMessage = 'No speech detected. Please speak clearly and try again.';
          return; // Don't stop recording for this error
        case 'audio-capture':
          errorMessage = 'Cannot access microphone. Please check that your microphone is connected and not being used by another app.';
          break;
        case 'network':
          errorMessage = 'Network connection required for speech recognition. Please check your internet connection.';
          break;
        case 'aborted':
          console.log('Speech recognition aborted');
          return; // Don't show error for intentional stops
        default:
          errorMessage = `Speech recognition error: ${event.error}. Please try again.`;
      }
      
      setError(errorMessage);
      setIsRecording(false);
    };
    
    recognition.onend = () => {
      console.log('Speech recognition ended');
      setIsRecording(false);
    };
  }, [isSupported]);

  const startRecording = useCallback(async () => {
    console.log('Starting speech recognition...');
    console.log('Current domain:', window.location.hostname);
    
    if (!isSupported) {
      setError('Speech recognition not supported in this browser.');
      return;
    }

    if (!recognitionRef.current) {
      setError('Speech recognition not initialized.');
      return;
    }

    if (isRecording) {
      stopRecording();
      return;
    }

    // Clear any previous errors
    setError(null);

    // Check current microphone permission status
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      console.log('Current microphone permission:', permissionStatus.state);
      
      if (permissionStatus.state === 'denied') {
        setError('Microphone access is blocked. Please click the microphone icon in your browser address bar and select "Allow".');
        return;
      }
    } catch (permError) {
      console.log('Could not check permission status:', permError);
    }

    // Force microphone permission request first
    console.log('Requesting microphone permission for domain:', window.location.hostname);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      console.log('Microphone permission granted for this domain');
      
      // Keep the stream active briefly to maintain permission state
      setTimeout(() => {
        stream.getTracks().forEach(track => track.stop());
      }, 100);
      
      // Now try speech recognition
      console.log('Starting speech recognition with microphone access confirmed...');
      recognitionRef.current.start();
      
    } catch (micError: any) {
      console.error('Microphone permission error:', micError);
      
      if (micError.name === 'NotAllowedError') {
        setError('Microphone permission denied for this site. Please click the microphone icon in your browser address bar and select "Allow".');
      } else if (micError.name === 'NotFoundError') {
        setError('No microphone detected. Please connect a microphone and try again.');
      } else if (micError.name === 'NotSupportedError') {
        setError('Microphone access not supported on this device or browser.');
      } else {
        setError(`Microphone access failed: ${micError.message || micError.name}`);
      }
    }
  }, [isSupported, isRecording]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error('Error stopping recognition:', err);
      }
    }
    setIsRecording(false);
  }, [isRecording]);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setConfidence(0);
    setError(null);
  }, []);

  return {
    isRecording,
    transcript,
    confidence,
    error,
    isSupported,
    startRecording,
    stopRecording,
    clearTranscript
  };
}