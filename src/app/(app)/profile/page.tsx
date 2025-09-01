
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { getAuth, signOut, updateProfile } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { getFirestore, collection, query, where, orderBy, onSnapshot, doc, getDoc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, LogOut, Edit, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';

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
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [about, setAbout] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const getUsername = () => {
    if (!user) return '';
    if (user.displayName) return user.displayName;
    return user.email?.split('@')[0] || 'User';
  }

  useEffect(() => {
    if (user) {
      setDisplayName(getUsername());
      
      const db = getFirestore(app);
      const userDocRef = doc(db, 'users', user.uid);
      getDoc(userDocRef).then(docSnap => {
        if (docSnap.exists()) {
            setAbout(docSnap.data().about || '');
        }
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const db = getFirestore(app);
    // Removed orderBy('timestamp', 'desc') to avoid needing a composite index.
    // Sorting will be handled client-side.
    const q = query(
      collection(db, 'posts'),
      where('author.uid', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const userPosts: Post[] = [];
        querySnapshot.forEach((doc) => {
          userPosts.push({ id: doc.id, ...doc.data() } as Post);
        });
        
        // Sort posts on the client-side
        userPosts.sort((a, b) => {
            const dateA = a.timestamp?.toDate() || new Date(0);
            const dateB = b.timestamp?.toDate() || new Date(0);
            return dateB.getTime() - dateA.getTime();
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
  
  const handleEdit = () => {
    if (user) {
        setDisplayName(getUsername());
        const db = getFirestore(app);
        const userDocRef = doc(db, 'users', user.uid);
        getDoc(userDocRef).then(docSnap => {
            if (docSnap.exists()) {
                setAbout(docSnap.data().about || '');
            }
        });
        setIsEditing(true);
    }
  }

  const handleSaveProfile = async () => {
    if (!user || !auth.currentUser) return;
    setIsSaving(true);
    const auth = getAuth(app);
    const db = getFirestore(app);
    
    try {
      // Update Auth profile
      await updateProfile(auth.currentUser, { displayName });

      // Update Firestore profile
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { about, displayName, email: user.email }, { merge: true });

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been successfully updated.',
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message,
      });
    } finally {
      setIsSaving(false);
    }
  };
  

  if (!user) {
    return null; // Should be handled by AuthProvider, but as a safeguard
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Card>
        <CardHeader>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              {isEditing ? (
                <Input 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)} 
                  className="text-2xl font-bold"
                  disabled={isSaving}
                />
              ) : (
                <CardTitle className="text-2xl">{getUsername()}</CardTitle>
              )}
              <CardDescription>{user.email}</CardDescription>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button onClick={handleSaveProfile} disabled={isSaving} size="icon">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)} disabled={isSaving}>
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={handleEdit}>
                  <Edit className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" /> Sign Out
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
            <h3 className="font-semibold text-lg">About Me</h3>
            {isEditing ? (
                 <Textarea 
                  value={about} 
                  onChange={(e) => setAbout(e.target.value)} 
                  placeholder="Tell us a little bit about yourself..."
                  className="mt-2"
                  disabled={isSaving}
                />
            ) : (
                <p className="mt-2 text-muted-foreground">
                    {about || "You haven't written an about section yet."}
                </p>
            )}
        </CardContent>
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
