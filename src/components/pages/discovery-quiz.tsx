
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

function QuizResult({ result }: { result: RecommendationOutput }) {
  const recommendedCareer = careers.find(c => c.id === result.careerId);

  return (
    <div className="flex flex-col items-center text-center">
      <div className="p-4 bg-primary/10 rounded-full mb-4">
        <Sparkles className="h-10 w-10 text-primary" />
      </div>
      <h2 className="text-2xl font-bold">Your AI-Powered Recommendation</h2>
      <p className="mt-2 text-muted-foreground">Based on your answers, here's a career path that might be a great fit for you.</p>

      <Card className="mt-6 w-full text-left">
        <CardHeader>
          <CardTitle>{recommendedCareer?.title || 'No Title Found'}</CardTitle>
          <CardDescription>{recommendedCareer?.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <h4 className="font-semibold text-card-foreground/90">Why it's a good fit:</h4>
          <p className="mt-1 text-card-foreground/80">{result.reasoning}</p>
        </CardContent>
        <CardFooter>
            <Button asChild className="w-full">
              <Link href={`/careers?recommendation_id=${result.careerId}`}>Explore Recommended Careers</Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export function DiscoveryQuiz() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<RecommendationInput>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<RecommendationOutput | null>(null);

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
    setIsSubmitting(true);
    toast({
        title: "Analyzing your answers...",
        description: "Our AI is crafting your personalized recommendation.",
    });

    try {
        const result = await getCareerRecommendation(answers as RecommendationInput);
        setResult(result);
        
        toast({
            title: "Quiz Completed!",
            description: "Here is your AI-recommended career path.",
        });

    } catch (error) {
        console.error("Error getting recommendation: ", error);
        toast({
            variant: 'destructive',
            title: 'An Error Occurred',
            description: 'We couldn\'t generate a recommendation right now. Please try again.',
        });
    } finally {
        setIsSubmitting(false);
    }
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
            {result ? "Here's your personalized result." : "Answer a few questions to get a personalized, AI-powered career recommendation."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result ? (
            <QuizResult result={result} />
          ) : (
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
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex justify-between items-center">
                <Button variant="outline" onClick={handleBack} disabled={step === 0 || isSubmitting}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                
                {isFinalStep ? (
                   <Button onClick={handleSubmit} disabled={!canProceed || isSubmitting}>
                     {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                     {isSubmitting ? 'Analyzing...' : 'See My Recommendation'}
                   </Button>
                ) : (
                    <Button onClick={handleNext} disabled={!canProceed || isSubmitting}>
                     Next
                   </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
