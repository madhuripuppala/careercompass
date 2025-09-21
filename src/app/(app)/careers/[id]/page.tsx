import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCareerById, careers, type Career } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Copy } from 'lucide-react';
import { CareerTimeline } from '@/components/pages/career-timeline';
import Image from 'next/image';

type CareerDetailsPageProps = {
  params: {
    id: string;
  };
};

export default function CareerDetailsPage({ params }: CareerDetailsPageProps) {
  const careerId = decodeURIComponent(params.id);
  // Try to find a static career first
  let career = getCareerById(careerId);
  const isCustom = !career;

  // If not found, create a mock career object for the custom title
  if (!career) {
    const mockCareerData = careers[0]; // Use software engineer as a template
    career = {
      id: careerId,
      title: careerId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      field: 'Custom',
      description: `A personalized roadmap for ${careerId}`,
      image: 'https://picsum.photos/seed/custom/600/400',
      profile: {
        name: 'Your Mentor',
        title: 'Professional in the Field',
        company: 'Various Companies',
        avatar: 'https://picsum.photos/seed/mentor/128/128',
      },
      timeline: mockCareerData.timeline, // Mock timeline
      roadmap: mockCareerData.roadmap.map(m => ({...m, id: m.id.replace('swe', 'custom')})), // Mock roadmap
    };
  }


  if (!career) {
    notFound();
  }

  const avatarUrl = 'https://picsum.photos/seed/mentor/128/128';

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex flex-col items-start gap-6 sm:flex-row">
          <Avatar className="h-24 w-24 border-2 border-primary">
            <AvatarImage src={avatarUrl} data-ai-hint="professional portrait" />
            <AvatarFallback>{career.title.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-sm font-medium text-primary">{isCustom ? 'Your Custom Roadmap' : 'Inspiration'}</p>
            <h1 className="text-3xl font-bold tracking-tight">{career.title}</h1>
            <p className="mt-1 text-muted-foreground">
              A timeline of milestones for becoming a {career.title}.
            </p>
          </div>
          <Link href={`/roadmap?career=${encodeURIComponent(career.title)}`} passHref>
            <Button size="lg">
              <Copy className="mr-2 h-4 w-4" /> Follow this Roadmap
            </Button>
          </Link>
        </div>
      </div>
      
      <CareerTimeline milestones={career.roadmap} />
    </div>
  );
}

export async function generateStaticParams() {
    return careers.map((career) => ({
        id: career.id,
    }));
}
