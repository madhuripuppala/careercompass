
'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";
import { Book, CheckCircle, Loader2, Youtube, BookOpen, Wrench, Lightbulb } from 'lucide-react';
import { getDeepDive, type DeepDiveOutput } from "@/ai/flows/deep-dive-flow";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Badge } from "../ui/badge";

export function TaskDeepDiveViewSkeleton() {
  return (
     <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-muted p-8 text-center text-muted-foreground">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="font-medium">Our AI is building your personalized plan...</p>
        <p>This may take a moment.</p>
    </div>
  )
}

function ResourceCard({ title, url, type, description }: DeepDiveOutput['actionableChecklist'][0]['resources'][0]) {
  const Icon = {
    video: Youtube,
    article: BookOpen,
    course: BookOpen,
    tool: Wrench,
    book: Book,
  }[type] || Lightbulb;

  const isYoutubeVideo = url.includes('youtube.com') || url.includes('youtu.be');
  const videoId = isYoutubeVideo ? new URL(url).searchParams.get('v') : null;
  const imageUrl = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null;
  
  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  }

  return (
    <Card className="transition-all hover:shadow-md">
      <Link href={url} target="_blank" rel="noopener noreferrer" className="block">
        {imageUrl && <Image src={imageUrl} alt={title} width={480} height={270} className="rounded-t-lg object-cover" />}
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <CardTitle className="text-base">{title}</CardTitle>
            <Badge variant="secondary" className="flex-shrink-0 capitalize">
              <Icon className="mr-1.5 h-3.5 w-3.5" />
              {type}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
            Source: {getHostname(url)}
        </CardFooter>
      </Link>
    </Card>
  )
}

export function TaskDeepDiveView({ task }: { task: string }) {
  const [deepDiveData, setDeepDiveData] = useState<DeepDiveOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDeepDive = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getDeepDive({ task });
        setDeepDiveData(response);
      } catch (e) {
        console.error("Failed to get deep dive:", e);
        setError("Our AI couldn't generate a plan for this task right now. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeepDive();
  }, [task]);

  if (isLoading) {
    return <TaskDeepDiveViewSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!deepDiveData) {
    return <p>No data available for this task.</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-primary">Deep Dive</p>
        <h1 className="text-2xl font-bold tracking-tight">{task}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{deepDiveData.introduction}</p>
      </div>

      <div className="space-y-12">
        {deepDiveData.actionableChecklist.map((item, index) => (
          <div key={index} className="relative pl-10">
             <div className="absolute -left-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <span className="font-bold">{index + 1}</span>
            </div>

            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="mt-1 text-muted-foreground">{item.description}</p>
            
            {item.resources && item.resources.length > 0 && (
                <div className="mt-4">
                    <h3 className="mb-3 font-semibold text-card-foreground">Recommended Resources</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {item.resources.map((res, resIndex) => (
                            <ResourceCard key={resIndex} {...res} />
                        ))}
                    </div>
                </div>
            )}
          </div>
        ))}
      </div>
      
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertTitle>You've got this!</AlertTitle>
        <AlertDescription>{deepDiveData.conclusion}</AlertDescription>
      </Alert>

    </div>
  );
}
