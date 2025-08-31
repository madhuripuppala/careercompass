import Link from 'next/link';
import Image from 'next/image';
import { careers } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type CareersPageProps = {
  searchParams?: {
    recommendation?: string;
  };
};

export default function CareersPage({ searchParams }: CareersPageProps) {
  const recommendedId = searchParams?.recommendation;
  const recommendedCareer = careers.find(c => c.id.includes(recommendedId || ''));
  const otherCareers = careers.filter(c => !c.id.includes(recommendedId || ''));

  const displayedCareers = recommendedCareer ? [recommendedCareer, ...otherCareers] : careers;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Suggested Career Paths</h1>
        <p className="mt-2 text-muted-foreground">
          Based on your quiz results, here are some careers that might be a great fit for you.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {displayedCareers.map((career, index) => (
          <Card key={career.id} className="flex flex-col overflow-hidden transition-transform hover:scale-105 hover:shadow-lg">
            <CardHeader className="relative p-0">
               <Image
                 src={`https://picsum.photos/seed/${career.id}/600/400`}
                 data-ai-hint={`${career.field} career`}
                 alt={career.title}
                 width={600}
                 height={400}
                 className="aspect-[3/2] w-full object-cover"
               />
               {index === 0 && recommendedId && (
                 <Badge className="absolute top-4 right-4">Recommended</Badge>
               )}
            </CardHeader>
            <CardContent className="flex-1 p-6">
                <Badge variant="secondary" className="mb-2">{career.field}</Badge>
                <CardTitle className="mb-2 text-xl">{career.title}</CardTitle>
                <CardDescription>{career.description}</CardDescription>
            </CardContent>
            <CardFooter className="p-6 pt-0">
              <Link href={`/careers/${career.id}`} className="w-full">
                <Button className="w-full">
                  View Timeline <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
