
import { RoadmapView } from '@/components/pages/roadmap-view';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Map, Search } from 'lucide-react';

type RoadmapPageProps = {
  searchParams?: {
    career?: string;
  };
};

export default function RoadmapPage({ searchParams }: RoadmapPageProps) {
  const selectedCareerId = searchParams?.career;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {selectedCareerId ? (
        <RoadmapView selectedCareerId={selectedCareerId} />
      ) : (
        <Card className="text-center">
          <CardContent className="p-10">
            <Map className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Your Roadmap is Empty</h2>
            <p className="mt-2 text-muted-foreground">
              To get a personalized roadmap, first find a career that interests you.
            </p>
            <Button asChild className="mt-6">
              <Link href="/careers">
                <Search className="mr-2 h-4 w-4" />
                Explore Careers
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
