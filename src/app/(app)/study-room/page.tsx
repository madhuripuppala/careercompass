import { studyGroups } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users } from 'lucide-react';

export default function StudyRoomPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Study Room</h1>
        <p className="mt-2 text-muted-foreground">
          Connect with peers, collaborate on projects, and prepare for interviews together.
        </p>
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
              <Button className="w-full">Join Group</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
