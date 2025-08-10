import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Loader2, AlertCircle, CheckCircle, Brain, Clock, CreditCard, Sparkles, Activity, Heart, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Navigation } from '@/components/navigation';
import { useToast } from '@/hooks/use-toast';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';

// Premium Dashboard Components (lazy loaded for security)
import Journal from '@/pages/journal';
import Summary from '@/pages/summary';
import Habits from '@/pages/habits';
import MoodTracking from '@/pages/mood-tracking';
import Inspiration from '@/pages/inspiration';
import DBTGoalSetting from '@/pages/dbt-goal-setting';

function PremiumDashboard() {
  const [activeTab, setActiveTab] = useState('journal');

  const renderContent = () => {
    switch (activeTab) {
      case 'journal':
        return <Journal />;
      case 'summary':
        return <Summary />;
      case 'habits':
        return <Habits />;
      case 'mood-tracking':
        return <MoodTracking />;
      case 'inspiration':
        return <Inspiration />;
      case 'dbt':
        return <DBTGoalSetting />;
      default:
        return <Journal />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Navigation */}
      <Navigation />
      
      {/* Premium Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mind Space Premium Dashboard</h1>
              <p className="text-gray-600">Your comprehensive mental health tracking platform</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'journal', label: 'Daily Journal', icon: Brain },
                { id: 'summary', label: 'Reports & Insights', icon: CheckCircle },
                { id: 'habits', label: 'Daily Habits', icon: Sparkles },
                { id: 'mood-tracking', label: 'Mood Patterns', icon: Activity },
                { id: 'inspiration', label: 'Inspiration', icon: Heart },
                { id: 'dbt', label: 'DBT & Goals', icon: Target }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === id
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-2" />
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="min-h-[600px]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

function SubscriptionPaywall({ error, onRetry }: { error: string; onRetry: () => void }) {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Premium Access Required</CardTitle>
          <CardDescription className="text-gray-600">
            An active subscription is needed to access the Mind Space dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          
          <div className="space-y-3">
            <Button 
              onClick={() => navigate('/subscription')}
              className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700"
            >
              Start Your Free Trial
            </Button>
            
            <Button 
              variant="outline" 
              onClick={onRetry}
              className="w-full"
            >
              Retry Verification
            </Button>
            
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="w-full"
            >
              Back to Landing Page
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TrialStatus({ trialEndDate, isExpired }: { trialEndDate?: string; isExpired: boolean }) {
  const [, navigate] = useLocation();
  
  if (isExpired) {
    return (
      <Alert className="mb-6 border-orange-200 bg-orange-50">
        <Clock className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          Your 7-day free trial has expired. 
          <Button 
            variant="link" 
            className="p-0 h-auto font-medium text-orange-600 hover:text-orange-800"
            onClick={() => navigate('/subscription')}
          >
            Upgrade to continue
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (trialEndDate) {
    const daysLeft = Math.ceil((new Date(trialEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    return (
      <Alert className="mb-6 border-blue-200 bg-blue-50">
        <Sparkles className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          Free trial: {daysLeft} days remaining. 
          <Button 
            variant="link" 
            className="p-0 h-auto font-medium text-blue-600 hover:text-blue-800"
            onClick={() => navigate('/subscription')}
          >
            Upgrade now
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { 
    isActive, 
    isTrial, 
    isExpired,
    isLoading, 
    error, 
    trialEndDate,
    verifyStripeSession,
    checkSubscription
  } = useSubscriptionStatus();

  // Handle Stripe session verification on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      verifyStripeSession(sessionId).then((result) => {
        if (result.success) {
          toast({
            title: result.isTrial ? "🎉 Free Trial Activated!" : "✅ Subscription Active!",
            description: result.message,
            variant: "default",
          });
        } else {
          toast({
            title: "Verification Failed",
            description: result.error,
            variant: "destructive",
          });
        }
      });
      
      // Clean URL after verification
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, [verifyStripeSession]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-4" />
            <p className="text-gray-600">Verifying your subscription...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Paywall for non-subscribers
  if (!isActive || (isExpired && !isActive)) {
    return (
      <SubscriptionPaywall 
        error={error || "Please activate your subscription to continue"} 
        onRetry={checkSubscription}
      />
    );
  }

  // Premium dashboard for active subscribers
  return (
    <div>
      <TrialStatus trialEndDate={trialEndDate} isExpired={isExpired} />
      <PremiumDashboard />
    </div>
  );
}