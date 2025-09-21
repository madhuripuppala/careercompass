
'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RoadmapView } from '@/components/pages/roadmap-view';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Map, Loader2 } from 'lucide-react';

function FollowRoadmapCTA({ careerTitle }: { careerTitle: string }) {
    const encodedCareer = encodeURIComponent(careerTitle);
    return (
        <Card className="mt-8">
            <CardContent className="p-6 text-center">
                <Map className="mx-auto h-10 w-10 text-primary" />
                <h2 className="mt-4 text-xl font-semibold">Ready to Start?</h2>
                <p className="mt-2 text-muted-foreground">
                    Make this your active plan. You can always change it later.
                </p>
                <Button asChild size="lg" className="mt-6">
                    <Link href={`/roadmap?career=${encodedCareer}`}>
                        Follow this Roadmap <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    );
}


function CareerDetailContent() {
    const searchParams = useSearchParams();
    const careerTitle = searchParams.get('title');

    if (!careerTitle) {
        return (
             <Card className="text-center">
                <CardContent className="p-10">
                    <h2 className="mt-4 text-xl font-semibold">Career Not Found</h2>
                    <p className="mt-2 text-muted-foreground">
                    The specified career could not be found. Please return to the career exploration page.
                    </p>
                    <Button asChild className="mt-6">
                    <Link href="/careers">
                        Explore Careers
                    </Link>
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <RoadmapView selectedCareer={careerTitle} />
            <FollowRoadmapCTA careerTitle={careerTitle} />
        </div>
    );
}

export default function CareerDetailPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
            <CareerDetailContent />
        </Suspense>
    );
}
