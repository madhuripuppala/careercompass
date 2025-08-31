import { CommunityFeed } from '@/components/pages/community-feed';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome to the Community!</h2>
          <p className="text-muted-foreground">See what fellow students are achieving on their career journeys.</p>
        </div>
        <Link href="/quiz">
          <Button size="lg">Find Your Career Path</Button>
        </Link>
      </div>
      <CommunityFeed />
    </div>
  );
}
