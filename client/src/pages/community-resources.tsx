import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, ArrowLeft, Globe, BookOpen, Headphones, Users, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";

export default function CommunityResources() {
  const [, setLocation] = useLocation();

  const websites = [
    {
      name: "NAMI (National Alliance on Mental Illness)",
      description: "Offers peer-led support groups, educational resources, and inspirational recovery stories. Their \"You Are Not Alone\" series shares real-life experiences.",
      url: "https://nami.org"
    },
    {
      name: "DBSA (Depression and Bipolar Support Alliance)",
      description: "Peer support groups, inspirational recovery stories, and wellness tools. Focus on empowerment and long-term wellness.",
      url: "https://dbsalliance.org"
    },
    {
      name: "Mind",
      description: "UK-based mental health charity providing information, support, and advocacy for people with mental health problems including bipolar disorder.",
      url: "https://www.mind.org.uk"
    },
    {
      name: "The Mighty",
      description: "Personal stories from people with bipolar disorder. Encouraging articles and community support.",
      url: "https://themighty.com"
    }
  ];

  const books = [
    {
      title: "\"An Unquiet Mind\" by Kay Redfield Jamison",
      description: "A deeply personal and inspirational memoir by a psychologist living with bipolar disorder."
    },
    {
      title: "\"Touched with Fire\" by Kay Redfield Jamison",
      description: "Explores the link between creativity and bipolar disorder—uplifting for artists and creatives."
    },
    {
      title: "\"Madness: A Bipolar Life\" by Marya Hornbacher",
      description: "Honest, raw, and ultimately hopeful memoir."
    },
    {
      title: "\"The Bipolar Journey: Practical Strategies for Daily Life, Self-Care, Overcoming Stigma and Living BOLDLY\" by Ivette Smith",
      description: "4.8 out of 5 stars (16 reviews) - Paperback $14.99",
      url: "https://amzn.to/4f9lGVE"
    }
  ];

  const podcasts = [
    {
      title: "\"The Bipolar Battle\"",
      description: "Hosted by someone with bipolar disorder who shares tools and encouragement."
    },
    {
      title: "\"Mental Illness Happy Hour\"",
      description: "Interviews with comedians, authors, and everyday people dealing with mental health issues."
    },
    {
      title: "\"The Hilarious World of Depression\"",
      description: "While focused broadly on mental health, it includes bipolar guests and emphasizes hope through humor."
    }
  ];

  const socialMedia = [
    {
      name: "@BipolarBarbie (Instagram/YouTube)",
      description: "Raw, real, and often funny takes on living with bipolar."
    },
    {
      name: "Julie A. Fast (YouTube/blog)",
      description: "Offers positive, practical guidance and hope."
    }
  ];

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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <h1 className="text-3xl font-bold text-neutral-900 mb-4">Community and Resources</h1>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Connect with supportive communities, find inspiring stories, and discover helpful resources for your bipolar disorder journey.
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {/* Websites & Online Communities */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-blue-700">
                💻 Websites & Online Communities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {websites.map((website, index) => (
                  <div key={index} className="border-l-4 border-l-blue-400 pl-4 py-2">
                    <h3 className="font-semibold text-neutral-900 mb-2 flex items-center gap-2">
                      <a 
                        href={website.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                      >
                        {website.name}
                      </a>
                      <ExternalLink className="h-4 w-4 text-blue-600" />
                    </h3>
                    <p className="text-neutral-700 leading-relaxed">{website.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Books */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-green-700">
                <BookOpen className="h-6 w-6" />
                📚 Books
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {books.map((book, index) => (
                  <div key={index} className="border-l-4 border-l-green-400 pl-4 py-2">
                    <h3 className="font-semibold text-neutral-900 mb-2 flex items-center gap-2">
                      {book.url ? (
                        <a 
                          href={book.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-800 hover:underline transition-colors"
                        >
                          {book.title}
                        </a>
                      ) : (
                        book.title
                      )}
                      {book.url && <ExternalLink className="h-4 w-4 text-green-600" />}
                    </h3>
                    <p className="text-neutral-700 leading-relaxed">{book.description}</p>
                    {book.url && (
                      <p className="text-sm text-green-600 mt-2">
                        <a 
                          href={book.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          Available on Amazon →
                        </a>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Podcasts */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-purple-700">
                <Headphones className="h-6 w-6" />
                🎧 Podcasts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {podcasts.map((podcast, index) => (
                  <div key={index} className="border-l-4 border-l-purple-400 pl-4 py-2">
                    <h3 className="font-semibold text-neutral-900 mb-2">{podcast.title}</h3>
                    <p className="text-neutral-700 leading-relaxed">{podcast.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Social Media & YouTube Channels */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-orange-700">
                <Users className="h-6 w-6" />
                🧠 Social Media & YouTube Channels
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {socialMedia.map((channel, index) => (
                  <div key={index} className="border-l-4 border-l-orange-400 pl-4 py-2">
                    <h3 className="font-semibold text-neutral-900 mb-2">{channel.name}</h3>
                    <p className="text-neutral-700 leading-relaxed">{channel.description}</p>
                  </div>
                ))}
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

          {/* Disclaimer */}
          <div className="mt-8">
            <Card className="bg-blue-50/50 border-blue-200">
              <CardContent className="p-6">
                <p className="text-sm text-blue-700 text-center">
                  <strong>Note:</strong> These resources are provided for informational purposes. Always consult with healthcare professionals for personalized medical advice and treatment decisions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}