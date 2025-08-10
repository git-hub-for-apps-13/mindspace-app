import { Button } from "@/components/ui/button";
import { Brain } from "lucide-react";
import { useLocation } from "wouter";

export default function JournalMinimal() {
  const [navigate] = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Daily Journal</h1>
          <Button onClick={() => navigate('/landing')}>
            Back to Landing
          </Button>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Journal Entry</h2>
          <div className="space-y-4">
            <p className="text-gray-600">
              This is the minimal journal page that should work.
            </p>
            <div className="flex gap-2">
              <Button variant="outline">Text Entry</Button>
              <Button variant="outline">Voice Entry</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}