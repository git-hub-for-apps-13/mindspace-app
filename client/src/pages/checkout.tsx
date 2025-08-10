import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ArrowLeft, Loader2, CreditCard, Shield, Lock, User, Mail } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ planType, onSuccess }: { planType: 'free' | 'premium', onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    // Validate customer info
    if (!customerInfo.name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return;
    }

    if (!customerInfo.email.trim() || !customerInfo.email.includes('@')) {
      toast({
        title: "Valid Email Required",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Save customer info to database
      await apiRequest('POST', '/api/save-customer-info', {
        name: customerInfo.name,
        email: customerInfo.email,
        planType
      });

      if (planType === 'free') {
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
        } else {
          toast({
            title: "Payment Successful",
            description: "Welcome to Journaling Mind Space Premium!",
          });
          onSuccess();
        }
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Customer Information */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 text-sm font-medium text-gray-700">
          <User className="h-4 w-4" />
          <span>Customer Information</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={customerInfo.email}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
        </div>
      </div>

      {/* Payment Information */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 text-sm font-medium text-gray-700">
          <CreditCard className="h-4 w-4" />
          <span>Payment Information</span>
        </div>
        <PaymentElement 
          options={{
            layout: 'tabs'
          }}
        />
      </div>

      <Button 
        type="submit" 
        disabled={!stripe || isLoading} 
        className="w-full"
      >
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processing...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <CreditCard className="h-4 w-4" />
            <span>
              {planType === 'free' ? 'Start Free Trial' : 'Subscribe Now'}
            </span>
          </div>
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [planType, setPlanType] = useState<'free' | 'premium'>('free');
  const [isLoading, setIsLoading] = useState(true);
  const [, navigate] = useLocation();

  useEffect(() => {
    // Get plan type from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const plan = urlParams.get('plan') as 'free' | 'premium' || 'free';
    setPlanType(plan);

    // Create payment intent based on plan
    const createPaymentIntent = async () => {
      try {
        setIsLoading(true);
        
        let response;
        if (plan === 'free') {
          // Create setup intent for free trial
          response = await apiRequest("POST", "/api/create-checkout-session", {
            planType: 'free'
          });
        } else {
          // Create payment intent for premium
          response = await apiRequest("POST", "/api/create-checkout-session", {
            planType: 'premium'
          });
        }

        const data = await response.json();
        setClientSecret(data.clientSecret);
      } catch (error) {
        console.error('Error creating payment intent:', error);
      } finally {
        setIsLoading(false);
      }
    };

    createPaymentIntent();
  }, []);

  const onSuccess = () => {
    if (planType === 'free') {
      navigate('/success');
    } else {
      navigate('/subscription-success');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-gray-600">Loading payment information...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8">
            <div className="text-center">
              <p className="text-gray-600 mb-4">Unable to load payment information</p>
              <Button onClick={() => navigate('/subscription')} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Plans
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/subscription')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Plans
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Complete Your {planType === 'free' ? 'Free Trial' : 'Premium'} Setup
            </h1>
            <p className="text-gray-600">
              Enter your payment information to {planType === 'free' ? 'start your 7-day free trial' : 'subscribe to Journaling Mind Space Premium'}
            </p>
          </div>

          {/* Plan Summary */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Plan Summary</span>
                <Badge variant={planType === 'free' ? 'secondary' : 'default'}>
                  {planType === 'free' ? 'Free Trial' : 'Premium'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {planType === 'free' ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>7-Day Free Trial</span>
                    <span className="font-semibold">$0.00</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Then $3.99/month</span>
                    <span>Cancel anytime</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Monthly Premium Subscription</span>
                    <span className="font-semibold">$3.99</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span>Cancel anytime</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>Payment Information</span>
              </CardTitle>
              <CardDescription>
                Your payment information is secure and encrypted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm planType={planType} onSuccess={onSuccess} />
              </Elements>
              
              {/* Security Notice */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Shield className="h-4 w-4" />
                  <span>Secured by Stripe</span>
                  <Lock className="h-4 w-4" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Your payment information is encrypted and secure. We never store your credit card details.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}