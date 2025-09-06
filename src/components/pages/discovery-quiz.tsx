
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Loader2, Wand2 } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { recommendCareer } from '@/ai/flows/career-recommendation';
import { useToast } from '@/hooks/use-toast';

const questions = [
  {
    id: 'interest',
    text: 'Which of these areas sounds most interesting to you?',
    options: [
      { value: 'technology', label: 'Building and creating with technology' },
      { value: 'creative', label: 'Designing and expressing ideas visually' },
      { value: 'business', label: 'Strategizing, planning, and leading projects' },
      { value: 'analytics', label: 'Analyzing data to find hidden patterns' },
    ],
  },
  {
    id: 'workStyle',
    text: 'What kind of work environment do you prefer?',
    options: [
      { value: 'collaborative', label: 'A collaborative team setting' },
      { value: 'independent', label: 'Working independently on focused tasks' },
      { value: 'hybrid', label: 'A mix of both' },
    ],
  },
  {
    id: 'problemSolving',
    text: 'How do you like to solve problems?',
    options: [
      { value: 'logical', label: 'With logic and structured thinking' },
      { value: 'creative', label: 'With creative and out-of-the-box ideas' },
      { value: 'data-driven', label: 'By looking at data and evidence' },
    ],
  },
  {
    id: 'passion',
    text: 'What are you passionate about? Describe what truly excites you.',
    type: 'textarea',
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
      setStep(step + 1);
    }
  };

  const handleAnswerChange = (id: string, value: string) => {
    setAnswers({ ...answers, [id]: value });
  };
  
  const handleSubmit = () => {
    startTransition(async () => {
        try {
            const result = await recommendCareer({
                interest: answers.interest || '',
                workStyle: answers.workStyle || '',
                problemSolving: answers.problemSolving || '',
                passion: answers.passion || ''
            });

            if (result.careerId) {
                router.push(`/careers?recommendation=${result.careerId}`);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Recommendation Error',
                    description: 'The AI could not determine a career. Please try again.',
                });
            }
        } catch (error) {
            console.error("Error recommending career:", error);
            toast({
                variant: 'destructive',
                title: 'AI Error',
                description: 'There was an error generating your career recommendation. Please try again later.',
            });
        }
    })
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
        {currentQuestion.type === 'textarea' ? (
          <Textarea
            value={answers[currentQuestion.id] || ''}
            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
            placeholder="e.g., I love solving complex puzzles, telling stories through video games, or organizing events..."
            className="mt-4"
            rows={5}
          />
        ) : (
          <RadioGroup
            value={answers[currentQuestion.id]}
            onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
            className="mt-4 space-y-3"
          >
            {currentQuestion.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-3">
                <RadioGroupItem value={option.value} id={`${currentQuestion.id}-${option.value}`} />
                <Label htmlFor={`${currentQuestion.id}-${option.value}`} className="font-normal">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}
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
