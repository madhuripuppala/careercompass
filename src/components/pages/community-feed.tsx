import { communityFeed } from '@/lib/data';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, Award } from 'lucide-react';

function PostInput() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <Avatar>
            <AvatarImage src="https://i.pravatar.cc/40?u=current_user" />
            <AvatarFallback>YOU</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Input placeholder="What's on your mind? Share an achievement..." />
          </div>
          <Button>Post</Button>
        </div>
      </CardHeader>
    </Card>
  )
}

export function CommunityFeed() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Community Feed</h1>
      
      <PostInput />

      <div className="space-y-4">
        {communityFeed.map((post) => (
          <Card key={post.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage src={`https://i.pravatar.cc/40?u=${post.author.name}`} alt={post.author.name} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-card-foreground">
                      {post.author.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{post.timestamp}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2 rounded-md border bg-background p-3">
                    {post.type === 'milestone' ? 
                      <CheckCircle className="h-6 w-6 text-green-500" /> : 
                      <Award className="h-6 w-6 text-yellow-500" />
                    }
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
