
import Link from 'next/link';
import { careers } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type CareersPageProps = {
  searchParams?: {
    recommendation?: string;
  };
};

export default function CareersPage({ searchParams }: CareersPageProps) {
  const recommendedId = searchParams?.recommendation;
  const recommendedCareer = recommendedId ? careers.find(c => c.id === recommendedId) : undefined;
  
  let displayedMentors = careers;
  if (recommendedCareer) {
    displayedMentors = [recommendedCareer, ...careers.filter(c => c.id !== recommendedId)];
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inspiration</h1>
        <p className="mt-2 text-muted-foreground">
          {recommendedId 
            ? "Based on your quiz results, here are some inspirational people in fields that might interest you."
            : "Explore inspirational people in various fields."
          }
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {displayedMentors.map((mentor) => (
          <Card key={mentor.id} className="relative flex flex-col overflow-hidden transition-transform hover:scale-105 hover:shadow-lg">
             {recommendedId === mentor.id && (
               <Badge className="absolute top-4 right-4">Recommended</Badge>
             )}
            <CardHeader className="p-6">
               <div className="flex items-center gap-4">
                 <Avatar className="h-20 w-20 border-2 border-primary">
                    <AvatarImage src={`https://i.pravatar.cc/128?u=${mentor.profile.name}`} />
                    <AvatarFallback>{mentor.profile.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-xl">{mentor.profile.name}</CardTitle>
                    <CardDescription>{mentor.title}</CardDescription>
                  </div>
               </div>
            </CardHeader>
            <CardContent className="flex-1 px-6">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Briefcase className="mr-2 h-4 w-4" />
                  <span>{mentor.profile.title} at <strong>{mentor.profile.company}</strong></span>
                </div>
                <p className="mt-4 text-sm">{mentor.description}</p>
            </CardContent>
            <CardFooter className="p-6 pt-0">
              <Link href={`/careers/${mentor.id}`} className="w-full">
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
