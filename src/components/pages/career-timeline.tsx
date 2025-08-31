import type { Milestone } from '@/lib/data';
import { CheckCircle, Clock } from 'lucide-react';

type CareerTimelineProps = {
  milestones: Milestone[];
};

export function CareerTimeline({ milestones }: CareerTimelineProps) {
  return (
    <div className="relative space-y-8 pl-8 before:absolute before:inset-y-0 before:left-3 before:w-0.5 before:bg-border">
      {milestones.map((milestone, index) => (
        <div key={milestone.id} className="relative">
          <div className="absolute -left-8 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="rounded-lg border bg-card p-4 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-card-foreground">{milestone.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{milestone.duration}</span>
                </div>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{milestone.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
