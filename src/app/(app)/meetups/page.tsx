import { meetups } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin } from 'lucide-react';

export default function MeetupsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Professional Meetups</h1>
        <p className="mt-2 text-muted-foreground">
          Find and list professional events to network and learn from industry experts.
        </p>
      </div>
      
      <div className="space-y-6">
        {meetups.map((meetup) => (
          <Card key={meetup.id} className="flex flex-col sm:flex-row">
            <CardHeader className="flex-1">
              <CardTitle>{meetup.title}</CardTitle>
              <CardDescription>{meetup.topic}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col justify-center gap-2 border-t pt-6 sm:border-l sm:border-t-0 sm:pt-0 sm:pl-6">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                <span>{meetup.date}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="mr-2 h-4 w-4" />
                <span>{meetup.location}</span>
              </div>
            </CardContent>
            <CardFooter className="border-t p-6 sm:border-l sm:border-t-0">
              <Button variant="outline">View Details</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
