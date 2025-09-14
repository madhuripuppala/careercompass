
import Link from 'next/link';
import { careers } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import type { GenerateInspirationOutput } from '@/ai/flows/generate-inspiration-flow';

type CareersPageProps = {
  searchParams?: {
    recommendation_id?: string;
    profile_data?: string;
  };
};

export default function CareersPage({ searchParams }: CareersPageProps) {
  const recommendedId = searchParams?.recommendation_id;
  const profileData = searchParams?.profile_data;

  let recommendedProfile: GenerateInspirationOutput | null = null;
  if (profileData) {
    try {
      recommendedProfile = JSON.parse(Buffer.from(profileData, 'base64').toString('utf-8'));
    } catch (e) {
      console.error("Failed to parse recommended profile data:", e);
    }
  }

  let displayedMentors = [...careers];
  if (recommendedId) {
    const recommendedCareer = displayedMentors.find(c => c.id === recommendedId);
    if (recommendedCareer) {
      displayedMentors = [recommendedCareer, ...displayedMentors.filter(c => c.id !== recommendedId)];
    }
  }

  const getAvatarUrl = (mentorId: string) => {
    return {
      'software-engineer': 'https://picsum.photos/seed/software/128/128',
      'ui-ux-designer': 'https://picsum.photos/seed/design/128/128',
      'data-scientist': 'https://picsum.photos/seed/data/128/128',
    }[mentorId] || `https://picsum.photos/seed/default/128/128`;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inspiration</h1>
        <p className="mt-2 text-muted-foreground">
          {recommendedId 
            ? "Based on your quiz results, here is a personalized recommendation and other inspirational people."
            : "Explore inspirational people in various fields."
          }
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recommendedProfile && (
          <Card className="relative flex h-full flex-col overflow-hidden border-2 border-primary shadow-lg">
             <Badge className="absolute top-4 right-4 z-10">Recommended for You</Badge>
             <CardHeader className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20 border-2 border-primary">
                      <AvatarImage src={`https://picsum.photos/seed/${recommendedProfile.name.split(' ')[0]}/128/128`} data-ai-hint="professional portrait" />
                      <AvatarFallback>{recommendedProfile.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-xl">{recommendedProfile.name}</CardTitle>
                      <CardDescription>{recommendedProfile.careerSummary}</CardDescription>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 px-6">
                  <p className="mt-4 text-sm">{recommendedProfile.backstory}</p>
              </CardContent>
              <CardFooter className="p-6 pt-0">
                  <Link href="/quiz" className="w-full">
                    <Button variant="outline" className="w-full">
                        <Wand2 className="mr-2 h-4 w-4" /> Find New Inspiration
                    </Button>
                  </Link>
              </CardFooter>
          </Card>
        )}

        {displayedMentors.map((mentor) => (
          <Link key={mentor.id} href={`/careers/${mentor.id}`} className="block transition-transform hover:scale-105 hover:shadow-lg rounded-lg">
            <Card className="relative flex h-full flex-col overflow-hidden">
              {recommendedId === mentor.id && !recommendedProfile && (
                <Badge className="absolute top-4 right-4 z-10">Recommended</Badge>
              )}
              <CardHeader className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20 border-2 border-primary">
                      <AvatarImage src={getAvatarUrl(mentor.id)} data-ai-hint="professional portrait" />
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
                  <div className="flex w-full items-center text-sm font-medium text-primary">
                    View Timeline <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
