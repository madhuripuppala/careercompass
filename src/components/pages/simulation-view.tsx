
'use client';

import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase, Loader2, RefreshCw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { careers } from '@/lib/data';
import { getSimulationStep, type SimulationInput, type SimulationOutput } from '@/ai/flows/simulation-flow';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/context/auth-context';

type HistoryItem = {
  scenario: string;
  choice: string;
};

const getUsername = (user: User | null): string => {
    if (!user) return 'Guest';
    return user.displayName || user.email?.split('@')[0] || 'Guest';
}

function InteractiveSimulation({ careerId }: { careerId: string }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const careerDetails = careers.find(c => c.id === careerId);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<SimulationOutput | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isChoosing, setIsChoosing] = useState(false);

  useEffect(() => {
    const startSimulation = async () => {
      if (!user) return; // Wait for user to be available
      setIsLoading(true);
      try {
        const initialStep = await getSimulationStep({
          username: getUsername(user),
          careerTitle: careerDetails!.title,
          history: [],
        });
        setCurrentStep(initialStep);
      } catch (error: any) {
        console.error("Failed to start simulation:", error);
        toast({
          variant: 'destructive',
          title: 'Failed to start simulation',
          description: error.message || "The AI couldn't start the simulation. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    startSimulation();
  }, [careerDetails, toast, user]);
  
  const handleChoice = async (choice: { id: string; text: string }) => {
    if (!currentStep || !user) return;
    setIsChoosing(true);

    const newHistory: HistoryItem[] = [...history, { scenario: currentStep.scenario, choice: choice.text }];
    setHistory(newHistory);

    try {
      const nextStep = await getSimulationStep({
        username: getUsername(user),
        careerTitle: careerDetails!.title,
        history: newHistory,
      });
      setCurrentStep(nextStep);
    } catch (error: any) {
       console.error("Failed to get next step:", error);
       toast({
          variant: 'destructive',
          title: 'Simulation Error',
          description: error.message || "The AI couldn't continue the story. Please try again.",
       });
    } finally {
        setIsChoosing(false);
    }
  };
  
  const restartSimulation = async () => {
    if (!user) return;
    setIsLoading(true);
    setHistory([]);
    try {
        const initialStep = await getSimulationStep({
          username: getUsername(user),
          careerTitle: careerDetails!.title,
          history: [],
        });
        setCurrentStep(initialStep);
      } catch (error: any) {
        console.error("Failed to restart simulation:", error);
        toast({
          variant: 'destructive',
          title: 'Failed to restart simulation',
          description: error.message || "The AI couldn't restart the simulation. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
  }

  if (isLoading) {
    return (
        <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-muted text-center text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="font-medium">The AI is preparing your simulation...</p>
        </div>
    )
  }

  return (
    <div className="space-y-6">
        <AnimatePresence mode="wait">
            <motion.p 
                key={currentStep?.scenario}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="text-lg leading-relaxed text-foreground"
            >
                {currentStep?.scenario}
            </motion.p>
        </AnimatePresence>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {currentStep?.choices.map((choice) => (
                <Button 
                    key={choice.id} 
                    variant="outline" 
                    size="lg" 
                    className="h-auto min-h-[4rem] whitespace-normal"
                    onClick={() => handleChoice(choice)}
                    disabled={isChoosing}
                >
                    {isChoosing ? <Loader2 className="h-5 w-5 animate-spin" /> : choice.text}
                </Button>
            ))}
        </div>

        <div className="pt-4 border-t">
            <Button variant="ghost" onClick={restartSimulation} disabled={isChoosing || isLoading}>
                <RefreshCw className="mr-2 h-4 w-4" /> Restart Simulation
            </Button>
        </div>
    </div>
  );
}


export function SimulationView() {
  const [selectedCareer, setSelectedCareer] = useState<string>('');

  if (!selectedCareer) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select a Career to Simulate</CardTitle>
          <CardDescription>Choose a career to start the simulation.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <Briefcase className="h-16 w-16 text-primary" />
            <p className="text-muted-foreground">Choose a career path to experience a day in the life through an interactive, AI-powered simulation.</p>
            <Select onValueChange={setSelectedCareer}>
                <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Choose a career..." />
                </SelectTrigger>
                <SelectContent>
                    {careers.map(career => (
                        <SelectItem key={career.id} value={career.id}>
                            {career.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </CardContent>
      </Card>
    );
  }
  
  const careerDetails = careers.find(c => c.id === selectedCareer);

  return (
    <Card>
       <CardHeader>
         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
                <Briefcase className="h-8 w-8 text-primary" />
                <div>
                <CardTitle>A Day as a {careerDetails?.title}</CardTitle>
                <CardDescription>An interactive AI simulation</CardDescription>
                </div>
            </div>
            <Button variant="outline" onClick={() => setSelectedCareer('')}>Choose a different career</Button>
         </div>
       </CardHeader>
      <CardContent>
        <InteractiveSimulation careerId={selectedCareer} />
      </CardContent>
    </Card>
  );
}
