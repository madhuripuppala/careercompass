'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Loader2 } from 'lucide-react';
import { app } from '@/lib/firebase';
import { getFirestore, collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

type Meetup = {
  id: string;
  title: string;
  topic: string;
  date: string;
  location: string;
};

export default function MeetupsPage() {
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const db = getFirestore(app);
    const q = query(collection(db, 'meetups'), orderBy('date', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const meetupsData: Meetup[] = [];
        querySnapshot.forEach((doc) => {
          meetupsData.push({ id: doc.id, ...doc.data() } as Meetup);
        });
        setMeetups(meetupsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching meetups:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load meetups.',
          description: error.message,
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Professional Meetups</h1>
        <p className="mt-2 text-muted-foreground">
          Find and list professional events to network and learn from industry experts.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : meetups.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">
            <p>No upcoming meetups scheduled.</p>
            <p>Check back later!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {meetups.map((meetup) => (
            <Card key={meetup.id} className="flex flex-col sm:flex-row">
              <CardHeader className="flex-1">
                <CardTitle>{meetup.title}</CardTitle>
                <CardDescription>{meetup.topic}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col justify-center gap-2 border-t pt-6 sm:border-l sm:border-t-0 sm:pt-0 sm:pl-6">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{meetup.date}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="mr-2 h-4 w-4" />
                  <span>{meetup.location}</span>
                </div>
              </CardContent>
              <CardFooter className="border-t p-6 sm:border-l sm:border-t-0">
                <Button variant="outline">View Details</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
