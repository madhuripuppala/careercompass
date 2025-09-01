
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { getAuth, signOut } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { getFirestore, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Loader2, LogOut } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

type Post = {
  id: string;
  content: string;
  category: string;
  timestamp: any;
  cheers: number;
  notesCount: number;
};

const milestoneCategoryLabels: { [key: string]: string } = {
  'career': 'Career',
  'education': 'Education',
  'fitness': 'Fitness',
  'personal-growth': 'Personal Growth',
  'challenge': 'Challenge',
};

const getCategoryLabel = (value: string) => milestoneCategoryLabels[value] || 'General';

export default function ProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const db = getFirestore(app);
    const q = query(
      collection(db, 'posts'),
      where('author.uid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const userPosts: Post[] = [];
        querySnapshot.forEach((doc) => {
          userPosts.push({ id: doc.id, ...doc.data() } as Post);
        });
        setPosts(userPosts);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching user posts:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load your posts.',
          description: error.message,
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, toast]);

  const handleLogout = async () => {
    const auth = getAuth(app);
    await signOut(auth);
    router.push('/login');
  };
  
  const getUsername = () => {
    if (!user) return '';
    if (user.displayName) return user.displayName;
    return user.email?.split('@')[0] || 'User';
  }

  if (!user) {
    return null; // Should be handled by AuthProvider, but as a safeguard
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Card>
        <CardHeader className="flex flex-col items-center text-center sm:flex-row sm:text-left">
          <Avatar className="h-24 w-24 border-2 border-primary">
            <AvatarImage src={user.photoURL || undefined} />
            <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="mt-4 flex-1 sm:ml-6 sm:mt-0">
            <CardTitle className="text-2xl">{getUsername()}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </CardHeader>
      </Card>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Milestones</h2>
        <p className="mt-1 text-muted-foreground">A record of your achievements and challenges.</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <p className="text-center text-muted-foreground py-10">You haven&apos;t posted any milestones yet.</p>
        ) : (
          posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <p className="text-foreground/90 whitespace-pre-wrap">{post.content}</p>
                  <Badge variant="secondary">{getCategoryLabel(post.category)}</Badge>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between text-xs text-muted-foreground bg-muted/50 py-2 px-6">
                <span>
                  {post.timestamp ? formatDistanceToNow(post.timestamp.toDate(), { addSuffix: true }) : 'just now'}
                </span>
                <div className="flex items-center gap-4">
                  <span>🎉 {post.cheers} Cheers</span>
                  <span>📝 {post.notesCount} Notes</span>
                </div>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
