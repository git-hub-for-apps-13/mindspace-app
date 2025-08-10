import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, ArrowLeft, Phone, MessageSquare, Users, Heart, FileText, Shield } from "lucide-react";
import { useLocation } from "wouter";
import { t } from "@/lib/i18n";

export default function CrisisSupport() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50">
      {/* Header with MindSpace Logo */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button 
              onClick={() => setLocation('/landing')}
              className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                Journaling Mind Space - The Bipolar Mind
              </span>
            </button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={() => setLocation('/landing')}
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.history.back()}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              BACK
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-neutral-900 mb-4">{t('crisis.title')}</h1>
            <p className="text-lg text-neutral-600">
              In a mental health crisis, it is important to act quickly and get help. Here are the steps someone should take:
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Emergency Section */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm border-l-4 border-l-red-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-red-700">
                🚨 {t('crisis.emergency')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-neutral-700">
                <p>
                  <strong>Call 911</strong> (or your country's emergency number) if there is an immediate threat to life or safety—such as suicidal behavior, self-harm, or danger to others.
                </p>
                <p>
                  Tell the dispatcher it's a mental health crisis so they can send the appropriate help (some areas have crisis-trained responders).
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Crisis Support Lines */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm border-l-4 border-l-blue-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-blue-700">
                <Phone className="h-6 w-6" />
                {t('crisis.supportLines')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-neutral-700">
                <div>
                  <strong>988 Suicide & Crisis Lifeline:</strong> Dial 988 (24/7, confidential, free)
                </div>
                <div>
                  <strong>Crisis Text Line:</strong> Text HELLO to 741741
                </div>
                <div>
                  <strong>National Alliance on Mental Illness (NAMI) Helpline:</strong> 1-800-950-NAMI (6264)
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Non-Emergency Support */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm border-l-4 border-l-green-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-green-700">
                🧠 If it's not an emergency but still serious:
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-neutral-700">
                <p>
                  <strong>Reach out to a mental health professional:</strong> therapist, psychiatrist, or primary care provider.
                </p>
                <p>
                  <strong>Contact a mobile crisis team</strong> in your area if available—they often come to your location and provide on-site help.
                </p>
                <p>
                  <strong>Go to the nearest emergency room</strong> if no other resources are immediately available.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* For Friends/Family */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm border-l-4 border-l-purple-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-purple-700">
                <Users className="h-6 w-6" />
                What a friend/family member can do:
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-neutral-700">
                <p>
                  <strong>Stay calm and present.</strong> Listen without judgment.
                </p>
                <p>
                  <strong>Ask directly:</strong> "Are you thinking about hurting yourself?"
                </p>
                <p>
                  <strong>Don't leave the person alone</strong> if they are at risk.
                </p>
                <p>
                  <strong>Help them contact professionals</strong> or drive them to a safe place (clinic, ER).
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Prevention Tools */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm border-l-4 border-l-orange-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-orange-700">
                <FileText className="h-6 w-6" />
                Other tools to have in place:
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-neutral-700">
                <p>
                  <strong>A crisis plan or safety plan:</strong> a written list of signs, coping strategies, and emergency contacts.
                </p>
                <p>
                  <strong>Keep medications organized</strong> and access to means of self-harm limited.
                </p>
                <p>
                  <strong>Use support networks:</strong> friends, family, support groups.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Return to App */}
          <div className="text-center pt-6">
            <Button 
              onClick={() => setLocation('/landing')}
              className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-8 py-3"
            >
              Return to MindSpace
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}