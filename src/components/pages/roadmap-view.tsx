
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { personalizeMilestoneAction } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Check, Loader2, Wand2, Youtube, GraduationCap, FileText, Link as LinkIcon } from 'lucide-react';
import { careers, getCareerById } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { ImageWithFallback } from '../ui/image-with-fallback';
import { useAuth } from '@/context/auth-context';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { app } from '@/lib/firebase';

const initialState = {
  data: null,
  error: null,
  milestone: null,
};

function SubmitButton({ isProfileLoading }: { isProfileLoading: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || isProfileLoading}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
      Personalize This Step
    </Button>
  );
}

const getIconForResourceType = (type: string) => {
    switch (type) {
        case 'Video':
            return <Youtube className="h-5 w-5 text-red-500" />;
        case 'Course':
            return <GraduationCap className="h-5 w-5 text-blue-500" />;
        case 'Article':
            return <FileText className="h-5 w-5 text-green-500" />;
        case 'Book':
            return <GraduationCap className="h-5 w-5 text-purple-500" />;
        default:
            return <LinkIcon className="h-5 w-5 text-gray-500" />;
    }
}

type RoadmapViewProps = {
    selectedCareerId?: string;
}

export function RoadmapView({ selectedCareerId = 'software-engineer' }: RoadmapViewProps) {
  const [state, formAction] = useActionState(personalizeMilestoneAction, initialState);
  const { toast } = useToast();
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<{ displayName: string; about: string } | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  const selectedCareer = getCareerById(selectedCareerId) || careers[0];
  const roadmap = selectedCareer.roadmap;
  
  useEffect(() => {
    if (user) {
        setIsProfileLoading(true);
        const db = getFirestore(app);
        const userDocRef = doc(db, 'users', user.uid);
        getDoc(userDocRef).then(docSnap => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setUserProfile({
                    displayName: data.displayName || user.displayName || 'User',
                    about: data.about || 'A student exploring career options.',
                });
            } else {
                setUserProfile({
                    displayName: user.displayName || 'User',
                    about: 'A student exploring career options.'
                });
            }
        }).finally(() => {
            setIsProfileLoading(false);
        });
    } else {
        setIsProfileLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: state.error,
      });
    }
  }, [state, toast]);

  return (
    <Accordion type="single" collapsible className="w-full" defaultValue={roadmap[0].id}>
      {roadmap.map((milestone) => (
        <AccordionItem key={milestone.id} value={milestone.id}>
          <AccordionTrigger className="text-lg font-medium">{milestone.title}</AccordionTrigger>

          <AccordionContent className="space-y-6">
            <p className="text-muted-foreground">{milestone.description}</p>
            
            {state.milestone === milestone.title && state.data ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Your Personalized Action Plan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {state.data.actionPlan.map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <Check className="h-5 w-5 mt-0.5 text-green-500 flex-shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {state.data.learningResources && state.data.learningResources.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Recommended Learning</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {state.data.learningResources.map((resource, index) => (
                                    <a key={index} href={resource.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-3 -mx-3 rounded-lg hover:bg-muted transition-colors">
                                        {resource.thumbnailUrl ? (
                                            <ImageWithFallback
                                                src={resource.thumbnailUrl}
                                                fallback={
                                                    <div className="flex h-[68px] w-[120px] flex-shrink-0 items-center justify-center rounded-md bg-muted">
                                                        {getIconForResourceType(resource.type)}
                                                    </div>
                                                }
                                                alt={`Thumbnail for ${resource.title}`}
                                                width={120}
                                                height={68}
                                                className="rounded-md object-cover w-[120px] h-[68px] bg-muted-foreground flex-shrink-0"
                                                data-ai-hint="video thumbnail"
                                            />
                                        ) : (
                                            <div className="flex h-[68px] w-[120px] flex-shrink-0 items-center justify-center rounded-md bg-muted">
                                                {getIconForResourceType(resource.type)}
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <p className="font-semibold leading-tight">{resource.title}</p>
                                            <p className="text-sm text-muted-foreground">{resource.type}</p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
              </div>
            ) : (
              <form action={formAction}>
                <input type="hidden" name="milestone" value={milestone.title} />
                <input type="hidden" name="userProfile" value={userProfile ? `Name: ${userProfile.displayName}\nAbout: ${userProfile.about}` : ''} />
                <SubmitButton isProfileLoading={isProfileLoading} />
              </form>
            )}

          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
