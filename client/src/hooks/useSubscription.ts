import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SubscriptionStatus {
  subscriptionStatus: string;
  isTrialActive: boolean;
  isPremium: boolean;
  trialEndsAt: string | null;
}

export function useSubscription() {
  const { data: subscription, isLoading } = useQuery({
    queryKey: ["/api/subscription/status"],
    retry: false,
  });

  const hasAccess = (feature: string): boolean => {
    if (!subscription) return false;
    
    // Voice & Text Journaling is available to trial and premium users
    if (feature === "journaling") {
      return subscription.isTrialActive || subscription.isPremium;
    }
    
    // All other features require premium subscription
    return subscription.isPremium;
  };

  const getTrialDaysRemaining = (): number => {
    if (!subscription?.trialEndsAt || subscription.isPremium) return 0;
    
    const trialEnd = new Date(subscription.trialEndsAt);
    const now = new Date();
    const diffTime = trialEnd.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  return {
    subscription,
    isLoading,
    hasAccess,
    isTrialActive: subscription?.isTrialActive || false,
    isPremium: subscription?.isPremium || false,
    trialDaysRemaining: getTrialDaysRemaining(),
    subscriptionStatus: subscription?.subscriptionStatus || 'trial',
  };
}