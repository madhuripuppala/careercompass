
'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { careers, getCareerById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, CheckCircle } from 'lucide-react';
import { getPersonalizedStep, PersonalizedStep } from '@/ai/flows/personalize-step-flow';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

type RoadmapViewProps = {
    selectedCareer: string;
}

export function RoadmapView({ selectedCareer }: RoadmapViewProps) {
  const careerTitle = decodeURIComponent(selectedCareer);
  
  // Try to find a static career first for its roadmap template
  let careerTemplate = getCareerById(careerTitle.toLowerCase().replace(/ /g, '-')) || careers[0];
  const roadmap = careerTemplate.roadmap;

  const [loadingStepId, setLoadingStepId] = useState<string | null>(null);
  const [personalizedPlans, setPersonalizedPlans] = useState<Record<string, PersonalizedStep>>({});
  const [errorStepId, setErrorStepId] = useState<string | null>(null);

  const handlePersonalizeClick = async (milestoneId: string, task: string) => {
    setLoadingStepId(milestoneId);
    setErrorStepId(null);
    try {
        const plan = await getPersonalizedStep({ task });
        setPersonalizedPlans(prev => ({ ...prev, [milestoneId]: plan }));
    } catch (error) {
        console.error("Failed to get personalized plan:", error);
        setErrorStepId(milestoneId);
    } finally {
        setLoadingStepId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Roadmap for {careerTitle}</h1>
        <p className="mt-2 text-muted-foreground">
          This is your action plan. Personalize each step to get a more detailed checklist.
        </p>
      </div>
      <Accordion type="single" collapsible className="w-full" defaultValue={roadmap[0].id}>
        {roadmap.map((milestone) => (
          <AccordionItem key={milestone.id} value={milestone.id}>
            <AccordionTrigger className="text-lg font-medium">{milestone.title}</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
              <p className="text-muted-foreground">{milestone.description}</p>
              
              <div className="border-t pt-6">
                {personalizedPlans[milestone.id] ? (
                   <div className="space-y-4">
                        <h4 className="font-semibold text-md">Your Personalized Plan:</h4>
                        <p className="text-sm text-muted-foreground">{personalizedPlans[milestone.id].introduction}</p>
                        <ul className="space-y-3">
                            {personalizedPlans[milestone.id].steps.map((step, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <CheckCircle className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                                    <div>
                                        <h5 className="font-semibold">{step.title}</h5>
                                        <p className="text-sm text-muted-foreground">{step.description}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                   </div>
                ) : (
                    <div className="flex flex-col items-start gap-4">
                        <Button 
                            onClick={() => handlePersonalizeClick(milestone.id, milestone.title)}
                            disabled={loadingStepId === milestone.id}
                        >
                            {loadingStepId === milestone.id ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="mr-2 h-4 w-4" />
                                    Personalize this step
                                </>
                            )}
                        </Button>
                        {errorStepId === milestone.id && (
                            <p className="text-sm text-destructive">Failed to generate a plan. Please try again.</p>
                        )}
                    </div>
                )}
              </div>

            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
