import { useState, useRef, useCallback, useEffect } from 'react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionError extends Event {
  error: string;
  message: string;
}

export function useSafariSpeech() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  
  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition not supported in this browser. Please use Chrome, Safari, or Firefox.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;
      
      // Safari-optimized settings
      recognition.continuous = true; // Changed back to continuous for better UX
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => {
        console.log('Speech recognition started');
        setIsRecording(true);
        setError(null);
        retryCountRef.current = 0;
        
        // Clear any existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
      
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';
        let interimTranscript = '';
        let totalConfidence = 0;
        let finalResults = 0;
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0].transcript;
          
          if (result.isFinal) {
            finalTranscript += text + ' ';
            totalConfidence += result[0].confidence || 0.85;
            finalResults++;
            console.log('Final speech result:', text);
          } else {
            interimTranscript += text;
            console.log('Interim speech result:', text);
          }
        }
        
        if (finalTranscript.trim()) {
          setTranscript(prev => prev + finalTranscript);
          if (finalResults > 0) {
            setConfidence(Math.round((totalConfidence / finalResults) * 100));
          }
        }
        
        // For Safari, automatically restart recognition after a brief pause
        if (finalTranscript.trim() && isRecording) {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          timeoutRef.current = setTimeout(() => {
            if (isRecording && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (err) {
                console.log('Auto-restart failed, manual restart required');
              }
            }
          }, 100);
        }
      };
      
      recognition.onerror = (event: SpeechRecognitionError) => {
        console.error('Speech recognition error:', event.error);
        
        let errorMessage = 'Recording failed';
        
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone access and try again.';
            setIsRecording(false);
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please speak clearly.';
            // Don't stop recording for no-speech errors in Safari
            if (retryCountRef.current < 3) {
              retryCountRef.current++;
              setTimeout(() => {
                if (isRecording && recognitionRef.current) {
                  try {
                    recognitionRef.current.start();
                  } catch (err) {
                    console.log('Retry after no-speech failed');
                  }
                }
              }, 500);
              return;
            }
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not found. Please check your microphone.';
            setIsRecording(false);
            break;
          case 'network':
            errorMessage = 'Network error. Please check your connection.';
            setIsRecording(false);
            break;
          case 'aborted':
            console.log('Recognition aborted, likely due to restart');
            return;
          default:
            errorMessage = `Recording error: ${event.error}`;
            setIsRecording(false);
        }
        
        setError(errorMessage);
      };
      
      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsRecording(false);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isSupported, isRecording]);

  const startRecording = useCallback(async () => {
    console.log('Starting Safari speech recognition...');
    
    if (!isSupported) {
      setError('Speech recognition not supported in this browser.');
      return;
    }

    if (!recognitionRef.current) {
      setError('Speech recognition not initialized. Please refresh the page.');
      return;
    }

    if (isRecording) {
      console.log('Already recording, stopping first...');
      stopRecording();
      return;
    }

    // Test microphone access first
    try {
      console.log('Testing microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Microphone access granted');
      stream.getTracks().forEach(track => track.stop());
    } catch (micError: any) {
      console.error('Microphone access error:', micError);
      if (micError.name === 'NotAllowedError') {
        setError('Microphone access denied. Please allow microphone access in your browser settings and try again.');
      } else if (micError.name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else {
        setError('Unable to access microphone. Please check your browser settings.');
      }
      return;
    }

    try {
      setError(null);
      retryCountRef.current = 0;
      
      console.log('Starting speech recognition...');
      recognitionRef.current.start();
      
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      
      if (err.name === 'InvalidStateError') {
        // Recognition is already running, try to stop and restart
        try {
          recognitionRef.current.stop();
          setTimeout(() => {
            try {
              recognitionRef.current.start();
            } catch (retryErr) {
              setError('Failed to restart recording. Please try again.');
            }
          }, 100);
        } catch (stopErr) {
          setError('Recording system error. Please refresh the page.');
        }
      } else {
        setError('Failed to start recording. Please refresh the page and try again.');
      }
    }
  }, [isSupported, isRecording]);

  const stopRecording = useCallback(() => {
    console.log('Stopping speech recognition...');
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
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