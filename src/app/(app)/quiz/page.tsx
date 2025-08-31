import { DiscoveryQuiz } from '@/components/pages/discovery-quiz';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Discover Your Perfect Career</CardTitle>
          <CardDescription>
            Answer a few questions about your interests and work style to find career paths that suit you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DiscoveryQuiz />
        </CardContent>
      </Card>
    </div>
  );
}
