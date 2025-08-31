'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const questions = [
  {
    id: 'interest',
    text: 'Which of these activities sounds most interesting to you?',
    options: [
      { value: 'tech', label: 'Building and creating with technology' },
      { value: 'design', label: 'Designing beautiful and user-friendly products' },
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
];

const careerMapping: Record<string, string> = {
  tech: 'software-engineer',
  design: 'ui-ux-designer',
  analytics: 'data-scientist',
};

export function DiscoveryQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      const interest = answers.interest;
      const recommendedCareerId = careerMapping[interest] || 'software-engineer';
      router.push(`/careers?recommendation=${recommendedCareerId}`);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers({ ...answers, [questions[step].id]: value });
  };

  const currentQuestion = questions[step];
  const progress = ((step + 1) / questions.length) * 100;

  return (
    <div className="space-y-8">
      <div>
        <Label>Progress</Label>
        <Progress value={progress} className="mt-2" />
      </div>

      <div className="min-h-[12rem]">
        <h3 className="font-semibold text-lg">{currentQuestion.text}</h3>
        <RadioGroup
          value={answers[currentQuestion.id]}
          onValueChange={handleAnswerChange}
          className="mt-4 space-y-3"
        >
          {currentQuestion.options.map((option) => (
            <div key={option.value} className="flex items-center space-x-3">
              <RadioGroupItem value={option.value} id={`${currentQuestion.id}-${option.value}`} />
              <Label htmlFor={`${currentQuestion.id}-${option.value}`} className="font-normal">
                {option.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={handleBack} disabled={step === 0}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
          {step === questions.length - 1 ? 'See My Results' : 'Next'}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
