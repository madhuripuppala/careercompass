
'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { careers, getCareerById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, CheckCircle } from 'lucide-react';
import { getPersonalizedStep, PersonalizedStep } from '@/ai/flows/personalize-step-flow';

type RoadmapViewProps = {
    selectedCareer: string;
}

export function RoadmapView({ selectedCareer }: RoadmapViewProps) {
  const careerTitle = decodeURIComponent(selectedCareer);
  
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
              
              <div className="border-t pt-6 space-y-4">
                 <div className="space-y-4">
                    <h4 className="font-semibold text-md">Take Your Next Step</h4>
                     <div className="flex flex-col sm:flex-row gap-4">
                        <Button 
                            onClick={() => handlePersonalizeClick(milestone.id, milestone.title)}
                            disabled={loadingStepId === milestone.id || !!personalizedPlans[milestone.id]}
                        >
                            {loadingStepId === milestone.id ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Plan...</>
                            ) : personalizedPlans[milestone.id] ? (
                                <><CheckCircle className="mr-2 h-4 w-4" /> Plan Generated</>
                            ) : (
                                <><Wand2 className="mr-2 h-4 w-4" /> Personalize this step</>
                            )}
                        </Button>
                    </div>
                    {errorStepId === milestone.id && (
                        <p className="text-sm text-destructive">Failed to generate a personalized plan. Please try again.</p>
                    )}
                </div>

                {personalizedPlans[milestone.id] && (
                   <div className="space-y-4 border-t pt-6">
                        <h4 className="font-semibold text-md">Your Personalized Plan:</h4>
                        <p className="text-sm text-muted-foreground">{personalizedPlans[milestone.id].introduction}</p>
                        <ul className="space-y-3">
                            {personalizedPlans[milestone.id].steps.map((step, index) => (
                                <li key={index} className="rounded-lg border bg-background p-4">
                                    <h5 className="font-semibold">{step.title}</h5>
                                    <p className="text-sm text-muted-foreground">{step.description}</p>
                                </li>
                            ))}
                        </ul>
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
