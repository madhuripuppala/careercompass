
import { deepDiveOnTask } from "@/ai/flows/deep-dive-flow";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Check, Link as LinkIcon, Youtube, FileText, Wrench, Book } from 'lucide-react';
import { Skeleton } from "../ui/skeleton";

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
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-6 w-1/2" />
      
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-48" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-full" />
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

export async function TaskDeepDiveView({ task }: { task: string }) {
  const userProfile = "A student exploring career options and looking for a detailed, step-by-step guide.";
  const result = await deepDiveOnTask({ task, userProfile });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Deep Dive</p>
        <h1 className="text-3xl font-bold tracking-tight">{task}</h1>
        <p className="mt-2 text-muted-foreground">
          Estimated time to complete: <strong>{result.timeEstimate}</strong>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Step-by-Step Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.subTasks.map((subTask, index) => (
              <li key={index} className="flex items-start gap-3">
                <Check className="h-5 w-5 mt-0.5 text-green-500 flex-shrink-0" />
                <span>{subTask}</span>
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
            {result.resources.map((resource, index) => (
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
