
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { careers, getCareerById } from '@/lib/data';
import Link from 'next/link';

type RoadmapViewProps = {
    selectedCareerId?: string;
}

export function RoadmapView({ selectedCareerId }: RoadmapViewProps) {
  const selectedCareer = getCareerById(selectedCareerId);
  
  if (!selectedCareer) {
    return <p>Career not found. Please select a valid career.</p>;
  }

  const roadmap = selectedCareer.roadmap;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Roadmap for {selectedCareer.title}</h1>
        <p className="mt-2 text-muted-foreground">
          This is your action plan. Select any step to get a detailed, AI-powered checklist.
        </p>
      </div>
      <Accordion type="single" collapsible className="w-full" defaultValue={roadmap[0].id}>
        {roadmap.map((milestone) => (
          <AccordionItem key={milestone.id} value={milestone.id}>
            <AccordionTrigger className="text-lg font-medium">{milestone.title}</AccordionTrigger>
            <AccordionContent className="space-y-6">
              <p className="text-muted-foreground">{milestone.description}</p>
              
              <Link href={`/deep-dive?task=${encodeURIComponent(milestone.title)}`} passHref>
                  <Button>
                    Deep Dive on This Step <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
              </Link>

            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
