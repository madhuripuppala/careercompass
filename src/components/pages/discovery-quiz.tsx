
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Loader2, Sparkles, Send } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { getCareerRecommendation, type RecommendationInput, type RecommendationOutput } from '@/ai/flows/recommendation-flow';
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
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<RecommendationInput>>({});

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

  const handleAnswerChange = (id: keyof RecommendationInput, value: string) => {
    setAnswers({ ...answers, [id]: value });
  };
  
  const handleSubmit = async () => {
    toast({
        title: "On your way!",
        description: "Let's see what the AI recommends for you.",
    });

    const queryParams = new URLSearchParams(answers as Record<string, string>);
    router.push(`/careers?${queryParams.toString()}`);
  }

  const currentQuestion = questions[step];
  const progress = ((step + 1) / questions.length) * 100;
  const isFinalStep = step === questions.length - 1;
  const canProceed = answers[currentQuestion.id as keyof RecommendationInput]?.trim();

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Find Your Career Path</CardTitle>
          <CardDescription>
            Answer a few questions to get a personalized, AI-powered career recommendation.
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
                  value={answers[currentQuestion.id as keyof RecommendationInput] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion.id as keyof RecommendationInput, e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="mt-4"
                  rows={5}
                />
              </div>

              <div className="flex justify-between items-center">
                <Button variant="outline" onClick={handleBack} disabled={step === 0}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                
                {isFinalStep ? (
                   <Button onClick={handleSubmit} disabled={!canProceed}>
                     <Send className="mr-2 h-4 w-4" />
                     See My Recommendations
                   </Button>
                ) : (
                    <Button onClick={handleNext} disabled={!canProceed}>
                     Next
                   </Button>
                )}
              </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
