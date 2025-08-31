import { communityFeed } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function CommunityFeed() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-6">
          {communityFeed.map((post) => (
            <div key={post.id} className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src={`https://i.pravatar.cc/40?u=${post.author.name}`} alt={post.author.name} />
                <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-baseline justify-between">
                  <p className="font-medium text-card-foreground">
                    {post.author.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{post.timestamp}</p>
                </div>
                <p className="text-sm text-muted-foreground">{post.action}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
