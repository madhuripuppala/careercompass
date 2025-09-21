
'use client';

import { RoadmapView } from '@/components/pages/roadmap-view';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Map, Search, Loader2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function RoadmapPageContent() {
  const searchParams = useSearchParams();
  const selectedCareer = searchParams.get('career');

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {selectedCareer ? (
        <RoadmapView selectedCareer={selectedCareer} />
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


export default function RoadmapPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <RoadmapPageContent />
    </Suspense>
  )
}
