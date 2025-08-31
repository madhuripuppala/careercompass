'use client';

import { useState, useTransition } from 'react';
import { runSimulationStepAction } from '@/lib/actions';
import type { InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { careers } from '@/lib/data';
import { Loader2, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SimulationState = {
  scenario: string;
  choices: string[];
};

export function SimulationView() {
  const [selectedCareer, setSelectedCareer] = useState<string>('');
  const [simulationState, setSimulationState] = useState<SimulationState | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleStartSimulation = () => {
    if (!selectedCareer) return;

    setSimulationState(null);
    startTransition(async () => {
      const { data, error } = await runSimulationStepAction({ career: selectedCareer });
      if (error) {
        toast({ variant: 'destructive', title: 'Simulation Error', description: error });
      } else if (data) {
        setSimulationState(data);
      }
    });
  };

  const handleChoice = (choice: string) => {
    if (!simulationState) return;

    const previousScenario = simulationState.scenario;
    setSimulationState(null); // Clear old state to show loading
    startTransition(async () => {
        const { data, error } = await runSimulationStepAction({
            career: selectedCareer,
            previousScenario,
            userChoice: choice,
        });
        if (error) {
            toast({ variant: 'destructive', title: 'Simulation Error', description: error });
            // Restore previous state on error
            setSimulationState({ scenario: previousScenario, choices: [] });
        } else if (data) {
            setSimulationState(data);
        }
    });
  };

  return (
    <Card>
      <CardHeader>
        {!simulationState && (
          <div className="flex flex-col gap-4 sm:flex-row">
            <Select value={selectedCareer} onValueChange={setSelectedCareer}>
              <SelectTrigger className="w-full sm:w-[280px]">
                <SelectValue placeholder="Select a career to simulate..." />
              </SelectTrigger>
              <SelectContent>
                {careers.map((career) => (
                  <SelectItem key={career.id} value={career.title}>
                    {career.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleStartSimulation} disabled={!selectedCareer || isPending}>
              <Play className="mr-2 h-4 w-4" /> Start Simulation
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="min-h-[15rem]">
        {isPending && !simulationState ? (
          <div className="flex h-full min-h-[15rem] flex-col items-center justify-center gap-4 text-muted-foreground">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p>Generating your next scenario...</p>
          </div>
        ) : simulationState ? (
          <p className="text-lg leading-relaxed">{simulationState.scenario}</p>
        ) : (
            <div className="flex h-full min-h-[15rem] flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                <p className="font-medium">Ready to step into your future?</p>
                <p>Select a career and start the simulation to begin.</p>
            </div>
        )}
      </CardContent>
      {simulationState && simulationState.choices.length > 0 && (
        <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row">
          {simulationState.choices.map((choice, index) => (
            <Button
              key={index}
              variant="secondary"
              className="h-auto flex-1 whitespace-normal py-3"
              onClick={() => handleChoice(choice)}
            >
              {choice}
            </Button>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}
