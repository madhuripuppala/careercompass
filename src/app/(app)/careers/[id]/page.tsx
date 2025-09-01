import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCareerById, type Career } from '@/lib/data';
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
  const career = getCareerById(params.id);

  if (!career) {
    notFound();
  }

  const avatarUrl =
    {
      'software-engineer': 'https://picsum.photos/seed/software/128/128',
      'ui-ux-designer': 'https://picsum.photos/seed/design/128/128',
      'data-scientist': 'https://picsum.photos/seed/data/128/128',
    }[career.id] || `https://picsum.photos/seed/person/128/128`;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex flex-col items-start gap-6 sm:flex-row">
          <Avatar className="h-24 w-24 border-2 border-primary">
            <AvatarImage src={avatarUrl} data-ai-hint="professional portrait" />
            <AvatarFallback>{career.profile.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-sm font-medium text-primary">Inspiration</p>
            <h1 className="text-3xl font-bold tracking-tight">{career.title} Timeline</h1>
            <p className="mt-1 text-muted-foreground">
              Follow the journey of <span className="font-semibold text-card-foreground">{career.profile.name}</span>, a {career.profile.title} at {career.profile.company}.
            </p>
          </div>
          <Link href="/roadmap" passHref>
            <Button size="lg">
              <Copy className="mr-2 h-4 w-4" /> Follow this Roadmap
            </Button>
          </Link>
        </div>
      </div>
      
      <CareerTimeline milestones={career.timeline} />
    </div>
  );
}

export async function generateStaticParams() {
    const { careers } = await import('@/lib/data');
    return careers.map((career) => ({
        id: career.id,
    }));
}
