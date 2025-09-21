
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, PlusCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { app } from '@/lib/firebase';
import { getFirestore, collection, addDoc, onSnapshot, query, serverTimestamp, doc, updateDoc, increment, runTransaction, setDoc } from "firebase/firestore";
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '@/components/ui/slider';

type StudyGroup = {
    id: string;
    title: string;
    topic: string;
    members: number;
    capacity: number;
    createdBy?: string;
};

const getUsername = (user: any) => {
    if (!user) return 'Anonymous';
    return user.displayName || user.email?.split('@')[0] || 'Anonymous';
}

const updateUserStats = async (userId: string) => {
    const db = getFirestore(app);
    const userRef = doc(db, 'users', userId);
    try {
        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists()) {
                transaction.set(userRef, { stats: { studySessionsJoined: 1 } });
            } else {
                transaction.update(userRef, { 'stats.studySessionsJoined': increment(1) });
            }
        });
    } catch (e) {
        console.error("Failed to update user stats:", e);
        // We don't re-throw the error, as failing to update stats is not critical
    }
}

export default function StudyRoomPage() {
    const [roomTitle, setRoomTitle] = useState('');
    const [roomTopic, setRoomTopic] = useState('');
    const [memberLimit, setMemberLimit] = useState([10]);
    const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [joiningRoomId, setJoiningRoomId] = useState<string | null>(null);
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();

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
            members: data.members || 1, 
            capacity: data.capacity || 10,
            createdBy: data.createdBy,
          });
        });
        setStudyGroups(groups);
      }, (error) => {
          console.error("Error fetching study rooms: ", error);
          toast({
              variant: 'destructive',
              title: 'Failed to load study rooms.',
              description: error.message
          })
      });

      return () => unsubscribe();
    }, [toast]);

    const handleCreateRoom = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to create a room.'});
            return;
        }
        if (roomTitle.trim()) {
            setIsCreating(true);
            const db = getFirestore(app);
            
            try {
                const docRef = await addDoc(collection(db, "studyRooms"), {
                  title: roomTitle,
                  topic: roomTopic || 'General',
                  capacity: memberLimit[0],
                  members: 1, 
                  createdAt: serverTimestamp(),
                  createdBy: user.uid,
                  creatorName: getUsername(user),
                });
                
                // Update stats after successfully creating the room and navigating
                await updateUserStats(user.uid);
                
                setRoomTitle('');
                setRoomTopic('');
                setMemberLimit([10]);
                setIsDialogOpen(false);
                router.push(`/study-room/${docRef.id}`);

            } catch (error) {
                console.error("Error adding document: ", error);
                toast({
                    variant: 'destructive',
                    title: 'Failed to create room.',
                    description: (error as Error).message
                })
            } finally {
                setIsCreating(false);
            }
        }
    }
    
    const handleJoinRoom = async (groupId: string) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to join a room.' });
            return;
        }
        setJoiningRoomId(groupId);
        const db = getFirestore(app);
        const roomRef = doc(db, 'studyRooms', groupId);
        
        try {
            await runTransaction(db, async (transaction) => {
                const roomSnap = await transaction.get(roomRef);
                if (!roomSnap.exists()) {
                    throw new Error("Room does not exist!");
                }

                const roomData = roomSnap.data();
                if (roomData.members >= roomData.capacity) {
                    throw new Error("This room is already full.");
                }

                transaction.update(roomRef, { members: increment(1) });
            });
            
            // Update stats after successfully joining the room
            await updateUserStats(user.uid);
            
            router.push(`/study-room/${groupId}`);

        } catch (error: any) {
            console.error("Error joining room:", error);
            toast({
                variant: 'destructive',
                title: 'Failed to join room.',
                description: error.message
            });
        } finally {
            setJoiningRoomId(null);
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
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Room
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create a New Study Room</DialogTitle>
                    <DialogDescription>
                        Give your room a title, topic, and set a member limit to get started.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">
                            Title
                        </Label>
                        <Input id="title" placeholder="e.g., Leetcode Grinders" className="col-span-3" value={roomTitle} onChange={(e) => setRoomTitle(e.target.value)} disabled={isCreating} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="topic" className="text-right">
                            Topic
                        </Label>
                        <Input id="topic" placeholder="e.g., Algorithms" className="col-span-3" value={roomTopic} onChange={(e) => setRoomTopic(e.target.value)} disabled={isCreating} />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="limit" className="text-right">
                            Limit
                        </Label>
                        <div className="col-span-3 flex items-center gap-4">
                            <Slider 
                                id="limit"
                                min={2} 
                                max={20} 
                                step={1} 
                                value={memberLimit}
                                onValueChange={setMemberLimit}
                                className="flex-1"
                                disabled={isCreating}
                            />
                            <span className="text-sm font-medium text-muted-foreground">{memberLimit[0]} members</span>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleCreateRoom} disabled={isCreating || !roomTitle.trim()}>
                        {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Room
                    </Button>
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
                <Button className="w-full" onClick={() => handleJoinRoom(group.id)} disabled={group.members >= group.capacity || !!joiningRoomId}>
                    {joiningRoomId === group.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Join Group'}
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
