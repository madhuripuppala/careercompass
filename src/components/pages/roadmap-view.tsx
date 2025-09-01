'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { personalizeMilestoneAction } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Check, Loader2, Wand2 } from 'lucide-react';
import { careers, getCareerById } from '@/lib/data';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const initialState = {
  data: null,
  error: null,
  milestone: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
      Personalize This Step
    </Button>
  );
}

type RoadmapViewProps = {
    selectedCareerId?: string;
}

export function RoadmapView({ selectedCareerId = 'software-engineer' }: RoadmapViewProps) {
  const [state, formAction] = useActionState(personalizeMilestoneAction, initialState);
  const { toast } = useToast();

  const selectedCareer = getCareerById(selectedCareerId) || careers[0];
  const roadmap = selectedCareer.roadmap;

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: state.error,
      });
    }
  }, [state.error, toast]);

  return (
    <Accordion type="single" collapsible className="w-full" defaultValue={roadmap[0].id}>
      {roadmap.map((milestone) => (
        <AccordionItem key={milestone.id} value={milestone.id}>
          <AccordionTrigger className="text-lg font-medium">{milestone.title}</AccordionTrigger>

          <AccordionContent className="space-y-6">
            <p className="text-muted-foreground">{milestone.description}</p>
            
            {state.milestone === milestone.title && state.data ? (
              <div className="space-y-3 rounded-md border bg-background p-4">
                <h4 className="font-semibold">Your Personalized Action Plan:</h4>
                <ul className="space-y-2">
                  {state.data.actionPlan.map((step, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 mt-0.5 text-green-500 flex-shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <form action={formAction}>
                <input type="hidden" name="milestone" value={milestone.title} />
                <SubmitButton />
              </form>
            )}

          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
