
import { Suspense } from 'react';
import { TaskDeepDiveView, TaskDeepDiveViewSkeleton } from '@/components/pages/task-deep-dive-view';

type DeepDivePageProps = {
  searchParams?: {
    task?: string;
  };
};

export default function DeepDivePage({ searchParams }: DeepDivePageProps) {
  const task = searchParams?.task;

  if (!task) {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-2xl font-bold">No Task Specified</h1>
        <p className="mt-2 text-muted-foreground">Please go back to your roadmap and select a task to deep dive into.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Suspense fallback={<TaskDeepDiveViewSkeleton />}>
        <TaskDeepDiveView task={task} />
      </Suspense>
    </div>
  );
}
