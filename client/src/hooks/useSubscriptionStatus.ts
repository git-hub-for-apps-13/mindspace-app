import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/queryClient';

export interface SubscriptionStatus {
  isActive: boolean;
  isTrial: boolean;
  isExpired: boolean;
  isLoading: boolean;
  error: string | null;
  trialEndDate?: string;
}

export function useSubscriptionStatus() {
  const [status, setStatus] = useState<SubscriptionStatus>({
    isActive: false,
    isTrial: false,
    isExpired: false,
    isLoading: true,
    error: null,
  });

  const checkSubscription = async () => {
    try {
      setStatus(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest('GET', '/api/subscription/status');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to check subscription');
      }
      
      setStatus({
        isActive: data.subscriptionStatus === 'active' || data.subscriptionStatus === 'trial',
        isTrial: data.subscriptionStatus === 'trial',
        isExpired: data.subscriptionStatus === 'expired',
        isLoading: false,
        error: null,
        trialEndDate: data.trialEndDate,
      });
    } catch (error: any) {
      console.error('Subscription check failed:', error);
      setStatus({
        isActive: false,
        isTrial: false,
        isExpired: false,
        isLoading: false,
        error: error.message || 'Failed to verify subscription',
      });
    }
  };

  const verifyStripeSession = async (sessionId: string) => {
    try {
      setStatus(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest('GET', `/api/subscription/verify?session_id=${sessionId}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Session verification failed');
      }
      
      if (data.success) {
        setStatus({
          isActive: true,
          isTrial: data.isTrial || false,
          isExpired: false,
          isLoading: false,
          error: null,
          trialEndDate: data.trialEndDate,
        });
        return { success: true, message: data.message, isTrial: data.isTrial };
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      console.error('Session verification failed:', error);
      setStatus({
        isActive: false,
        isTrial: false,
        isExpired: false,
        isLoading: false,
        error: error.message || 'Session verification failed',
      });
      return { success: false, error: error.message };
    }
  };

  useEffect(() => {
    checkSubscription();
  }, []);

  return {
    ...status,
    checkSubscription,
    verifyStripeSession,
  };
}