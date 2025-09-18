
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { careers } from '@/lib/data';

export function SimulationView() {
  const [selectedCareer, setSelectedCareer] = useState<string>('');

  if (!selectedCareer) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select a Career to Simulate</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <Briefcase className="h-16 w-16 text-primary" />
            <p className="text-muted-foreground">Choose a career path to experience a day in the life through an interactive, AI-powered simulation.</p>
            <Select onValueChange={setSelectedCareer}>
                <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Choose a career..." />
                </SelectTrigger>
                <SelectContent>
                    {careers.map(career => (
                        <SelectItem key={career.id} value={career.id}>
                            {career.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </CardContent>
      </Card>
    );
  }
  
  const careerDetails = careers.find(c => c.id === selectedCareer);

  return (
    <Card>
       <CardHeader>
         <div className="flex items-center gap-4">
            <Briefcase className="h-6 w-6 text-primary" />
            <div>
              <CardTitle>A Day as a {careerDetails?.title}</CardTitle>
              <p className="text-sm text-muted-foreground">An interactive AI simulation</p>
            </div>
         </div>
       </CardHeader>
      <CardContent>
        <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-muted text-center text-muted-foreground">
            <Briefcase className="h-12 w-12 text-primary" />
            <p className="font-medium">The Day in the Life simulation is currently unavailable.</p>
            <p>This feature has been temporarily disabled.</p>
            <Button variant="outline" onClick={() => setSelectedCareer('')}>Choose a different career</Button>
        </div>
      </CardContent>
    </Card>
  );
}
