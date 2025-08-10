
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowLeft, Loader2 } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

const CheckoutForm = ({ onSuccess, selectedPlan }: { onSuccess: () => void, selectedPlan: 'free' | 'premium' }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    if (selectedPlan === 'free') {
      // For free trial, confirm setup intent
      const { error } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/success`,
        },
      });

      if (error) {
        toast({
          title: "Trial Setup Failed",
          description: error.message,
          variant: "destructive",
        });
        setIsLoading(false);
      } else {
        toast({
          title: "Free Trial Started!",
          description: "Welcome to your 7-day free trial of Journaling Mind Space!",
        });
        onSuccess();
      }
    } else {
      // For premium, confirm payment
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/subscription-success`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
        setIsLoading(false);
      } else {
        toast({
          title: "Payment Successful",
          description: "Welcome to Journaling Mind Space Premium!",
        });
        onSuccess();
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement 
        options={{
          layout: 'tabs'
        }}
      />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading} 
        className="w-full bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {selectedPlan === 'free' ? 'Starting Free Trial...' : 'Processing Payment...'}
          </>
        ) : (
          selectedPlan === 'free' ? 'Start 7-Day FREE Trial' : 'Subscribe for $2.99/month'
        )}
      </Button>
    </form>
  );
};

const PlanSelection = ({ onSelectPlan, isCreatingPayment }: { onSelectPlan: (plan: 'free' | 'premium') => void, isCreatingPayment: boolean }) => {

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Choose Your Plan</h1>
        <p className="text-gray-800 font-medium">Start your mental health journey with the right plan for you</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Free Trial Plan */}
        <Card className="relative">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Free Trial</CardTitle>
              <Badge variant="secondary" className="bg-green-100 text-green-800">100% FREE for 7 Days</Badge>
            </div>
            <CardDescription>
              Perfect for getting started with mood journaling (Demo Version)
            </CardDescription>
            <div className="pt-2">
              <span className="text-3xl font-bold text-green-600">$0</span>
              <span className="text-gray-600">/week</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">Voice & Text Mood Journaling</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">Basic AI mood analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">7-day access</span>
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="text-sm text-green-800 font-medium">
                • No charge today
              </div>
              <div className="text-sm text-green-800">
                • Cancel anytime before trial ends
              </div>
              <div className="text-sm text-green-800">
                • Only $3.99/month after trial
              </div>
            </div>
            <Button 
              onClick={() => onSelectPlan('free')}
              variant="outline" 
              className="w-full border-green-500 text-green-700 hover:bg-green-50"
              disabled={isCreatingPayment}
            >
              {isCreatingPayment ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Trial...
                </>
              ) : (
                "Start 7-Day FREE Trial"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className="relative border-blue-500 shadow-lg">
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-gradient-to-r from-blue-600 to-teal-600 text-white">Most Popular</Badge>
          </div>
          <CardHeader>
            <CardTitle className="text-xl font-black text-black text-center">Premium Plan</CardTitle>
            <CardDescription className="text-black font-bold text-base">
              Complete mental and physical tracking and graphing to correlate physical habits with mental changes
            </CardDescription>
            <div className="pt-2">
              <span className="text-3xl font-bold">$3.99</span>
              <span className="text-gray-600">/month</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Text and Voice-to-text Mood Journaling in 21+ languages</span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Advanced AI insights & analysis with instant suggestions of how to deal with specific thoughts and moods</span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Comprehensive daily habit tracking of food, medicines, sleep, and activity to integrate and analyze how these habits affect your daily mood and thought patterns</span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Shareable healthcare reports in graph format of moods and daily habits individually and collectively</span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Crisis support resources</span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-black font-bold text-lg">•</span>
                <span className="text-sm">Community resources</span>
              </div>
            </div>
            <Button 
              onClick={() => onSelectPlan('premium')}
              className="w-full bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
            >
              Subscribe Now
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default function Subscription() {
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);
  const [, setLocation] = useLocation();

  const handlePlanSelection = (plan: 'free' | 'premium') => {
    // Redirect to checkout page with the selected plan
    setLocation(`/checkout?plan=${plan}`);
  };

  const handlePaymentSuccess = () => {
    // Set trial access for immediate use
    localStorage.setItem('trialAccess', 'true');
    localStorage.setItem('trialStartDate', new Date().toISOString());

    setTimeout(() => {
      setLocation('/success');
    }, 2000);
  };

  if (isCreatingPayment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" aria-label="Loading"/>
          <div className="text-lg font-bold text-gray-900">
            {selectedPlan === 'free' ? 'Starting Free Trial...' : 'Setting Up Payment...'}
          </div>
          <div className="text-sm font-medium text-gray-800">
            {selectedPlan === 'free' ? 'Activating your 7-day trial access' : 'Preparing secure checkout form'}
          </div>
        </div>
      </div>
    );
  }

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

      <div className="container mx-auto px-4 py-12">
        <PlanSelection onSelectPlan={handlePlanSelection} isCreatingPayment={isCreatingPayment} />
      </div>
    </div>
  );
}
