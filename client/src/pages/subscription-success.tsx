import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Loader2, XCircle, ArrowLeft } from "lucide-react";

export default function SubscriptionSuccess() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifySubscription = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get('session_id');

      if (!sessionId) {
        setStatus('error');
        setMessage('No session ID found in URL. Please try subscribing again.');
        return;
      }

      console.log('Verifying subscription with session ID:', sessionId);

      try {
        const response = await apiRequest('GET', `/api/subscription/verify?session_id=${sessionId}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Verification response:', data);

        if (data.success) {
          setStatus('success');
          setMessage(data.message || 'Your subscription has been activated successfully!');

          // Redirect to journal after 3 seconds
          setTimeout(() => {
            setLocation('/journal');
          }, 3000);
        } else {
          setStatus('error');
          setMessage(data.error || 'Failed to verify subscription');
        }
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('error');
        setMessage('Failed to verify subscription. Please contact support if you were charged.');
      }
    };

    verifySubscription();
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-200/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/landing')}
              className="flex items-center space-x-2 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Journaling Mind Space - The Bipolar Mind Subscription</h1>
            <div></div>
          </div>
        </div>
      </header>

      <div className="flex items-center justify-center p-4 pt-20">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            {status === 'loading' && (
              <>
                <Loader2 className="w-12 h-12 mx-auto text-blue-600 animate-spin mb-4" />
                <CardTitle>Processing Your Subscription</CardTitle>
                <CardDescription>Please wait while we verify your payment...</CardDescription>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircle className="w-12 h-12 mx-auto text-green-600 mb-4" />
                <CardTitle className="text-green-800">Welcome to Premium!</CardTitle>
                <CardDescription>Your subscription has been activated successfully.</CardDescription>
              </>
            )}

            {status === 'error' && (
              <>
                <XCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
                <CardTitle className="text-red-800">Subscription Error</CardTitle>
                <CardDescription>There was an issue with your subscription.</CardDescription>
              </>
            )}
          </CardHeader>

          <CardContent className="text-center space-y-4">
            {message && (
              <p className="text-sm text-gray-600">{message}</p>
            )}

            {status === 'success' && (
              <div className="space-y-2">
                <p className="text-sm text-green-700">You now have access to all premium features!</p>
                <p className="text-xs text-gray-500">Redirecting to your journal in 3 seconds...</p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              {status === 'success' && (
                <Button 
                  onClick={() => setLocation('/journal')}
                  className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
                >
                  Go to Journal
                </Button>
              )}

              {status === 'error' && (
                <>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation('/subscription')}
                  >
                    Try Again
                  </Button>
                  <Button 
                    onClick={() => setLocation('/landing')}
                    className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
                  >
                    Back to Home
                  </Button>
                </>
              )}

              {status === 'loading' && (
                <Button 
                  variant="outline"
                  onClick={() => setLocation('/subscription')}
                >
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}