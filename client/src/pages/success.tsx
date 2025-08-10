import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Loader2, ArrowRight, Brain } from "lucide-react";

export default function Success() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationComplete, setVerificationComplete] = useState(false);

  useEffect(() => {
    console.log('Success page loaded');
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');

    if (sessionId) {
      console.log('Session ID found, verifying subscription');
      verifySubscription(sessionId);
    } else {
      console.log('No session ID, activating trial directly');
      // If no session ID, assume direct trial activation from embedded form
      activateTrial();
    }
  }, []);

  const verifySubscription = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/subscription/verify?session_id=${sessionId}`);
      const data = await response.json();

      if (data.success) {
        // Set trial access flag
        localStorage.setItem('trialAccess', 'true');
        localStorage.setItem('trialStartDate', new Date().toISOString());
        
        toast({
          title: data.isTrial ? "🎉 Welcome to Your 7-Day Free Trial!" : "🎉 Welcome to Premium!",
          description: data.message || "Your premium access has been activated. Full access to all features unlocked!",
        });
        
        setVerificationComplete(true);
      } else {
        toast({
          title: "Trial Activation Failed",
          description: "There was an issue activating your trial. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error verifying subscription:', error);
      toast({
        title: "Verification Error",
        description: "Unable to verify your trial. Please contact support.",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const activateTrial = async () => {
    try {
      // Set trial access flag
      localStorage.setItem('trialAccess', 'true');
      localStorage.setItem('trialStartDate', new Date().toISOString());
      
      console.log('Trial activated successfully');
      
      toast({
        title: "🎉 Welcome to Your 7-Day Free Trial!",
        description: "Your premium trial has been activated. Full access to all features unlocked!",
      });
      
      setVerificationComplete(true);
    } catch (error) {
      console.error('Error activating trial:', error);
      toast({
        title: "Trial Activation Failed",
        description: "There was an issue activating your trial. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleStartJournaling = () => {
    setLocation('/journal');
  };

  const handleBackToHome = () => {
    setLocation('/landing');
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Activating Your Trial
            </CardTitle>
            <CardDescription className="text-lg text-gray-600">
              Please wait while we set up your 7-day free trial...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl text-center">
        <CardHeader>
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            🎉 Welcome to Your Free Trial!
          </CardTitle>
          <CardDescription className="text-xl text-gray-600">
            Your 7-day premium trial is now active
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Brain className="w-8 h-8 text-green-600" />
              <h3 className="text-xl font-semibold text-green-900">
                Journaling Mind Space - The Bipolar Mind Premium
              </h3>
            </div>
            <p className="text-green-700 mb-4">
              You now have full access to all premium features including:
            </p>
            <ul className="text-left space-y-2 text-green-700">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>Unlimited voice and text journaling</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>AI-powered mood analysis and insights</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>Comprehensive habit tracking</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>Advanced mood pattern analytics</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>Export reports for healthcare providers</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-700 font-medium">
              🗓️ Trial Period: 7 days from today
            </p>
            <p className="text-blue-600 text-sm mt-1">
              After your trial, you'll be charged $2.99/month unless you cancel
            </p>
          </div>

          <div className="flex gap-4 justify-center flex-col sm:flex-row">
            <Button 
              onClick={handleStartJournaling}
              className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white px-8 py-3 text-lg"
            >
              Start Journaling Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              onClick={handleBackToHome}
              className="border-2 border-gray-300 hover:bg-gray-50 px-8 py-3 text-lg"
            >
              Back to Home
            </Button>
          </div>

          <div className="text-center text-sm text-gray-500 mt-6">
            <p>Questions? Contact us at support@journalingmindspace.com</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}