
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Award, Briefcase, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { app } from '@/lib/firebase';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';

type Post = {
  id: string;
  content: string;
  category: string;
  timestamp: any;
  cheers: number;
  notesCount: number;
};

type UserStats = {
    milestonesPosted?: number;
    simulationsCompleted?: number;
    studySessionsJoined?: number;
}

const milestoneCategoryLabels: { [key: string]: string } = {
  'career': 'Career',
  'education': 'Education',
  'fitness': 'Fitness',
  'personal-growth': 'Personal Growth',
  'challenge': 'Challenge',
};

const getCategoryLabel = (value: string) => milestoneCategoryLabels[value] || 'General';

function ProfileStats({ stats }: { stats: UserStats }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>My Stats</CardTitle>
                <CardDescription>A summary of your activity and achievements.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
                    <Award className="h-8 w-8 text-primary mb-2" />
                    <p className="text-2xl font-bold">{stats.milestonesPosted || 0}</p>
                    <p className="text-sm text-muted-foreground">Milestones Shared</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
                    <Briefcase className="h-8 w-8 text-primary mb-2" />
                    <p className="text-2xl font-bold">{stats.simulationsCompleted || 0}</p>
                    <p className="text-sm text-muted-foreground">Simulations Done</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
                    <Users className="h-8 w-8 text-primary mb-2" />
                    <p className="text-2xl font-bold">{stats.studySessionsJoined || 0}</p>
                    <p className="text-sm text-muted-foreground">Study Groups</p>
                </div>
            </CardContent>
        </Card>
    )
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [posts] = useState<Post[]>([]);
  const [loadingPosts] = useState(false);
  const [stats, setStats] = useState<UserStats>({});
  
  useEffect(() => {
      if (!user) return;
      const db = getFirestore(app);
      const userRef = doc(db, 'users', user.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
              setStats(doc.data().stats || {});
          }
      });
      return () => unsubscribe();
  }, [user]);
  
  if (authLoading || !user) {
    return (
        <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }
  
  const currentUsername = user.displayName || user.email?.split('@')[0] || 'Guest User';
  const fallbackChar = currentUsername.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Card>
        <CardHeader>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback>{fallbackChar}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <CardTitle className="text-2xl">{currentUsername}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
            <h3 className="font-semibold text-lg">About Me</h3>
            <p className="mt-2 text-muted-foreground">
                This is a guest profile. Explore the app's features!
            </p>
        </CardContent>
      </Card>
      
      <ProfileStats stats={stats} />

      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Milestones</h2>
        <p className="mt-1 text-muted-foreground">A record of your achievements and challenges.</p>
      </div>

      <div className="space-y-4">
        {loadingPosts ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <p className="text-center text-muted-foreground py-10">No milestones have been posted yet.</p>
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
