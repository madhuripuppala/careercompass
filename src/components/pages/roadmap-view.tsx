
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { careers, getCareerById } from '@/lib/data';
import Link from 'next/link';

type RoadmapViewProps = {
    selectedCareer: string;
}

export function RoadmapView({ selectedCareer }: RoadmapViewProps) {
  const careerTitle = decodeURIComponent(selectedCareer);
  
  // Try to find a static career first for its roadmap template
  let careerTemplate = getCareerById(careerTitle.toLowerCase().replace(/ /g, '-')) || careers[0];
  const roadmap = careerTemplate.roadmap;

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
            <AccordionContent className="space-y-6">
              <p className="text-muted-foreground">{milestone.description}</p>
              <Button asChild>
                <Link href={`/deep-dive?task=${encodeURIComponent(milestone.title)}`}>
                  Personalize this step <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
