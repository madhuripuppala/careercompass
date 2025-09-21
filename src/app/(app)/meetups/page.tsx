
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, PlusCircle, Loader2, Video } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { app } from '@/lib/firebase';
import { getFirestore, collection, addDoc, onSnapshot, query, serverTimestamp, orderBy, doc, runTransaction, increment } from "firebase/firestore";
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';

type Meetup = {
    id: string;
    title: string;
    topic: string;
    location: string;
    date: string;
};

const getUsername = (user: any) => {
    if (!user) return 'Anonymous';
    return user.displayName || user.email?.split('@')[0] || 'Anonymous';
}

export default function MeetupsPage() {
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState('');
    const [meetups, setMeetups] = useState<Meetup[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [joiningMeetupId, setJoiningMeetupId] = useState<string | null>(null);
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
      const db = getFirestore(app);
      const q = query(collection(db, "meetups"), orderBy("date", "asc"));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const groups: Meetup[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          groups.push({
            id: doc.id,
            title: data.title,
            topic: data.topic,
            location: data.location,
            date: data.date,
          });
        });
        setMeetups(groups);
      }, (error) => {
          console.error("Error fetching meetups: ", error);
          toast({
              variant: 'destructive',
              title: 'Failed to load meetups.',
              description: error.message
          })
      });

      return () => unsubscribe();
    }, [toast]);

    const handleCreateMeetup = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to create a meetup.'});
            return;
        }
        if (title.trim() && topic.trim() && location.trim() && date.trim()) {
            setIsCreating(true);
            const db = getFirestore(app);
            
            try {
                await addDoc(collection(db, "meetups"), {
                  title,
                  topic,
                  location,
                  date,
                  createdAt: serverTimestamp(),
                  createdBy: user.uid,
                  creatorName: getUsername(user),
                  members: 0,
                });
                
                setTitle('');
                setTopic('');
                setLocation('');
                setDate('');
                setIsDialogOpen(false);
                toast({ title: 'Meetup created successfully!' });
            } catch (error) {
                console.error("Error adding document: ", error);
                toast({
                    variant: 'destructive',
                    title: 'Failed to create meetup.',
                    description: (error as Error).message
                })
            } finally {
                setIsCreating(false);
            }
        }
    }

    const handleJoinMeetup = async (meetupId: string) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to join a meetup.' });
            return;
        }
        setJoiningMeetupId(meetupId);
        const db = getFirestore(app);
        const meetupRef = doc(db, 'meetups', meetupId);
        
        try {
            // We can increment a member count if we want, similar to study rooms
            await runTransaction(db, async (transaction) => {
                const meetupSnap = await transaction.get(meetupRef);
                if (!meetupSnap.exists()) {
                    throw new Error("Meetup does not exist!");
                }
                // Optionally increment a member count
                transaction.update(meetupRef, { members: increment(1) });
            });
            
            router.push(`/study-room/${meetupId}`);

        } catch (error: any) {
            console.error("Error joining meetup:", error);
            toast({
                variant: 'destructive',
                title: 'Failed to join meetup.',
                description: error.message
            });
            setJoiningMeetupId(null);
        }
    }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Professional Meetups</h1>
          <p className="mt-2 text-muted-foreground">
            Find, list, and join professional events to network and learn from industry experts.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button size="lg">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Meetup
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create a New Meetup</DialogTitle>
                    <DialogDescription>
                        Fill in the details for your new professional event. A video room will be created automatically.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">
                            Title
                        </Label>
                        <Input id="title" placeholder="e.g., Tech Networking Night" className="col-span-3" value={title} onChange={(e) => setTitle(e.target.value)} disabled={isCreating} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="topic" className="text-right">
                            Topic
                        </Label>
                        <Input id="topic" placeholder="e.g., AI in Fintech" className="col-span-3" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={isCreating} />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="location" className="text-right">
                            Location
                        </Label>
                        <Input id="location" placeholder="e.g., Online or City Name" className="col-span-3" value={location} onChange={(e) => setLocation(e.target.value)} disabled={isCreating} />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">
                            Date
                        </Label>
                        <Input id="date" type="date" className="col-span-3" value={date} onChange={(e) => setDate(e.target.value)} disabled={isCreating} />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleCreateMeetup} disabled={isCreating}>
                        {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Meetup
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>
      
      {meetups.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">
            <p>No upcoming meetups scheduled.</p>
            <p>Be the first to create one!</p>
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
                <Button className="w-full" onClick={() => handleJoinMeetup(meetup.id)} disabled={!!joiningMeetupId}>
                    {joiningMeetupId === meetup.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Video className="mr-2 h-4 w-4" />
                    )}
                    Join Meetup
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
