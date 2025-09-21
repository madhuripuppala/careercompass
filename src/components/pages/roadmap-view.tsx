
'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { careers, getCareerById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, CheckCircle, BookOpen, Link as LinkIcon, ExternalLink, ChevronRight } from 'lucide-react';
import { getPersonalizedStep, PersonalizedStep } from '@/ai/flows/personalize-step-flow';
import { getDeepDivePlan, DeepDivePlan } from '@/ai/flows/deep-dive-flow';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import Link from 'next/link';

type RoadmapViewProps = {
    selectedCareer: string;
}

function DeepDiveContent({ plan }: { plan: DeepDivePlan }) {
    return (
        <Card className="mt-4 bg-muted/50">
            <CardHeader>
                <div className="flex items-center gap-3">
                     <BookOpen className="h-6 w-6 text-primary" />
                    <CardTitle className="text-xl">Deep Dive Plan</CardTitle>
                </div>
                <CardDescription>
                    Here is a more detailed guide with concepts and resources.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h4 className="font-semibold text-md mb-3">Core Concepts</h4>
                    <ul className="space-y-3">
                        {plan.conceptualBreakdown.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <div className="p-1.5 bg-primary/10 text-primary rounded-full mt-1">
                                    <CheckCircle className="h-4 w-4" />
                                </div>
                                <div>
                                    <h5 className="font-semibold">{item.concept}</h5>
                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div className="border-t pt-6">
                    <h4 className="font-semibold text-md mb-3">Practical Steps</h4>
                    <ol className="list-decimal list-inside space-y-4">
                        {plan.practicalSteps.map((item, index) => (
                            <li key={index} className="space-y-1">
                                <h5 className="font-semibold">{item.step}</h5>
                                <p className="text-sm text-muted-foreground pl-2">{item.details}</p>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="border-t pt-6">
                    <h4 className="font-semibold text-md mb-3">Recommended Resources</h4>
                     <div className="space-y-3">
                        {plan.recommendedResources.map((resource, index) => (
                        <Card key={index} className="bg-background">
                            <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                                <LinkIcon className="h-5 w-5 text-muted-foreground mt-1" />
                                <div>
                                <Link href={resource.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline flex items-center">
                                    {resource.title} <ExternalLink className="h-3 w-3 ml-1.5" />
                                </Link>
                                <p className="text-xs text-muted-foreground mt-1">[{resource.type}] {resource.description}</p>
                                </div>
                            </div>
                            </CardContent>
                        </Card>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export function RoadmapView({ selectedCareer }: RoadmapViewProps) {
  const careerTitle = decodeURIComponent(selectedCareer);
  
  let careerTemplate = getCareerById(careerTitle.toLowerCase().replace(/ /g, '-')) || careers[0];
  const roadmap = careerTemplate.roadmap;

  const [loadingStepId, setLoadingStepId] = useState<string | null>(null);
  const [loadingDeepDiveId, setLoadingDeepDiveId] = useState<string | null>(null);
  const [personalizedPlans, setPersonalizedPlans] = useState<Record<string, PersonalizedStep>>({});
  const [deepDivePlans, setDeepDivePlans] = useState<Record<string, DeepDivePlan>>({});
  const [errorStepId, setErrorStepId] = useState<string | null>(null);
  const [errorDeepDiveId, setErrorDeepDiveId] = useState<string | null>(null);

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

  const handleDeepDiveClick = async (deepDiveId: string, task: string) => {
      setLoadingDeepDiveId(deepDiveId);
      setErrorDeepDiveId(null);
      try {
          const plan = await getDeepDivePlan({ careerTitle, taskTitle: task });
          setDeepDivePlans(prev => ({ ...prev, [deepDiveId]: plan }));
      } catch (error) {
          console.error("Failed to get deep dive plan:", error);
          setErrorDeepDiveId(deepDiveId);
      } finally {
          setLoadingDeepDiveId(null);
      }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Roadmap for {careerTitle}</h1>
        <p className="mt-2 text-muted-foreground">
          This is your action plan. Personalize each step to get a more detailed checklist or get a deep dive with resources.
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
                            {personalizedPlans[milestone.id].steps.map((step, index) => {
                                const deepDiveId = `${milestone.id}-step-${index}`;
                                return (
                                    <li key={index} className="rounded-lg border bg-background p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h5 className="font-semibold">{step.title}</h5>
                                                <p className="text-sm text-muted-foreground">{step.description}</p>
                                            </div>
                                             <Button 
                                                variant="ghost" 
                                                size="sm"
                                                className="shrink-0"
                                                onClick={() => handleDeepDiveClick(deepDiveId, step.title)}
                                                disabled={loadingDeepDiveId === deepDiveId || !!deepDivePlans[deepDiveId]}
                                            >
                                                {loadingDeepDiveId === deepDiveId ? (
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : deepDivePlans[deepDiveId] ? (
                                                     <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                                ) : (
                                                    <BookOpen className="mr-2 h-4 w-4" />
                                                )}
                                                Deep Dive
                                            </Button>
                                        </div>
                                         {errorDeepDiveId === deepDiveId && (
                                            <p className="text-sm text-destructive mt-2">Failed to generate a deep dive. Please try again.</p>
                                        )}
                                        {deepDivePlans[deepDiveId] && (
                                            <DeepDiveContent plan={deepDivePlans[deepDiveId]} />
                                        )}
                                    </li>
                                );
                            })}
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
