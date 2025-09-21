
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';


export function SimulationView() {
  
  return (
      <Card>
        <CardHeader>
          <CardTitle>A Day in the Life Simulation</CardTitle>
          <CardDescription>Experience realistic workplace scenarios. Your choices shape the story.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <Alert>
              <Briefcase className="h-4 w-4" />
              <AlertTitle>Feature Currently Unavailable</AlertTitle>
              <AlertDescription>
                The Day in the Life simulation is currently undergoing improvements. Please check back later.
              </AlertDescription>
            </Alert>
        </CardContent>
      </Card>
  );
}
