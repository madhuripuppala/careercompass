'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { personalizeMilestoneAction } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Loader2, Wand2, BookOpen, Star } from 'lucide-react';
import { careers, getCareerById } from '@/lib/data';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import Link from 'next/link';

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
              <div className="space-y-6">
                <div className="space-y-3 rounded-md border bg-background p-4">
                  <h4 className="font-semibold">Your Personalized Action Plan:</h4>
                  <ul className="space-y-2">
                    {state.data.actionPlan.actionPlan.map((step, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="h-5 w-5 mt-0.5 text-green-500 flex-shrink-0" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {state.data.courses.courses.length > 0 && (
                   <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl">
                          <BookOpen className="h-6 w-6" /> Recommended Learning
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid gap-4 sm:grid-cols-2">
                        {state.data.courses.courses.map((course) => (
                           <Link key={course.id} href={`https://udemy.com${course.url}`} target="_blank" rel="noopener noreferrer" className="group">
                            <div className="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md">
                                <Image
                                    src={course.image}
                                    alt={course.title}
                                    width={240}
                                    height={135}
                                    className="w-full object-cover"
                                    data-ai-hint="course thumbnail"
                                />
                                <div className="p-4">
                                  <h3 className="font-semibold text-base group-hover:text-primary">{course.title}</h3>
                                  <p className="text-sm text-muted-foreground line-clamp-2">{course.headline}</p>
                                  <p className="text-xs text-muted-foreground mt-2">By {course.instructors.join(', ')}</p>
                                </div>
                            </div>
                           </Link>
                        ))}
                      </CardContent>
                    </Card>
                )}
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
