
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export function SimulationView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulation Unavailable</CardTitle>
      </CardHeader>
      <CardContent className="min-h-[15rem] space-y-4">
        <div className="flex h-full min-h-[15rem] flex-col items-center justify-center gap-4 text-center text-muted-foreground">
          <Briefcase className="h-12 w-12 text-primary" />
          <p className="font-medium">The AI-powered career simulation is currently unavailable.</p>
          <p>This feature has been temporarily disabled. Please check back later!</p>
        </div>
      </CardContent>
    </Card>
  );
}
