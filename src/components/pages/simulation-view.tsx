
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ArrowLeft, Briefcase, Loader2, RefreshCw, Send, Sparkles, Wand2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { careers, getCareerById } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { getSimulationStep, type SimulationInput, type SimulationStep } from '@/ai/flows/simulation-flow';
import { useAuth } from '@/context/auth-context';
import { AnimatePresence, motion } from 'framer-motion';
import { getFirestore, doc, setDoc, increment } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import type { User } from 'firebase/auth';

type StoryStep = {
    narrative: string;
    choice: string;
};

// Helper to safely get the user's name
const getUsername = (user: User | null): string => {
    if (!user) return 'Student';
    return user.displayName || user.email?.split('@')[0] || 'Student';
};

function InteractiveSimulation({ careerId }: { careerId: string }) {
    const { user } = useAuth();
    const careerDetails = getCareerById(careerId);
    const [currentStep, setCurrentStep] = useState<SimulationStep | null>(null);
    const [history, setHistory] = useState<StoryStep[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // This function starts the simulation.
        const startSimulation = async () => {
            if (!careerDetails) {
                setError("Could not find details for the selected career.");
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            setError(null);
            try {
                const initialStep = await getSimulationStep({
                    username: getUsername(user),
                    careerTitle: careerDetails.title,
                });
                setCurrentStep(initialStep);
            } catch (e: any) {
                console.error("Failed to start simulation:", e);
                setError(`Failed to start simulation: ${e.message}`);
            } finally {
                setIsLoading(false);
            }
        };

        startSimulation();
    }, [careerDetails, user]); // Rerun when careerDetails or user changes

    const handleChoice = async (choice: string) => {
        if (!currentStep || !careerDetails) return;

        setIsLoading(true);
        setError(null);

        const newHistory: StoryStep[] = [...history, { narrative: currentStep.narrative, choice }];
        setHistory(newHistory);

        try {
            const nextStep = await getSimulationStep({
                username: getUsername(user),
                careerTitle: careerDetails.title,
                history: newHistory,
                choice: choice,
            });
            setCurrentStep(nextStep);
             if (nextStep.isFinalStep && user) {
                const db = getFirestore(app);
                const userRef = doc(db, 'users', user.uid);
                await setDoc(userRef, { 
                    stats: { simulationsCompleted: increment(1) } 
                }, { merge: true });
            }

        } catch (e: any) {
            console.error("Failed to advance simulation:", e);
            setError(`Failed to advance simulation: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const restartSimulation = async () => {
        if (!careerDetails) return;
        setIsLoading(true);
        setError(null);
        setHistory([]);
        try {
            const initialStep = await getSimulationStep({
                username: getUsername(user),
                careerTitle: careerDetails.title,
            });
            setCurrentStep(initialStep);
        } catch (e: any) {
             console.error("Failed to restart simulation:", e);
             setError(`Failed to restart simulation: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    }


    if (isLoading && !currentStep) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-medium text-muted-foreground">Preparing your "Day in the Life"...</p>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <Wand2 className="h-4 w-4" />
                <AlertTitle>Simulation Error</AlertTitle>
                <AlertDescription>
                    {error} <br /> Please try again later or select a different career.
                </AlertDescription>
            </Alert>
        );
    }
    
    if (!currentStep) {
        return (
            <Alert>
                <Briefcase className="h-4 w-4" />
                <AlertTitle>Simulation Not Found</AlertTitle>
                <AlertDescription>Could not load the simulation for this career.</AlertDescription>
            </Alert>
        );
    }

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={currentStep.narrative}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
            >
                <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90">
                    <p>{currentStep.narrative}</p>
                </div>

                <div className="space-y-3">
                    {currentStep.choices.map((choice, index) => (
                        <Button
                            key={index}
                            variant="outline"
                            className="w-full h-auto justify-start p-4 text-left"
                            onClick={() => handleChoice(choice.text)}
                            disabled={isLoading || currentStep.isFinalStep}
                        >
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <div>
                                <p>{choice.text}</p>
                                <p className="text-xs text-muted-foreground">{choice.outcome}</p>
                            </div>
                        </Button>
                    ))}
                </div>

                {currentStep.isFinalStep && (
                     <div className="text-center pt-4">
                        <p className="font-semibold text-primary">End of Simulation</p>
                        <p className="text-muted-foreground mb-4">You've completed your day in the life. You can restart to explore different choices.</p>
                        <Button onClick={restartSimulation} disabled={isLoading}>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Restart Simulation
                        </Button>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}


export function SimulationView() {
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(null);

  if (!selectedCareerId) {
      return (
          <Card>
            <CardHeader>
              <CardTitle>A Day in the Life Simulation</CardTitle>
              <CardDescription>Experience realistic workplace scenarios. Your choices shape the story.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                <div className='p-6 rounded-full bg-primary/10 text-primary'>
                    <Sparkles className="h-10 w-10" />
                </div>
                <h3 className="text-xl font-semibold">Choose a Career to Simulate</h3>
                <p className="text-muted-foreground max-w-md">Select a career path from the list below to step into the shoes of a professional for a day.</p>
                <div className="w-full max-w-sm pt-4">
                    <Select onValueChange={setSelectedCareerId}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a career..." />
                        </SelectTrigger>
                        <SelectContent>
                            {careers.map(career => (
                                <SelectItem key={career.id} value={career.id}>
                                    {career.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
          </Card>
      )
  }

  const careerDetails = getCareerById(selectedCareerId);

  return (
      <Card>
        <CardHeader>
          <div className='flex justify-between items-start'>
            <div>
              <CardTitle>A Day in the Life: {careerDetails?.title}</CardTitle>
              <CardDescription>You are a {careerDetails?.profile.title} at {careerDetails?.profile.company}.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedCareerId(null)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Change Career
            </Button>
          </div>
        </CardHeader>
        <CardContent>
            <InteractiveSimulation careerId={selectedCareerId} />
        </CardContent>
      </Card>
  );
}
