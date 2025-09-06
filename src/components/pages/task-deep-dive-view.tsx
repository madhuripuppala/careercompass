
'use client';

import { useEffect, useState } from "react";
import { deepDiveOnTask, type DeepDiveOnTaskOutput } from "@/ai/flows/deep-dive-flow";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Link as LinkIcon, Youtube, FileText, Wrench, Book, Loader2 } from 'lucide-react';
import { Skeleton } from "../ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Label } from "../ui/label";

const getIconForResourceType = (type: string) => {
    switch (type) {
        case 'Video':
            return <Youtube className="h-5 w-5 text-red-500" />;
        case 'Article':
            return <FileText className="h-5 w-5 text-green-500" />;
        case 'Tool':
            return <Wrench className="h-5 w-5 text-blue-500" />;
        case 'Documentation':
            return <Book className="h-5 w-5 text-purple-500" />;
        case 'Example':
            return <LinkIcon className="h-5 w-5 text-orange-500" />;
        default:
            return <LinkIcon className="h-5 w-5 text-gray-500" />;
    }
}

export function TaskDeepDiveViewSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
      
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-5 w-full" />
          </div>
           <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-5 w-5/6" />
          </div>
           <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-5 w-full" />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-40" />
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex gap-4">
                <Skeleton className="h-12 w-12 rounded-md" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/4" />
                </div>
            </div>
             <div className="flex gap-4">
                <Skeleton className="h-12 w-12 rounded-md" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/4" />
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function TaskDeepDiveView({ task }: { task: string }) {
  const [data, setData] = useState<DeepDiveOnTaskOutput | null>(null);
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const userProfile = "A student exploring career options and looking for a detailed, step-by-step guide.";
        const result = await deepDiveOnTask({ task, userProfile });
        setData(result);
        setCheckedTasks({}); // Reset checked state for new data
      } catch (error) {
        console.error("Error fetching deep dive:", error);
        toast({
          variant: 'destructive',
          title: "Failed to load deep dive",
          description: "There was an error generating the detailed plan. Please try again."
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [task, toast]);

  const handleCheckChange = (index: number) => {
    setCheckedTasks(prev => ({
      ...prev,
      [index]: !prev[index],
    }));
  };
  
  if (isLoading) {
    return <TaskDeepDiveViewSkeleton />;
  }

  if (!data) {
    return <div className="text-center py-10">Could not load task details. Please try again.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Deep Dive</p>
        <h1 className="text-2xl font-bold tracking-tight">{task}</h1>
        <p className="mt-2 text-muted-foreground">
          Estimated time to complete: <strong>{data.timeEstimate}</strong>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Step-by-Step Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {data.subTasks.map((subTask, index) => (
              <li key={index} className="flex items-start gap-3">
                <Checkbox
                  id={`subtask-${index}`}
                  checked={!!checkedTasks[index]}
                  onCheckedChange={() => handleCheckChange(index)}
                  className="mt-1"
                />
                <Label 
                  htmlFor={`subtask-${index}`} 
                  className={`flex-1 ${checkedTasks[index] ? 'text-muted-foreground line-through' : ''}`}
                >
                  {subTask}
                </Label>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Helpful Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.resources.map((resource, index) => (
                <a key={index} href={resource.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-3 -mx-3 rounded-lg hover:bg-muted transition-colors">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-muted">
                        {getIconForResourceType(resource.type)}
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold leading-tight">{resource.title}</p>
                        <p className="text-sm text-muted-foreground">{resource.type}</p>
                    </div>
                </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
