
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, Award, Loader2 } from 'lucide-react';
import { app } from '@/lib/firebase';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/context/auth-context';

type Post = {
  id: string;
  author: {
    name: string;
    avatar: string | null;
    uid: string;
  };
  action: string;
  timestamp: any;
  type: 'milestone' | 'custom';
};

function PostInput({ onPost, isPosting }: { onPost: (content: string) => Promise<void>; isPosting: boolean }) {
  const [content, setContent] = useState('');
  const { user } = useAuth();

  const handlePost = async () => {
    if (content.trim()) {
      await onPost(content);
      setContent('');
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <Avatar>
            <AvatarImage src={user?.photoURL || undefined} />
            <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Input
              placeholder="What's on your mind? Share an achievement..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isPosting && handlePost()}
              disabled={isPosting}
            />
          </div>
          <Button onClick={handlePost} disabled={isPosting || !content.trim()}>
            {isPosting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Post
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}

export function CommunityFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const db = getFirestore(app);
    const q = query(collection(db, "posts"), orderBy("timestamp", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData: Post[] = [];
      querySnapshot.forEach((doc) => {
        postsData.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(postsData);
      setIsLoading(false);
    }, (error) => {
        console.error("Error fetching posts: ", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePost = async (content: string) => {
    if (!user) return;
    setIsPosting(true);
    const db = getFirestore(app);
    try {
      await addDoc(collection(db, "posts"), {
        action: content,
        author: {
          name: user.displayName || user.email, 
          avatar: user.photoURL,
          uid: user.uid,
        },
        timestamp: serverTimestamp(),
        type: 'custom'
      });
    } catch (error) {
      console.error("Error adding document: ", error);
      // Optionally show a toast notification for the error
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Community Feed</h1>

      <PostInput onPost={handlePost} isPosting={isPosting} />

      <div className="space-y-4">
        {isLoading ? (
            <div className="flex justify-center items-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : posts.map((post) => (
          <Card key={post.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage src={post.author.avatar || undefined} alt={post.author.name} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-card-foreground">
                      {post.author.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {post.timestamp ? formatDistanceToNow(post.timestamp.toDate(), { addSuffix: true }) : 'just now'}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-2 rounded-md border bg-background p-3">
                    {post.type === 'milestone' ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <Award className="h-6 w-6 text-yellow-500" />
                    )}
                    <p className="text-sm text-foreground">{post.action}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
