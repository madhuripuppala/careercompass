
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { careers } from '@/lib/data';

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

const careerKeywords: Record<string, string[]> = {
    'software-engineer': ['software', 'engineer', 'code', 'python', 'javascript', 'tech', 'developer', 'programming'],
    'ui-ux-designer': ['design', 'ui', 'ux', 'creative', 'figma', 'sketch', 'visual'],
    'data-scientist': ['data', 'analytics', 'statistics', 'machine learning', 'python'],
    'marketing-manager': ['marketing', 'brand', 'growth', 'seo', 'campaigns'],
    'graphic-designer': ['graphic', 'art', 'visual', 'photoshop', 'illustrator'],
    'financial-analyst': ['finance', 'financial', 'investment', 'numbers', 'excel'],
    'nurse-practitioner': ['nurse', 'healthcare', 'patient', 'medical'],
};

export function DiscoveryQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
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
    const allAnswers = Object.values(answers).join(' ').toLowerCase();
    let recommendationId: string | null = null;
    let maxScore = 0;

    for (const careerId in careerKeywords) {
        let currentScore = 0;
        for (const keyword of careerKeywords[careerId]) {
            if (allAnswers.includes(keyword)) {
                currentScore++;
            }
        }
        if (currentScore > maxScore) {
            maxScore = currentScore;
            recommendationId = careerId;
        }
    }

    toast({
        title: "Quiz Completed!",
        description: "Let's see your recommended career path.",
    });

    let url = '/careers';
    if (recommendationId) {
        url += `?recommendation_id=${recommendationId}`;
    }
    router.push(url);
  }

  const currentQuestion = questions[step];
  const progress = ((step + 1) / questions.length) * 100;
  const isFinalStep = step === questions.length - 1;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Find Your Career Path</CardTitle>
          <CardDescription>
            Answer a few questions to get a personalized career recommendation.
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
                <Button variant="outline" onClick={handleBack} disabled={step === 0}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                
                {isFinalStep ? (
                   <Button onClick={handleSubmit} disabled={!answers[currentQuestion.id]}>
                     See My Recommendation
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
    </div>
  );
}
