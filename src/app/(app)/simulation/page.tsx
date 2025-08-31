import { SimulationView } from '@/components/pages/simulation-view';

export default function SimulationPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">A Day in the Life Simulation</h1>
        <p className="mt-2 text-muted-foreground">
          Experience realistic workplace scenarios. Your choices shape the story.
        </p>
      </div>
      <SimulationView />
    </div>
  );
}
