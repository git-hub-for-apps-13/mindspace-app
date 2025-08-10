import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, Target, Heart, Shield, Users, Lightbulb, CheckCircle, Home, Check, X, Edit2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { t } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

interface GoalStep {
  id: string;
  description: string;
  targetDate: string;
  completed: boolean;
}

interface Goal {
  id: string;
  description: string;
  entryDate: string;
  targetCompletionDate: string;
  steps: GoalStep[];
  completed: boolean;
}

export default function DBTGoalSetting() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Goals state management
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState<Goal>({
    id: '',
    description: '',
    entryDate: new Date().toISOString().split('T')[0],
    targetCompletionDate: '',
    steps: [
      { id: 'step1', description: '', targetDate: '', completed: false },
      { id: 'step2', description: '', targetDate: '', completed: false },
      { id: 'step3', description: '', targetDate: '', completed: false }
    ],
    completed: false
  });

  // Goal management functions
  const addGoal = () => {
    if (newGoal.description.trim()) {
      const goal = {
        ...newGoal,
        id: Date.now().toString(),
        steps: newGoal.steps.map(step => ({ ...step, id: `${Date.now()}_${step.id}` }))
      };
      setGoals([...goals, goal]);
      setNewGoal({
        id: '',
        description: '',
        entryDate: new Date().toISOString().split('T')[0],
        targetCompletionDate: '',
        steps: [
          { id: 'step1', description: '', targetDate: '', completed: false },
          { id: 'step2', description: '', targetDate: '', completed: false },
          { id: 'step3', description: '', targetDate: '', completed: false }
        ],
        completed: false
      });
      toast({
        title: "Goal Added",
        description: "Your goal has been successfully added to your tracking list.",
      });
    }
  };

  const updateGoal = (goalId: string, updates: Partial<Goal>) => {
    setGoals(goals.map(goal => 
      goal.id === goalId ? { ...goal, ...updates } : goal
    ));
  };

  const updateGoalStep = (goalId: string, stepId: string, updates: Partial<GoalStep>) => {
    setGoals(goals.map(goal => 
      goal.id === goalId 
        ? { 
            ...goal, 
            steps: goal.steps.map(step => 
              step.id === stepId ? { ...step, ...updates } : step
            ) 
          }
        : goal
    ));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(goals.filter(goal => goal.id !== goalId));
    toast({
      title: "Goal Deleted",
      description: "The goal has been removed from your tracking list.",
    });
  };

  const coreSkills = [
    {
      name: "Mindfulness",
      icon: Brain,
      description: "Being present and aware in the moment without judgment",
      examples: [
        "Observe your thoughts and feelings without trying to change them",
        "Practice breathing exercises during mood episodes",
        "Use the 'STOP' technique: Stop, Take a breath, Observe, Proceed mindfully",
        "Notice physical sensations during emotional moments"
      ],
      benefits: "Helps reduce impulsivity and increases emotional awareness during mood swings"
    },
    {
      name: "Distress Tolerance",
      icon: Shield,
      description: "Managing crisis situations and intense emotions without making them worse",
      examples: [
        "Use ice cubes or cold water on face during intense emotions",
        "Practice the TIPP technique (Temperature, Intense exercise, Paced breathing, Paired muscle relaxation)",
        "Distract yourself with activities when feeling overwhelmed",
        "Accept difficult situations you cannot change right now"
      ],
      benefits: "Prevents impulsive actions during manic or depressive episodes"
    },
    {
      name: "Emotion Regulation",
      icon: Heart,
      description: "Understanding and managing emotions effectively",
      examples: [
        "Use your Daily Journal in this App to track your thoughts and moods",
        "Use the PLEASE skills: treat Physical illness, balance Eating, avoid mood-Altering substances, balance Sleep, get Exercise",
        "Practice opposite action - do the opposite of what your emotion urges you to do",
        "Build mastery by doing activities that give you a sense of accomplishment"
      ],
      benefits: "Helps stabilize mood swings and reduces the severity of bipolar episodes"
    },
    {
      name: "Interpersonal Effectiveness",
      icon: Users,
      description: "Maintaining relationships while getting your needs met",
      examples: [
        "Use DEAR MAN: Describe, Express, Assert, Reinforce, Mindful, Appear confident, Negotiate",
        "Set healthy boundaries with family and friends",
        "Communicate your needs clearly during different mood states",
        "Practice saying no when you're feeling overwhelmed"
      ],
      benefits: "Maintains supportive relationships which are crucial for bipolar disorder management"
    }
  ];

  const goalSettingStrategies = [
    {
      title: "SMART Goals for Bipolar Management", 
      description: "Specific, Measurable, Achievable, Relevant, Time-bound goals",
      examples: [
        "Take medication at the same time every day for 30 days",
        "Sleep 7-9 hours per night for one week",
        "Journal mood daily for one month",
        "Attend therapy sessions consistently for 3 months"
      ]
    },
    {
      title: "Behavioral Activation",
      description: "Scheduling pleasant and meaningful activities",
      examples: [
        "Schedule one enjoyable activity daily during depressive episodes. Journal your depressive episodes and your feelings after rewarding yourself with a fun or pleasant activity.",
        "Break large tasks into smaller, manageable steps. Journal each of the small tasks daily, noting when you expect to reach your large task. Reward yourself when you meet your goal!",
        "Create routine activities that provide structure. Make your bed right when you get up, brush your teeth immediately after and next take a shower or bathe. Journal these accomplishments daily and reward yourself each Saturday if you have successfully done these three tasks every day of the week. Be PROUD of yourself!",
        "Plan social activities to maintain connections. At least once a week, make a plan and definitely follow through, to meet a friend for a movie, coffee, or a walk. Be excited and proud that you made this plan and that you followed through with it! Journal this accomplishment!"
      ]
    },
    {
      title: "Crisis Prevention Planning",
      description: "Preparing for mood episodes before they occur",
      examples: [
        "Identify early warning signs of mania and depression",
        "Create a list of people to contact during crisis",
        "Prepare coping strategies for different mood states",
        "Establish clear instructions for medication management"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header Banner */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100">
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
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">

        {/* Main Content */}
        <div className="space-y-8">
          {/* Back Button */}
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.history.back()}
              className="flex items-center gap-2 border-2 border-black hover:bg-gray-50 text-black"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              BACK
            </Button>
          </div>
          
          {/* Introduction Section */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">DBT & Goal Setting</h2>
                  <p className="text-lg text-gray-600 mt-1">Dialectical Behavior Therapy for Bipolar Disorder</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">What is DBT?</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Dialectical Behavior Therapy (DBT) is an evidence-based psychological treatment that teaches practical skills 
                  to manage difficult emotions and improve relationships. Originally developed for borderline personality disorder, 
                  DBT has proven highly effective for bipolar disorder management.
                </p>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">How DBT Helps with Bipolar Disorder</h3>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span><strong>Mood Stabilization:</strong> Helps reduce the intensity and frequency of mood swings</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span><strong>Impulse Control:</strong> Prevents destructive behaviors during manic episodes</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span><strong>Crisis Management:</strong> Provides tools for handling suicidal thoughts and self-harm urges</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span><strong>Relationship Stability:</strong> Improves communication and reduces relationship conflicts</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                      <span><strong>Emotional Awareness:</strong> Increases understanding of emotional patterns and triggers</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Core DBT Skills */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <Lightbulb className="h-8 w-8 text-yellow-600" />
              The Four Core DBT Skills
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {coreSkills.map((skill, index) => (
                <Card key={index} className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
                        <skill.icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{skill.name}</h3>
                        <Badge variant="secondary" className="mt-1">Core Skill {index + 1}</Badge>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">{skill.description}</p>
                    
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">Practical Examples:</h4>
                      <ul className="space-y-2">
                        {skill.examples.map((example, exampleIndex) => (
                          <li key={exampleIndex} className="flex items-start">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                            <span className="text-gray-600 text-sm">
                              {example.includes("'STOP' technique") ? (
                                <>
                                  Use the '<strong>STOP</strong>' technique: <strong className="text-black">S</strong>top, <strong className="text-black">T</strong>ake a breath, <strong className="text-black">O</strong>bserve, <strong className="text-black">P</strong>roceed mindfully
                                </>
                              ) : example.includes("TIPP technique") ? (
                                <>
                                  Practice the <strong>TIPP</strong> technique (<strong className="text-black">T</strong>emperature, <strong className="text-black">I</strong>ntense exercise, <strong className="text-black">P</strong>aced breathing, <strong className="text-black">P</strong>aired muscle relaxation)
                                </>
                              ) : example.includes("PLEASE skills") ? (
                                <>
                                  Use the <strong>PLEASE</strong> skills: treat <strong className="text-black">P</strong>hysical illness, balance <strong className="text-black">L</strong>ifestyle, avoid mood-<strong className="text-black">E</strong>altering substances, balance <strong className="text-black">A</strong>ctivity, balance <strong className="text-black">S</strong>leep, get <strong className="text-black">E</strong>xercise
                                </>
                              ) : example.includes("DEAR MAN") ? (
                                <>
                                  Use <strong>DEAR MAN</strong>: <strong className="text-black">D</strong>escribe, <strong className="text-black">E</strong>xpress, <strong className="text-black">A</strong>ssert, <strong className="text-black">R</strong>einforce, <strong className="text-black">M</strong>indful, <strong className="text-black">A</strong>ppear confident, <strong className="text-black">N</strong>egotiate
                                </>
                              ) : (
                                example
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                      <h4 className="font-semibold text-emerald-800 mb-1">Bipolar Benefit:</h4>
                      <p className="text-emerald-700 text-sm">{skill.benefits}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Goal Setting Section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <Target className="h-8 w-8 text-blue-600" />
              Structured Goal Setting for Bipolar Management
            </h2>
            
            {/* Goal Setting Form */}
            <Card className="mb-8 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Set Your Personal Goals
                </CardTitle>
                <p className="text-gray-600">
                  Create structured goals with specific timelines and actionable steps to support your bipolar management journey.
                </p>
              </CardHeader>
              <CardContent>
                {/* Add New Goal Form */}
                <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-4">Add New Goal</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="goal-description">Goal Description</Label>
                        <Input
                          id="goal-description"
                          placeholder="What do you want to achieve?"
                          value={newGoal.description}
                          onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="target-completion">Target Completion Date</Label>
                        <Input
                          id="target-completion"
                          type="date"
                          value={newGoal.targetCompletionDate}
                          onChange={(e) => setNewGoal({...newGoal, targetCompletionDate: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Three Action Steps</Label>
                      <div className="space-y-3">
                        {newGoal.steps.map((step, index) => (
                          <div key={step.id} className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <div className="md:col-span-2">
                              <Input
                                placeholder={`Step ${index + 1} - What specific action will you take?`}
                                value={step.description}
                                onChange={(e) => {
                                  const updatedSteps = [...newGoal.steps];
                                  updatedSteps[index].description = e.target.value;
                                  setNewGoal({...newGoal, steps: updatedSteps});
                                }}
                              />
                            </div>
                            <div>
                              <Input
                                type="date"
                                value={step.targetDate}
                                onChange={(e) => {
                                  const updatedSteps = [...newGoal.steps];
                                  updatedSteps[index].targetDate = e.target.value;
                                  setNewGoal({...newGoal, steps: updatedSteps});
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <Button 
                      onClick={addGoal}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Add Goal
                    </Button>
                  </div>
                </div>

                {/* Existing Goals List */}
                {goals.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="font-semibold text-gray-900 text-xl">Your Goals</h3>
                    {goals.map((goal) => (
                      <div key={goal.id} className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg text-gray-900">{goal.description}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Entry Date: {new Date(goal.entryDate).toLocaleDateString()} • 
                              Target: {new Date(goal.targetCompletionDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant={goal.completed ? "default" : "outline"}
                              onClick={() => updateGoal(goal.id, { completed: !goal.completed })}
                            >
                              {goal.completed ? <Check className="h-4 w-4" /> : "Mark Complete"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteGoal(goal.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <h5 className="font-medium text-gray-800">Action Steps:</h5>
                          {goal.steps.map((step, index) => (
                            <div key={step.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
                              <button
                                onClick={() => updateGoalStep(goal.id, step.id, { completed: !step.completed })}
                                className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                                  step.completed 
                                    ? 'bg-green-500 border-green-500 text-white' 
                                    : 'border-gray-300 hover:border-gray-400'
                                }`}
                              >
                                {step.completed && <Check className="h-3 w-3" />}
                              </button>
                              <div className="flex-1">
                                <p className={`${step.completed ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                                  {step.description || `Step ${index + 1}`}
                                </p>
                                {step.targetDate && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Target: {new Date(step.targetDate).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {goalSettingStrategies.map((strategy, index) => (
                <Card key={index} className="shadow-lg border-0 bg-white/80 backdrop-blur-sm h-full flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      {strategy.title.includes("SMART") ? (
                        <>
                          <strong>SMART</strong> Goals for Bipolar Management
                        </>
                      ) : (
                        strategy.title
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 flex flex-col h-full">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {strategy.description.includes("Specific, Measurable, Achievable, Relevant, Time-bound") ? (
                        <>
                          <strong className="text-black">S</strong>pecific, <strong className="text-black">M</strong>easurable, <strong className="text-black">A</strong>chievable, <strong className="text-black">R</strong>elevant, <strong className="text-black">T</strong>ime-bound goals
                        </>
                      ) : (
                        strategy.description
                      )}
                    </p>
                    
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 text-sm">Examples:</h4>
                      <ul className="space-y-2">
                        {strategy.examples.map((example, exampleIndex) => (
                          <li key={exampleIndex} className="flex items-start">
                            <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            <span className="text-gray-600 text-sm">{example}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    {/* Add positive nature photos for specific sections */}
                    {strategy.title.includes("SMART") && (
                      <div className="mt-6 flex-1 flex justify-center">
                        <img 
                          src="https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=600&fit=crop&crop=center"
                          alt="Mountain peak representing achievement and goals"
                          className="w-full flex-1 object-cover rounded-lg shadow-lg"
                        />
                      </div>
                    )}
                    
                    {strategy.title.includes("Crisis Prevention") && (
                      <div className="mt-6 flex-1 flex justify-center">
                        <img 
                          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop&crop=center"
                          alt="Peaceful forest representing calm and preparation"
                          className="w-full flex-1 object-cover rounded-lg shadow-lg"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Action Section */}
          <Card className="shadow-lg border-0 bg-gradient-to-r from-emerald-50 to-blue-50">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <h3 className="text-2xl font-bold text-gray-900">Ready to Start Your DBT Journey?</h3>
                <p className="text-gray-700 max-w-2xl mx-auto">
                  DBT skills take practice to develop. Start with one skill area that resonates most with your current needs, 
                  and gradually incorporate others into your daily routine. Remember, progress is more important than perfection.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-6">
                  <Button 
                    onClick={() => {
                      setLocation('/habits');
                      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
                    }}
                    className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-8 py-3 rounded-full"
                  >
                    <Target className="h-5 w-5 mr-2" />
                    Start Tracking Your Goals
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setLocation('/journal');
                      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
                    }}
                    className="border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 px-8 py-3 rounded-full"
                  >
                    <Brain className="h-5 w-5 mr-2" />
                    Practice Mindfulness Journaling
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}