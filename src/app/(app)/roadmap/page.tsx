import { RoadmapView } from '@/components/pages/roadmap-view';

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Personalized Roadmap</h1>
        <p className="mt-2 text-muted-foreground">
          This is your action plan. Personalize each step to get a tailored checklist.
        </p>
      </div>
      <RoadmapView />
    </div>
  );
}
