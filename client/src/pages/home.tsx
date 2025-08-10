import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, BookOpen, BarChart3, Calendar, PenTool, MessageSquare, Lightbulb, Share2 } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                Journaling MindSpace - The Bipolar Mind
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">
            Welcome to Your Mental Health Journey
          </h1>
          <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
            Track your moods, discover patterns, and build healthy habits with AI-powered insights designed specifically for bipolar support.
          </p>
        </div>

        {/* Main Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* Daily Journal */}
          <Link href="/journal">
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-emerald-200 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <PenTool className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold text-neutral-900">Daily Journal</CardTitle>
                <CardDescription className="text-neutral-600">
                  Write or speak your thoughts with AI-powered mood analysis
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          {/* Summary & Insights */}
          <Link href="/summary">
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-blue-200 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold text-neutral-900">Summary & Insights</CardTitle>
                <CardDescription className="text-neutral-600">
                  View your patterns, trends, and AI-generated insights
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          {/* Habit Tracking */}
          <Link href="/habits">
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-teal-200 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold text-neutral-900">Habit Tracking</CardTitle>
                <CardDescription className="text-neutral-600">
                  Build consistency with streak tracking and reminders
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Quick Stats or Recent Activity Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-white/80 backdrop-blur-sm border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-emerald-600" />
                Quick Start
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-neutral-600">Ready to begin your mental health journey?</p>
                <Link href="/journal">
                  <Button className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white">
                    Start Your First Journal Entry
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Your Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-neutral-600">
                  Track your progress and discover patterns in your mental health journey with personalized insights.
                </p>
                <Link href="/summary">
                  <Button variant="outline" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50">
                    View Your Insights
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}