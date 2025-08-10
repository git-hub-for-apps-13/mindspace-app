import { useState, useRef, useEffect } from "react";

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionError extends Event {
  error: string;
  message: string;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useSpeechRecognition() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.maxAlternatives = 3;
      recognition.grammars = null;
      
      // Enhanced settings for better accuracy
      if ('speechSynthesis' in window) {
        recognition.serviceURI = null;
      }

      recognition.onstart = () => {
        setIsRecording(true);
        setError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = "";
        let interimTranscript = "";
        let totalConfidence = 0;
        let finalResults = 0;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          
          // Use the most confident alternative
          let bestTranscript = result[0].transcript;
          let bestConfidence = result[0].confidence || 0;
          
          // Check alternatives for better confidence
          for (let j = 1; j < result.length; j++) {
            const alt = result[j];
            if (alt.confidence && alt.confidence > bestConfidence) {
              bestTranscript = alt.transcript;
              bestConfidence = alt.confidence;
            }
          }

          if (result.isFinal) {
            // Clean up common speech recognition errors
            const cleanedTranscript = bestTranscript
              .replace(/\s+/g, ' ')
              .replace(/\.$/, '')
              .trim();
            
            finalTranscript += cleanedTranscript + ". ";
            totalConfidence += bestConfidence;
            finalResults++;
          } else {
            interimTranscript += bestTranscript;
          }
        }

        if (finalTranscript) {
          setTranscript(prev => {
            const updated = prev + finalTranscript;
            // Auto-capitalize sentences and improve punctuation
            return updated
              .replace(/\.\s+([a-z])/g, (match, letter) => '. ' + letter.toUpperCase())
              .replace(/^([a-z])/, (match, letter) => letter.toUpperCase());
          });
          
          if (finalResults > 0) {
            setConfidence(Math.round((totalConfidence / finalResults) * 100));
          }
        }
        
        setInterimTranscript(interimTranscript);

        // Reset timeout for auto-stop (extended for natural pauses)
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          if (isRecording) {
            stopRecording();
          }
        }, 8000); // Stop after 8 seconds of silence for more natural recording
      };

      recognition.onerror = (event: SpeechRecognitionError) => {
        console.error("Speech recognition error:", event.error);
        let errorMessage = "Speech recognition error";
        
        switch (event.error) {
          case "not-allowed":
          case "service-not-allowed":
            errorMessage = "Microphone access denied. Please allow microphone permissions in your browser settings and refresh the page.";
            break;
          case "no-speech":
            errorMessage = "No speech detected. Please try speaking clearly.";
            break;
          case "audio-capture":
            errorMessage = "No microphone found. Please check your microphone connection.";
            break;
          case "network":
            errorMessage = "Network error. Please check your internet connection.";
            break;
          default:
            errorMessage = `Speech recognition error: ${event.error}`;
        }
        
        setError(errorMessage);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimTranscript("");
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
  }, [isRecording]);

  const requestMicrophonePermission = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Browser doesn't support microphone access");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      // Stop the stream immediately as we only needed permission
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error: any) {
      console.error("Microphone permission error:", error);
      
      let errorMessage = "Microphone access required for voice recording.";
      
      if (error.name === 'NotAllowedError') {
        errorMessage = "Please allow microphone access: Click the microphone icon in your browser's address bar and select 'Allow', then try again.";
      } else if (error.name === 'NotFoundError') {
        errorMessage = "No microphone detected. Please connect a microphone and refresh the page.";
      } else if (error.name === 'NotSupportedError') {
        errorMessage = "Your browser doesn't support microphone access. Please use Chrome, Firefox, or Safari.";
      } else if (error.name === 'SecurityError') {
        errorMessage = "Microphone blocked by security settings. Please use HTTPS or check browser permissions.";
      }
      
      setError(errorMessage);
      return false;
    }
  };

  const startRecording = async () => {
    if (!isSupported) {
      setError("Speech recognition is not supported in this browser");
      return;
    }

    // Request microphone permission first
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      return;
    }

    if (recognitionRef.current && !isRecording) {
      setTranscript("");
      setInterimTranscript("");
      setError(null);
      setConfidence(0);
      
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error("Error starting speech recognition:", error);
        setError("Failed to start speech recognition. Please refresh the page and try again.");
      }
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
  };

  const clearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    setConfidence(0);
  };

  const resetRecording = () => {
    stopRecording();
    clearTranscript();
    setError(null);
  };

  return {
    isRecording,
    transcript,
    interimTranscript,
    confidence,
    error,
    isSupported,
    startRecording,
    stopRecording,
    clearTranscript,
    resetRecording,
    fullTranscript: transcript + interimTranscript
  };
}
