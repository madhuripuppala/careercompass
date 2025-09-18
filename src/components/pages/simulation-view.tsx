
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Briefcase, Loader2, Send } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { careers } from '@/lib/data';
import { runSimulation, type SimulationMessage } from '@/ai/flows/simulation-flow';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';

export function SimulationView() {
  const [selectedCareer, setSelectedCareer] = useState<string>('');
  const [messages, setMessages] = useState<SimulationMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleStartSimulation = async () => {
    if (!selectedCareer) return;
    setIsLoading(true);
    setMessages([]);
    try {
      const initialResponse = await runSimulation(selectedCareer, []);
      setMessages([initialResponse]);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to start simulation',
        description: (error as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !selectedCareer) return;

    const userMessage: SimulationMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await runSimulation(selectedCareer, newMessages);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error in simulation',
        description: (error as Error).message,
      });
      setMessages(messages); // Revert to previous messages on error
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        // A bit of a hack to scroll to the bottom.
        // scrollAreaRef.current.scrollTo(0, scrollAreaRef.current.scrollHeight);
    }
  }, [messages]);


  if (!selectedCareer) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select a Career to Simulate</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <Briefcase className="h-16 w-16 text-primary" />
            <p className="text-muted-foreground">Choose a career path to experience a day in the life through an interactive, AI-powered simulation.</p>
            <Select onValueChange={setSelectedCareer}>
                <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Choose a career..." />
                </SelectTrigger>
                <SelectContent>
                    {careers.map(career => (
                        <SelectItem key={career.id} value={career.id}>
                            {career.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </CardContent>
      </Card>
    );
  }
  
  const careerDetails = careers.find(c => c.id === selectedCareer);

  return (
    <Card className="flex h-[calc(100vh-150px)] flex-col">
       <CardHeader className="border-b">
         <div className="flex items-center gap-4">
            <Briefcase className="h-6 w-6 text-primary" />
            <div>
              <CardTitle>A Day as a {careerDetails?.title}</CardTitle>
              <p className="text-sm text-muted-foreground">An interactive AI simulation</p>
            </div>
         </div>
       </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-6 space-y-6">
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 gap-4">
                  <p>You're about to start a simulation for the role of a {careerDetails?.title}.</p>
                  <Button onClick={handleStartSimulation} disabled={isLoading}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Start Simulation"}
                  </Button>
                </div>
            ) : (
                 messages.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                      {message.role === 'model' && (
                        <Avatar className="h-8 w-8 border-2 border-primary">
                          <AvatarFallback><Briefcase size={16} /></AvatarFallback>
                        </Avatar>
                      )}
                      <div className={`max-w-[75%] rounded-lg px-4 py-2 ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      </div>
                       {message.role === 'user' && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                ))
            )}
            {isLoading && messages.length > 0 && (
                 <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 border-2 border-primary">
                        <AvatarFallback><Briefcase size={16} /></AvatarFallback>
                    </Avatar>
                    <div className="max-w-[75%] rounded-lg px-4 py-2 bg-muted">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                </div>
            )}
           </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="border-t p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex w-full items-center gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your response..."
            disabled={isLoading || messages.length === 0}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim() || messages.length === 0}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
