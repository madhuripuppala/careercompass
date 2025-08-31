'use client';

import { studyGroups as initialStudyGroups } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, PlusCircle, Mail } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { app } from '@/lib/firebase';
import { getFirestore, collection, addDoc, onSnapshot, query, serverTimestamp } from "firebase/firestore";
import { Textarea } from '@/components/ui/textarea';

type StudyGroup = {
    id: string;
    title: string;
    topic: string;
    members: number;
    capacity: number;
    createdBy?: string;
    invitedEmails?: string[];
};

export default function StudyRoomPage() {
    const [roomTitle, setRoomTitle] = useState('');
    const [roomTopic, setRoomTopic] = useState('');
    const [invitedEmails, setInvitedEmails] = useState('');
    const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
      const db = getFirestore(app);
      const q = query(collection(db, "studyRooms"));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const groups: StudyGroup[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          groups.push({
            id: doc.id,
            title: data.title,
            topic: data.topic,
            // You might want to store members count in the document or calculate it differently
            members: (data.invitedEmails?.length || 0) + 1,
            capacity: 10,
          });
        });
        setStudyGroups(groups);
      });

      return () => unsubscribe();
    }, []);

    const handleCreateRoom = async () => {
        if (roomTitle.trim()) {
            const db = getFirestore(app);
            const emails = invitedEmails.split(',').map(email => email.trim()).filter(Boolean);

            try {
                const docRef = await addDoc(collection(db, "studyRooms"), {
                  title: roomTitle,
                  topic: roomTopic || 'General',
                  invitedEmails: emails,
                  createdAt: serverTimestamp(),
                  // In a real app, you'd get the current user's ID
                  createdBy: 'user_placeholder', 
                });

                setRoomTitle('');
                setRoomTopic('');
                setInvitedEmails('');
                setIsDialogOpen(false);
                router.push(`/study-room/${docRef.id}`);
            } catch (error) {
                console.error("Error adding document: ", error);
                // Optionally, show an error toast to the user
            }
        }
    }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Room</h1>
          <p className="mt-2 text-muted-foreground">
            Connect with peers, collaborate on projects, and prepare for interviews together.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button size="lg">
                    <PlusCircle className="mr-2" />
                    Create Room
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create a New Study Room</DialogTitle>
                    <DialogDescription>
                        Give your room a title, topic, and invite friends via email to get started.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">
                            Title
                        </Label>
                        <Input id="title" placeholder="e.g., Leetcode Grinders" className="col-span-3" value={roomTitle} onChange={(e) => setRoomTitle(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="topic" className="text-right">
                            Topic
                        </Label>
                        <Input id="topic" placeholder="e.g., Algorithms" className="col-span-3" value={roomTopic} onChange={(e) => setRoomTopic(e.target.value)} />
                    </div>
                     <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="emails" className="text-right pt-2">
                            Invite
                        </Label>
                        <Textarea id="emails" placeholder="friend@example.com, buddy@example.com" className="col-span-3" value={invitedEmails} onChange={(e) => setInvitedEmails(e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleCreateRoom}>Create Room</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {studyGroups.map((group) => (
          <Card key={group.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{group.title}</CardTitle>
              <CardDescription>{group.topic}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="flex items-center text-sm text-muted-foreground">
                <Users className="mr-2 h-4 w-4" />
                <span>{group.members} / {group.capacity} members</span>
              </div>
            </CardContent>
            <CardFooter>
              <Link href={`/study-room/${group.id}`} className='w-full'>
                <Button className="w-full">Join Group</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
