import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Journal from "@/pages/journal";
import JournalSimple from "@/pages/journal-simple";
import JournalTest from "@/pages/journal-test";
import JournalWorking from "@/pages/journal-working";
import JournalMinimal from "@/pages/journal-minimal";
import Summary from "@/pages/summary";
import Habits from "@/pages/habits";
import MoodTracking from "@/pages/mood-tracking";
import Inspiration from "@/pages/inspiration";
import CrisisSupport from "@/pages/crisis-support";
import LanguageSelection from "@/pages/language-selection";
import CommunityResources from "@/pages/community-resources";
import DBTGoalSetting from "@/pages/dbt-goal-setting";
import Subscription from "@/pages/subscription";
import Checkout from "@/pages/checkout";
import SubscriptionSuccess from "@/pages/subscription-success";
import Success from "@/pages/success";
import NotFound from "@/pages/not-found";

function AuthenticatedApp() {
  return (
    <Switch>
      {/* Public routes - no subscription required */}
      <Route path="/" component={Landing} />
      <Route path="/landing" component={Landing} />
      <Route path="/subscription" component={Subscription} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/subscription-success" component={SubscriptionSuccess} />
      <Route path="/success" component={Success} />
      <Route path="/crisis-support" component={CrisisSupport} />
      <Route path="/language-selection" component={LanguageSelection} />
      <Route path="/community-resources" component={CommunityResources} />
      
      {/* Premium dashboard - requires subscription verification */}
      <Route path="/dashboard" component={Dashboard} />
      
      {/* Premium feature routes - each with unique content */}
      <Route path="/journal" component={Journal} />
      <Route path="/summary" component={Summary} />
      <Route path="/habits" component={Habits} />
      <Route path="/mood-tracking" component={MoodTracking} />
      <Route path="/inspiration" component={Inspiration} />
      <Route path="/dbt-goal-setting" component={DBTGoalSetting} />
      
      {/* Dev routes - keep for testing */}
      <Route path="/journal-simple" component={JournalSimple} />
      <Route path="/journal-test" component={JournalTest} />
      <Route path="/journal-working" component={JournalWorking} />
      
      {/* 404 page */}
      <Route component={NotFound} />
    </Switch>
  );
}

function Router() {
  // Authentication suspended for easier development access
  return (
    <div className="min-h-screen bg-neutral-50">
      <AuthenticatedApp />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;