
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Loader2, Wand2, ArrowRightCircle } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateInspiration, type GenerateInspirationOutput } from '@/ai/flows/generate-inspiration-flow';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { careers } from '@/lib/data';
import Link from 'next/link';

const questions = [
  {
    id: 'goals',
    text: 'What are your primary career goals? (Your Objectives)',
    placeholder: 'e.g., "Find a stable job in tech," "Start my own business," "Find a career that allows for creative expression and travel."'
  },
  {
    id: 'situation',
    text: 'Describe your current situation. (Skills, Resources, Constraints)',
    placeholder: 'e.g., "I\'m a computer science student with strong Python skills but limited real-world project experience. I can dedicate about 10 hours a week to learning."'
  },
  {
    id: 'education',
    text: 'What is your educational background? (Major, Subjects, Interests)',
    placeholder: 'e.g., "I\'m studying computer science with a minor in psychology. I\'m particularly interested in artificial intelligence and human-computer interaction."'
  },
  {
    id: 'preferences',
    text: 'What are your preferences and values in a work environment?',
    placeholder: 'e.g., "I prefer collaborative, fast-paced environments. I am motivated by personal growth and making an impact. A healthy work-life balance is important to me."'
  },
  {
    id: 'obstacles',
    text: 'What are your biggest obstacles or challenges right now?',
    placeholder: 'e.g., "I\'m not sure which career path to choose," "I lack confidence in my skills," "I have a hard time staying motivated when learning on my own."'
  },
];

export function DiscoveryQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [inspiration, setInspiration] = useState<GenerateInspirationOutput | null>(null);
  const [recommendedCareerId, setRecommendedCareerId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleAnswerChange = (id: string, value: string) => {
    setAnswers({ ...answers, [id]: value });
  };
  
  const handleSubmit = () => {
    startTransition(async () => {
        setInspiration(null);
        setRecommendedCareerId(null);
        try {
            const result = await generateInspiration({
                goals: answers.goals || '',
                situation: answers.situation || '',
                education: answers.education || '',
                preferences: answers.preferences || '',
                obstacles: answers.obstacles || '',
            });

            if (result) {
                setInspiration(result);
                 toast({
                    title: "Inspiration Found!",
                    description: "Here is a profile of a real person to inspire your journey.",
                });

                // Find a matching career from the static data to get an ID
                const matchedCareer = careers.find(c => 
                    result.keywords.some(keyword => 
                        c.field.toLowerCase().includes(keyword.toLowerCase()) || 
                        c.title.toLowerCase().includes(keyword.toLowerCase())
                    )
                );
                if (matchedCareer) {
                    setRecommendedCareerId(matchedCareer.id);
                }

            } else {
                throw new Error("The AI did not return an inspiration profile.");
            }
        } catch (error: any) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: "AI Generation Failed",
                description: error.message || "There was an issue getting your inspiration. Please try again.",
            });
        }
    });
  }

  const getExploreUrl = () => {
    if (!inspiration) return '/careers';
    
    const profileData = Buffer.from(JSON.stringify(inspiration)).toString('base64');
    let url = `/careers?profile_data=${encodeURIComponent(profileData)}`;

    if (recommendedCareerId) {
        url += `&recommendation_id=${recommendedCareerId}`;
    }
    return url;
  }

  const currentQuestion = questions[step];
  const progress = ((step + 1) / questions.length) * 100;
  const isFinalStep = step === questions.length - 1;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Find an Inspirational Figure</CardTitle>
          <CardDescription>
            Answer a few questions to get a personalized profile of a real-world inspirational figure.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="space-y-8">
              <div>
                <Label>Progress</Label>
                <Progress value={progress} className="mt-2" />
              </div>

              <div className="min-h-[12rem]">
                <h3 className="font-semibold text-lg">{currentQuestion.text}</h3>
                <Textarea
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="mt-4"
                  rows={5}
                />
              </div>

              <div className="flex justify-between items-center">
                <Button variant="outline" onClick={handleBack} disabled={step === 0 || isPending}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                
                {isFinalStep ? (
                   <Button onClick={handleSubmit} disabled={isPending || !answers[currentQuestion.id]}>
                     {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                     Find my Inspiration
                   </Button>
                ) : (
                    <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
                     Next
                     <ArrowRight className="ml-2 h-4 w-4" />
                   </Button>
                )}
              </div>
            </div>
        </CardContent>
      </Card>
      
      {isPending && !inspiration && (
        <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="font-semibold">Finding a real-world person to inspire you...</p>
          <p>This may take a moment.</p>
        </div>
      )}

      {inspiration && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
             <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                <Avatar className="h-24 w-24 border-2 border-primary">
                    <AvatarImage src={`https://picsum.photos/seed/${inspiration.name.split(' ')[0]}/128/128`} data-ai-hint="professional portrait" />
                    <AvatarFallback>{inspiration.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <CardTitle className="text-2xl">{inspiration.name}</CardTitle>
                    <CardDescription>{inspiration.careerSummary}</CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Backstory</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{inspiration.backstory}</p>
            </div>
             <div>
              <h3 className="font-semibold text-lg mb-2">Career Journey</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{inspiration.journey}</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Key Advice For You</h3>
              <div className="rounded-md border bg-muted p-4">
                <p className="font-medium text-foreground/90 whitespace-pre-wrap">{inspiration.advice}</p>
              </div>
            </div>
             <div>
              <h3 className="font-semibold text-lg mb-2">Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {inspiration.keywords.map(keyword => (
                  <Badge key={keyword} variant="secondary">{keyword}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={getExploreUrl()} className="w-full" passHref>
              <Button className="w-full" size="lg">
                  Explore Similar Careers
                  <ArrowRightCircle className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
