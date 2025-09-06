
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Loader2, Wand2 } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { recommendCareer } from '@/ai/flows/career-recommendation';

const questions = [
  {
    id: 'goals',
    text: 'What are your primary career goals? (Your Objectives)',
    type: 'textarea',
    placeholder: 'e.g., "Find a stable job in tech," "Start my own business," "Find a career that allows for creative expression and travel."'
  },
  {
    id: 'situation',
    text: 'Describe your current situation. (Skills, Resources, Constraints)',
    type: 'textarea',
    placeholder: 'e.g., "I\'m a computer science student with strong Python skills but limited real-world project experience. I can dedicate about 10 hours a week to learning."'
  },
  {
    id: 'preferences',
    text: 'What are your preferences and values in a work environment?',
    type: 'textarea',
    placeholder: 'e.g., "I prefer collaborative, fast-paced environments. I am motivated by personal growth and making an impact. A healthy work-life balance is important to me."'
  },
  {
    id: 'obstacles',
    text: 'What are your biggest obstacles or challenges right now?',
    type: 'textarea',
    placeholder: 'e.g., "I\'m not sure which career path to choose," "I lack confidence in my skills," "I have a hard time staying motivated when learning on my own."'
  },
];

export function DiscoveryQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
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
        try {
            const result = await recommendCareer({
                goals: answers.goals || '',
                situation: answers.situation || '',
                preferences: answers.preferences || '',
                obstacles: answers.obstacles || '',
            });

            if (result.careerId) {
                 toast({
                    title: "Recommendation Found!",
                    description: "Redirecting you to your recommended career path...",
                });
                router.push(`/careers?recommendation=${result.careerId}`);
            } else {
                throw new Error("The AI did not return a career recommendation.");
            }
        } catch (error: any) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: "AI Recommendation Failed",
                description: error.message || "There was an issue getting your recommendation. Please try again.",
            });
        }
    });
  }

  const currentQuestion = questions[step];
  const progress = ((step + 1) / questions.length) * 100;
  const isFinalStep = step === questions.length - 1;

  return (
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
             Get My AI Recommendation
           </Button>
        ) : (
            <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
             Next
             <ArrowRight className="ml-2 h-4 w-4" />
           </Button>
        )}
      </div>
    </div>
  );
}
