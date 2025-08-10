import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Heart, TrendingUp, Shield, Calendar, Mic, Users, BarChart3, Target, BookOpen, Zap } from "lucide-react";
import { LoginDialog } from "../components/auth/login-dialog";
import { SignupDialog } from "../components/auth/signup-dialog";
import { useLocation } from "wouter";
import { t } from "@/lib/i18n";
import React from 'react';

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [, setLocation] = useLocation();

  // SEO metadata for bipolar disorder community
  React.useEffect(() => {
    document.title = "Journaling Mind Space - The Bipolar Mind | Mood Tracker & Mental Health Support";
    const metaDescription = "Track your moods, food, sleep, exercise, and medicines while building resilience and reclaiming balance. The trusted bipolar therapy app promoting hope, stability, and control.";
    const metaKeywords = "bipolar disorder app, mood tracker, mental health journal, bipolar therapy, medication reminder, mood stabilizer, bipolar support, depression tracker, mania tracker, emotional regulation, mental wellness, therapy tools, crisis support, DBT skills, hope, stability, control, confidence, calm, clarity";

    let descriptionMeta = document.querySelector('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement('meta');
      descriptionMeta.setAttribute('name', 'description');
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.setAttribute('content', metaDescription);

    let keywordsMeta = document.querySelector('meta[name="keywords"]');
    if (!keywordsMeta) {
      keywordsMeta = document.createElement('meta');
      keywordsMeta.setAttribute('name', 'keywords');
      document.head.appendChild(keywordsMeta);
    }
    keywordsMeta.setAttribute('content', metaKeywords);
  }, []);

  const navigateToPage = (path: string) => {
    setLocation(path);
    // Scroll to top after navigation
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const features = [
    // First row (positions 1-4)
    {
      icon: Mic,
      title: t('landing.voiceJournaling.title'),
      description: t('landing.voiceJournaling.description'),
      action: () => navigateToPage("/journal")
    },
    {
      icon: Calendar,
      title: t('landing.habitBuilding.title'),
      description: t('landing.habitBuilding.description'),
      action: () => navigateToPage("/habits")
    },
    {
      icon: Target,
      title: t('landing.dbtGoalSetting.title'),
      description: t('landing.dbtGoalSetting.description'),
      action: () => navigateToPage("/dbt-goal-setting")
    },
    {
      icon: Shield,
      title: t('landing.crisisDetection.title'),
      description: t('landing.crisisDetection.description'),
      action: () => navigateToPage("/crisis-support")
    },
    // Second row (positions 5-8)
    {
      icon: TrendingUp,
      title: "Comprehensive Data Tracking & Shareable Reports",
      description: "Mood and habit patterns graphed to share with your healthcare providers",
      action: () => navigateToPage("/mood-tracking")
    },
    {
      icon: Heart,
      title: t('landing.encouragement.title'),
      description: t('landing.encouragement.description'),
      action: () => navigateToPage("/inspiration")
    },
    {
      icon: Users,
      title: "Community and Resources",
      description: "Connect with supportive communities, inspiring stories, and helpful resources",
      action: () => navigateToPage("/community-resources")
    },
    // Third row (position 9)
    {
      icon: Heart,
      title: t('landing.multilingualSupport.title'),
      description: t('landing.multilingualSupport.description'),
      action: () => navigateToPage("/language-selection")
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                Journaling Mind Space - The Bipolar Mind
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setLocation('/subscription')}
                className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-6 py-2 rounded-full"
              >
                Get Started
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setShowLogin(true)}
                className="text-slate-800 hover:text-emerald-700 px-6 py-2 font-medium"
              >
                Log In
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-4" style={{ lineHeight: '1.3' }}>
            <h1 className="text-5xl md:text-6xl font-semibold font-serif" style={{ lineHeight: '1.3', paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
              <span className="block bg-gradient-to-r from-emerald-500 to-blue-500 bg-clip-text text-transparent" style={{ paddingTop: '0.25rem', paddingBottom: '0.25rem' }}>
                Journaling your Mind Space
              </span>
            </h1>
          </div>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            Living with bipolar disorder can feel overwhelming - but you're not alone. Journaling Mind Space - The Bipolar Mind offers a calm, private space to track moods, process thoughts, and gently notice your patterns. This is a safe place to pause, reflect, and understand your emotional world - one&nbsp;day&nbsp;at&nbsp;a&nbsp;time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              onClick={() => navigateToPage('/subscription')}
              className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-16 py-6 text-lg flex flex-col items-center leading-relaxed min-h-[80px] w-full max-w-2xl"
            >
              <span>Get Started on your Journey to taking control of your life.</span>
              <span className="text-lg mt-1">CLICK HERE</span>
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => setShowLogin(true)}
              className="border-blue-600 text-blue-800 hover:bg-blue-50 px-8 py-6 text-lg flex flex-col items-center leading-relaxed min-h-[80px]"
            >
              <span>Already have an account?</span>
              <span className="text-lg mt-1">Log In</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-blue-500 mb-4">
            Bipolar Therapy App Designed for Real Life
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Evidence-based tools promoting hope, stability, confidence, calm, and clarity. 
            Built by and for the bipolar community to help you thrive, not just survive.
          </p>
        </div>

        {/* First two rows - 8 tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {features.slice(0, 8).map((feature, index) => (
            <Card 
              key={index} 
              className="hover:shadow-lg transition-all duration-300 border-0 bg-white/60 backdrop-blur-sm cursor-pointer hover:scale-105"
              onClick={feature.action}
            >
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Third row - Multilingual Support */}
        {features.length > 8 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 justify-start">
            {features.slice(8).map((feature, index) => (
              <Card 
                key={index + 8} 
                className="hover:shadow-lg transition-all duration-300 border-0 bg-white/60 backdrop-blur-sm cursor-pointer hover:scale-105"
                onClick={feature.action}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Benefits Section */}
      <section className="bg-white/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6 whitespace-nowrap">
                Why Journaling Mind Space Works
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Shield className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Private & Secure</h3>
                    <p className="text-slate-600">Your mental health data is encrypted and protected with enterprise-grade security.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Brain className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Scientifically Informed</h3>
                    <p className="text-slate-600">Built with input from mental health professionals and evidence-based practices.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Heart className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Personalized Care</h3>
                    <p className="text-slate-600">AI adapts to your unique patterns and provides tailored insights and support.</p>
                  </div>
                </div>
              </div>
              
              {/* Privacy Statement Box */}
              <div className="bg-blue-100 border border-blue-300 rounded-xl p-6 mt-8">
                <p className="text-slate-900 leading-relaxed">
                  While this app doesn't collect protected health information and therefore is not covered by HIPAA, we care deeply about your privacy. What you choose to write stays yours. Only you can share it.
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-emerald-100 to-blue-100 rounded-2xl p-8 text-center">
              <div className="text-6xl font-bold text-emerald-600 mb-2">89%</div>
              <p className="text-slate-700 mb-4">of users report improved mood awareness within 30 days</p>
              <Button 
                onClick={() => navigateToPage('/subscription')}
                className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white"
              >
                Start Your Journey
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-emerald-500 to-blue-600 rounded-3xl p-8 md:p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Take Control?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands who have found clarity and support through intelligent mood tracking.
          </p>
          <Button 
            size="lg"
            onClick={() => navigateToPage('/subscription')}
            className="bg-white text-emerald-600 hover:bg-gray-50 px-8 py-4 text-lg font-semibold"
          >
            Start Free Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Journaling Mind Space - The Bipolar Mind</span>
            </div>
            <p className="text-slate-400 text-sm">
              © 2025 Journaling Mind Space - The Bipolar Mind. Empowering mental health through technology.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Dialogs */}
      <LoginDialog open={showLogin} onOpenChange={setShowLogin} onSignupClick={() => {
        setShowLogin(false);
        setShowSignup(true);
      }} />
      <SignupDialog open={showSignup} onOpenChange={setShowSignup} onLoginClick={() => {
        setShowSignup(false);
        setShowLogin(true);
      }} />
    </div>
  );
}