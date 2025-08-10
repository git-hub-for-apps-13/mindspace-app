import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Home, RefreshCw, Quote } from "lucide-react";
import { Link } from "wouter";

interface InspirationalQuote {
  text: string;
  author: string;
  category: string;
}

export default function Inspiration() {
  const [currentQuote, setCurrentQuote] = useState<InspirationalQuote | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Curated inspirational quotes from various sources
  const inspirationalQuotes: InspirationalQuote[] = [
    {
      text: "Be yourself; everyone else is already taken.",
      author: "Oscar Wilde",
      category: "authenticity"
    },
    {
      text: "Two things are infinite: the universe and human stupidity; and I'm not sure about the universe.",
      author: "Albert Einstein",
      category: "wisdom"
    },
    {
      text: "So many books, so little time.",
      author: "Frank Zappa",
      category: "learning"
    },
    {
      text: "A room without books is like a body without a soul.",
      author: "Marcus Tullius Cicero",
      category: "knowledge"
    },
    {
      text: "Be who you are and say what you feel, because those who mind don't matter, and those who matter don't mind.",
      author: "Bernard M. Baruch",
      category: "authenticity"
    },
    {
      text: "You know you're in love when you can't fall asleep because reality is finally better than your dreams.",
      author: "Dr. Seuss",
      category: "love"
    },
    {
      text: "You only live once, but if you do it right, once is enough.",
      author: "Mae West",
      category: "life"
    },
    {
      text: "Be the change that you wish to see in the world.",
      author: "Mahatma Gandhi",
      category: "change"
    },
    {
      text: "In three words I can sum up everything I've learned about life: it goes on.",
      author: "Robert Frost",
      category: "resilience"
    },
    {
      text: "If you want to know what a man's like, take a good look at how he treats his inferiors, not his equals.",
      author: "J.K. Rowling",
      category: "character"
    },
    {
      text: "Don't walk in front of me… I may not follow. Don't walk behind me… I may not lead. Walk beside me… just be my friend.",
      author: "Albert Camus",
      category: "friendship"
    },
    {
      text: "No one can make you feel inferior without your consent.",
      author: "Eleanor Roosevelt",
      category: "self-worth"
    },
    {
      text: "If you tell the truth, you don't have to remember anything.",
      author: "Mark Twain",
      category: "honesty"
    },
    {
      text: "A friend is someone who knows all about you and still loves you.",
      author: "Elbert Hubbard",
      category: "friendship"
    },
    {
      text: "To live is the rarest thing in the world. Most people just exist.",
      author: "Oscar Wilde",
      category: "living"
    },
    {
      text: "That which does not kill us makes us stronger.",
      author: "Friedrich Nietzsche",
      category: "strength"
    },
    {
      text: "Live as if you were to die tomorrow. Learn as if you were to live forever.",
      author: "Mahatma Gandhi",
      category: "learning"
    },
    {
      text: "We are all in the gutter, but some of us are looking at the stars.",
      author: "Oscar Wilde",
      category: "hope"
    },
    {
      text: "It is better to be hated for what you are than to be loved for what you are not.",
      author: "André Gide",
      category: "authenticity"
    },
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
      category: "passion"
    }
  ];

  const getRandomQuote = () => {
    setIsLoading(true);
    // Simulate a brief loading state for better user experience
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * inspirationalQuotes.length);
      setCurrentQuote(inspirationalQuotes[randomIndex]);
      setIsLoading(false);
    }, 300);
  };

  useEffect(() => {
    getRandomQuote();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Link href="/landing" className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">
                Mind Space
              </h1>
            </Link>
            <Link href="/landing">
              <Button variant="outline" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
          </div>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Encouragement and Inspiration</h2>
          <p className="text-gray-600">Find motivation and positivity to support your mental health journey</p>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="flex items-center justify-center gap-3 text-2xl">
                <Quote className="h-8 w-8 text-purple-600" />
                Daily Inspiration
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              {currentQuote && !isLoading ? (
                <div className="text-center space-y-6">
                  <blockquote className="text-2xl md:text-3xl font-serif text-gray-800 leading-relaxed italic">
                    "{currentQuote.text}"
                  </blockquote>
                  <div className="space-y-2">
                    <p className="text-xl font-semibold text-purple-700">
                      — {currentQuote.author}
                    </p>
                    <div className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium capitalize">
                      {currentQuote.category}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-6">
                  <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/3 mx-auto"></div>
                  </div>
                </div>
              )}
              
              <div className="flex justify-center mt-8">
                <Button 
                  onClick={getRandomQuote}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 text-lg"
                >
                  <RefreshCw className={`h-5 w-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  New Quote
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Content */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg text-purple-700">Mindful Moments</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">
                  Take a moment to reflect on these words. How do they resonate with your current journey? 
                  Consider journaling about what this quote means to you today.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg text-pink-700">Daily Practice</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">
                  Carry this inspiration with you throughout your day. Return here whenever you need 
                  a gentle reminder of your strength and potential.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}