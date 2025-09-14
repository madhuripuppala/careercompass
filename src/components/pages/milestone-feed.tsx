

'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Award, Loader2, MessageSquare, PlusCircle, Share2, Paperclip, Send, Users } from 'lucide-react';
import { app, storage } from '@/lib/firebase';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, updateDoc, increment, arrayUnion, arrayRemove, getDoc, collectionGroup, writeBatch, runTransaction } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/context/auth-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';


const milestoneCategories = [
  { value: 'career', label: 'Career' },
  { value: 'education', label: 'Education' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'personal-growth', label: 'Personal Growth' },
  { value: 'challenge', label: 'Challenge' },
];

type Post = {
  id: string;
  author: {
    name: string;
    avatar: string | null;
    uid: string;
  };
  content: string;
  category: string;
  timestamp: any;
  cheers: number;
  notesCount: number;
  participants: number;
  imageUrl?: string;
  cheeredBy?: string[];
};

type Note = {
    id: string;
    text: string;
    author: {
        name: string;
        avatar: string | null;
        uid: string;
    };
    timestamp: any;
};

function PostInput({ onPost, isPosting }: { onPost: (content: string, category: string, file: File | null) => Promise<void>; isPosting: boolean }) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handlePost = async () => {
    if (content.trim() && category) {
      await onPost(content, category, file);
      setContent('');
      setCategory('');
      setFile(null);
      if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
      }
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handlePaperclipClick = () => {
    fileInputRef.current?.click();
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar>
            <AvatarImage src={user?.photoURL || undefined} />
            <AvatarFallback>{user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className='flex-1'>
            <Textarea
              placeholder="Share a milestone, achievement, or challenge..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="border-none focus-visible:ring-0 shadow-none text-base"
              disabled={isPosting}
            />
            {previewUrl && (
              <div className="mt-4">
                <Image src={previewUrl} alt="Preview" width={400} height={400} className="rounded-lg object-cover max-h-96 w-auto" />
              </div>
            )}
             {file && !previewUrl && (
              <div className="mt-2 text-sm text-muted-foreground">
                Attached: {file.name}
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row flex items-center justify-between gap-2 bg-muted/50 p-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={category} onValueChange={setCategory} disabled={isPosting}>
                <SelectTrigger className="w-full sm:w-[180px] bg-background">
                    <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                    {milestoneCategories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*" />
            <Button variant="ghost" size="icon" onClick={handlePaperclipClick} disabled={isPosting}>
                <Paperclip className="h-5 w-5" />
            </Button>
          </div>
          <Button onClick={handlePost} disabled={isPosting || !content.trim() || !category} className="w-full sm:w-auto">
            {isPosting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Post Milestone
            <Send className="ml-2 h-4 w-4" />
          </Button>
      </CardFooter>
    </Card>
  );
}

function NotesSection({ postId }: { postId: string }) {
    const [notes, setNotes] = useState<Note[]>([]);
    const [newNote, setNewNote] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const { user } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        const db = getFirestore(app);
        const notesQuery = query(collection(db, `posts/${postId}/notes`), orderBy("timestamp", "asc"));
        const unsubscribe = onSnapshot(notesQuery, (snapshot) => {
            const notesData: Note[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
            setNotes(notesData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching notes:", error);
            toast({ variant: 'destructive', title: 'Error fetching notes' });
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [postId, toast]);
    
    const getUsername = (author: any) => {
      if (!author) return 'User';
      return author.name || author.email?.split('@')[0] || 'User';
    }

    const handlePostNote = async () => {
        if (!user || !newNote.trim()) return;
        setIsPosting(true);
        const db = getFirestore(app);
        try {
            const postRef = doc(db, 'posts', postId);
            const notesColRef = collection(postRef, 'notes');
            await addDoc(notesColRef, {
                text: newNote,
                author: {
                    name: user.displayName || user.email?.split('@')[0] || 'User',
                    avatar: user.photoURL,
                    uid: user.uid,
                },
                timestamp: serverTimestamp(),
            });
            await updateDoc(postRef, { notesCount: increment(1) });
            setNewNote('');
        } catch (error: any) {
            console.error("Error posting note:", error);
            toast({ variant: 'destructive', title: 'Error posting note', description: error.message });
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <div className="p-4 space-y-4">
            {isLoading ? (
                <div className="flex justify-center items-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : notes.length > 0 ? (
                notes.map(note => (
                    <div key={note.id} className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={note.author.avatar || undefined} />
                            <AvatarFallback>{getUsername(note.author).charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 rounded-lg bg-muted px-3 py-2">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold">{getUsername(note.author)}</p>
                                <p className="text-xs text-muted-foreground">
                                    {note.timestamp ? formatDistanceToNow(note.timestamp.toDate(), { addSuffix: true }) : 'just now'}
                                </p>
                            </div>
                            <p className="text-sm text-foreground/90">{note.text}</p>
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-center text-sm text-muted-foreground">Be the first to leave a note.</p>
            )}

            <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} />
                    <AvatarFallback>{user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    <Textarea 
                        placeholder="Write a note..." 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        disabled={isPosting}
                        className="min-h-[4rem]"
                    />
                    <Button onClick={handlePostNote} disabled={isPosting || !newNote.trim()} size="sm">
                        {isPosting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Post Note
                    </Button>
                </div>
            </div>
        </div>
    );
}

export function MilestoneFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const [cheeredPosts, setCheeredPosts] = useState<Set<string>>(new Set());
  const [openNotesId, setOpenNotesId] = useState<string | null>(null);

  const getUsername = (author: any) => {
      if (!author) return 'User';
      return author.name || author.email?.split('@')[0] || 'User';
  };

  useEffect(() => {
    const db = getFirestore(app);
    const q = query(collection(db, "posts"), orderBy("timestamp", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData: Post[] = [];
      const newCheered = new Set<string>();

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const post = {
            id: doc.id,
            author: data.author,
            content: data.content || data.action, 
            category: data.category || 'career', 
            timestamp: data.timestamp,
            cheers: data.cheers || 0,
            notesCount: data.notesCount || 0,
            participants: data.participants || 0,
            imageUrl: data.imageUrl,
            cheeredBy: data.cheeredBy || [],
        };
        postsData.push(post);
        if (user && post.cheeredBy.includes(user.uid)) {
            newCheered.add(post.id);
        }
      });
      setPosts(postsData);
      setCheeredPosts(newCheered);
      setIsLoading(false);
    }, (error) => {
        console.error("Error fetching posts: ", error);
        toast({
          variant: 'destructive',
          title: 'Error fetching posts',
          description: error.message,
        })
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [toast, user]);

  const handlePost = async (content: string, category: string, file: File | null) => {
    if (!user) return;
    setIsPosting(true);
    
    const db = getFirestore(app);
    let publicUrl = '';

    try {
      if (file) {
          const fileType = file.type.startsWith('image/') ? 'images' : 'videos';
          const filePath = `${fileType}/${user.uid}/${Date.now()}-${file.name}`;
          const storageRef = ref(storage, filePath);
          const uploadTask = uploadBytesResumable(storageRef, file);

          await new Promise((resolve, reject) => {
              uploadTask.on('state_changed', 
                  null, 
                  (error) => reject(error),
                  async () => {
                      publicUrl = await getDownloadURL(uploadTask.snapshot.ref);
                      resolve(publicUrl);
                  }
              );
          });
      }

      const postRef = doc(collection(db, "posts"));
      const userRef = doc(db, 'users', user.uid);
      
      await runTransaction(db, async (transaction) => {
          // 1. Create the new post
          transaction.set(postRef, {
            content: content,
            category: category,
            author: {
              name: user.displayName || user.email?.split('@')[0] || 'User',
              avatar: user.photoURL,
              uid: user.uid,
            },
            timestamp: serverTimestamp(),
            cheers: 0,
            notesCount: 0,
            participants: 0,
            imageUrl: publicUrl,
            cheeredBy: [],
          });

          // 2. Update the user's stats
          const userDoc = await transaction.get(userRef);
          if (!userDoc.exists()) {
              transaction.set(userRef, { stats: { milestonesPosted: 1 } });
          } else {
              transaction.update(userRef, { 'stats.milestonesPosted': increment(1) });
          }
      });

    } catch (error: any) {
      console.error("Error adding document: ", error);
      toast({
        variant: 'destructive',
        title: 'Error posting milestone',
        description: error.message,
      });
    } finally {
      setIsPosting(false);
    }
  };
  
  const getCategoryLabel = (value: string) => {
    return milestoneCategories.find(c => c.value === value)?.label || 'General';
  }

  const handleCheer = async (postId: string) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'You must be logged in to cheer.' });
        return;
    }
    
    const db = getFirestore(app);
    const postRef = doc(db, 'posts', postId);
    const isCheered = cheeredPosts.has(postId);

    setCheeredPosts(prev => {
        const newSet = new Set(prev);
        if (isCheered) {
            newSet.delete(postId);
        } else {
            newSet.add(postId);
        }
        return newSet;
    });

    setPosts(prevPosts => prevPosts.map(p => p.id === postId ? { ...p, cheers: p.cheers + (isCheered ? -1 : 1) } : p));


    try {
        await updateDoc(postRef, {
            cheers: increment(isCheered ? -1 : 1),
            cheeredBy: isCheered ? arrayRemove(user.uid) : arrayUnion(user.uid),
        });
    } catch (error: any) {
        console.error("Error updating cheer: ", error);
         setCheeredPosts(prev => {
            const newSet = new Set(prev);
            if (isCheered) { 
                newSet.add(postId);
            } else { 
                newSet.delete(postId);
            }
            return newSet;
        });
        setPosts(prevPosts => prevPosts.map(p => p.id === postId ? { ...p, cheers: p.cheers + (isCheered ? 1 : -1) } : p));
        toast({ variant: 'destructive', title: 'Error cheering post', description: error.message });
    }
  };
  
  const toggleNotes = (postId: string) => {
      setOpenNotesId(prev => prev === postId ? null : postId);
  }


  return (
    <div className="space-y-6">
      <PostInput onPost={handlePost} isPosting={isPosting} />

      <div className="space-y-4">
        {isLoading ? (
            <div className="flex justify-center items-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : posts.map((post) => (
          <Card key={post.id} className="overflow-hidden">
             <CardHeader className="p-4 flex-row items-center gap-3 space-y-0">
                <Avatar>
                  <AvatarImage src={post.author.avatar || undefined} alt={getUsername(post.author)} />
                  <AvatarFallback>{getUsername(post.author).charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <p className="font-semibold text-card-foreground">
                      {getUsername(post.author)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {post.timestamp ? formatDistanceToNow(post.timestamp.toDate(), { addSuffix: true }) : 'just now'}
                    </p>
                </div>
                <Badge variant="outline">{getCategoryLabel(post.category)}</Badge>
             </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-foreground/90 whitespace-pre-wrap">{post.content}</p>
              {post.imageUrl && (
                <div className="mt-4 rounded-lg border bg-muted" data-ai-hint="post image">
                    <Image src={post.imageUrl} alt="Milestone image" width={800} height={400} className="w-full h-auto max-h-[500px] object-cover rounded-md" />
                </div>
              )}
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 bg-muted/20 p-2">
                <div className='flex items-center gap-2 text-sm text-muted-foreground px-2'>
                   {post.cheers > 0 && <span>🎉 {post.cheers} Cheers</span>}
                   {post.cheers > 0 && post.notesCount > 0 && <span>&middot;</span>}
                   {post.notesCount > 0 && <span>{post.notesCount} Notes</span>}
                </div>
                <Separator />
                <div className="grid grid-cols-3 w-full gap-1">
                    <Button variant={cheeredPosts.has(post.id) ? "secondary" : "ghost"} size="sm" onClick={() => handleCheer(post.id)}>🎉 Cheers</Button>
                    <Button variant="ghost" size="sm" onClick={() => toggleNotes(post.id)}>📝 Notes</Button>
                    <Button variant="ghost" size="sm" disabled>🤝 Join Challenge</Button>
                </div>
            </CardFooter>
            <AnimatePresence>
                {openNotesId === post.id && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                      <Separator />
                      <NotesSection postId={post.id} />
                    </motion.div>
                )}
            </AnimatePresence>
          </Card>
        ))}
      </div>
    </div>
  );
}


    