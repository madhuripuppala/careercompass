
'use client';

import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Book } from 'lucide-react';

export function TaskDeepDiveViewSkeleton() {
  return (
     <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 text-center text-muted-foreground">
        <Book className="h-12 w-12 text-primary" />
        <p className="font-medium">Loading details...</p>
    </div>
  )
}

export function TaskDeepDiveView({ task }: { task: string }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Deep Dive</p>
        <h1 className="text-2xl font-bold tracking-tight">{task}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Feature Unavailable</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex h-full min-h-[15rem] flex-col items-center justify-center gap-4 text-center text-muted-foreground">
                <Book className="h-12 w-12 text-primary" />
                <p className="font-medium">The AI-powered task deep dive is currently unavailable.</p>
                <p>This feature has been temporarily disabled.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
