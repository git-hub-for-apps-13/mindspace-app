import { useState, useRef, useCallback, useEffect } from 'react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useSimpleSpeech() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition not supported. Please use Chrome, Firefox, or Safari.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => {
        console.log('Speech recognition started successfully');
        setIsRecording(true);
        setError(null);
      };
      
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        let confidenceSum = 0;
        let finalResults = 0;
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0].transcript;
          
          if (result.isFinal) {
            finalTranscript += text + ' ';
            confidenceSum += result[0].confidence || 0.85;
            finalResults++;
            console.log('Speech recognized:', text);
          } else {
            interimTranscript += text;
          }
        }
        
        if (finalTranscript.trim()) {
          setTranscript(prev => prev + finalTranscript);
          setConfidence(finalResults > 0 ? Math.round((confidenceSum / finalResults) * 100) : 85);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        let errorMessage = 'Recording failed';
        
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Please allow microphone access: Click the microphone icon in your browser\'s address bar and select "Allow", then try again.';
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please speak clearly and try again.';
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not found. Please check your microphone connection.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
        }
        
        setError(errorMessage);
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsRecording(false);
      };
    }
  }, [isSupported]);

  const startRecording = useCallback(async () => {
    console.log('Starting voice recording...');
    
    if (!isSupported) {
      console.error('Speech recognition not supported');
      setError('Speech recognition not supported in this browser. Please use Chrome, Firefox, or Safari.');
      return;
    }

    if (!recognitionRef.current) {
      console.error('Speech recognition not initialized');
      setError('Speech recognition not initialized. Please refresh the page.');
      return;
    }

    if (isRecording) {
      console.log('Already recording, stopping first...');
      recognitionRef.current.stop();
      return;
    }

    try {
      setError(null);
      
      // For Safari and other browsers, try direct start without getUserMedia check
      console.log('Starting speech recognition directly...');
      recognitionRef.current.start();
      
      // Add timeout to handle stuck states
      setTimeout(() => {
        if (!isRecording) {
          console.log('Recording did not start within 3 seconds, retrying...');
          try {
            recognitionRef.current.start();
          } catch (retryErr) {
            console.error('Retry failed:', retryErr);
            setError('Failed to start recording. Please refresh the page and try again.');
          }
        }
      }, 3000);
      
    } catch (err: any) {
      console.error('Speech recognition error:', err);
      
      if (err.name === 'InvalidStateError') {
        setError('Recording already in progress. Please wait and try again.');
      } else if (err.name === 'NotAllowedError') {
        setError('Microphone access denied. Please allow microphone access in your browser settings.');
      } else {
        setError('Failed to start recording. Please refresh the page and try again.');
      }
    }
  }, [isSupported, isRecording]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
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