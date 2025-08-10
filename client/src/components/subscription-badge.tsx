import { useSubscription } from "@/hooks/useSubscription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Clock, Zap } from "lucide-react";
import { useLocation } from "wouter";

export function SubscriptionBadge() {
  const { subscription, isTrialActive, isPremium, trialDaysRemaining } = useSubscription();
  const [, setLocation] = useLocation();

  if (isPremium) {
    return (
      <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
        <Crown className="w-3 h-3 mr-1" />
        Premium
      </Badge>
    );
  }

  if (isTrialActive) {
    return (
      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
        <Clock className="w-3 h-3 mr-1" />
        Trial: {trialDaysRemaining} days left
      </Badge>
    );
  }

  return (
    <Badge variant="destructive">
      Trial Expired
    </Badge>
  );
}

export function SubscriptionPrompt({ feature }: { feature: string }) {
  const { hasAccess, isTrialActive, isPremium, trialDaysRemaining } = useSubscription();
  const [, setLocation] = useLocation();

  if (hasAccess(feature)) {
    return null;
  }

  return (
    <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50">
      <CardHeader className="text-center">
        <CardTitle className="text-xl text-yellow-800 flex items-center justify-center gap-2">
          <Crown className="w-5 h-5" />
          Premium Feature
        </CardTitle>
        <CardDescription className="text-yellow-700">
          {isTrialActive 
            ? `Your trial includes Voice & Text Journaling only. Unlock all features with Premium!`
            : `This feature requires a Premium subscription. Start with our 7-day free trial!`
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-center text-sm text-yellow-700">
            <Zap className="w-4 h-4 mr-2" />
            <span>Full access to all mental health features</span>
          </div>
          <div className="flex items-center justify-center text-sm text-yellow-700">
            <Zap className="w-4 h-4 mr-2" />
            <span>Advanced AI insights and analytics</span>
          </div>
          <div className="flex items-center justify-center text-sm text-yellow-700">
            <Zap className="w-4 h-4 mr-2" />
            <span>Comprehensive habit tracking</span>
          </div>
        </div>
        <Button 
          onClick={() => setLocation('/subscription')}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
        >
          {isTrialActive ? 'Upgrade to Premium' : 'Start Free Trial'}
        </Button>
      </CardContent>
    </Card>
  );
}