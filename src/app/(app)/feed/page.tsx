
import { MilestoneFeed } from '@/components/pages/milestone-feed';

export default function FeedPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Milestone Feed</h1>
        <p className="mt-2 text-muted-foreground">
          Share your progress, celebrate achievements, and get support from the community.
        </p>
      </div>
      <MilestoneFeed />
    </div>
  );
}
