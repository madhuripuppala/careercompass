
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const getUsername = (user: any) => {
    if (!user) return 'Anonymous';
    return user.displayName || user.email?.split('@')[0] || 'Anonymous';
};

declare global {
    interface Window {
        JitsiMeetExternalAPI: any;
    }
}

export default function StudyRoomVideoPage() {
    const { id: roomName } = useParams();
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const jitsiContainerRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const jitsiApi = useRef<any>(null);

    useEffect(() => {
        if (typeof roomName !== 'string' || !user || !jitsiContainerRef.current) {
            return;
        }

        const loadJitsiScript = () => {
            return new Promise<void>((resolve, reject) => {
                if (window.JitsiMeetExternalAPI) {
                    return resolve();
                }
                const script = document.createElement('script');
                script.src = 'https://meet.jit.si/external_api.js';
                script.async = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error('Could not load Jitsi script.'));
                document.head.appendChild(script);
            });
        };

        const startConference = async () => {
            try {
                await loadJitsiScript();
                const domain = 'meet.jit.si';
                const jitsiRoomName = `CareerCompass-Room-${roomName.replace(/[^a-zA-Z0-9_-]/g, '')}`;
                const options = {
                    roomName: jitsiRoomName,
                    width: '100%',
                    height: '100%',
                    parentNode: jitsiContainerRef.current,
                    userInfo: {
                        email: user.email || '',
                        displayName: getUsername(user),
                    },
                    interfaceConfigOverwrite: {
                        SHOW_CHROME_EXTENSION_BANNER: false,
                    },
                    configOverwrite: {
                        startWithAudioMuted: false,
                        startWithVideoMuted: false,
                        prejoinPageEnabled: false,
                    },
                };

                jitsiApi.current = new window.JitsiMeetExternalAPI(domain, options);
                
                jitsiApi.current.on('videoConferenceLeft', () => {
                    // Redirect based on whether it was a study room or meetup
                    if (router.pathname?.includes('study-room')) {
                        router.push('/study-room');
                    } else {
                        router.push('/meetups');
                    }
                });
                
                setLoading(false);

            } catch (err: any) {
                console.error('Failed to start Jitsi conference:', err);
                setError(err.message || 'An unknown error occurred while setting up the video room.');
                setLoading(false);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not initialize the video room.'
                })
            }
        };
        
        startConference();

        return () => {
            jitsiApi.current?.dispose();
        };
    }, [roomName, user, router, toast]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 h-full p-8">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-medium text-muted-foreground">Preparing video room...</p>
            </div>
        );
    }

    if (error) {
         return (
            <Alert variant="destructive" className="max-w-xl mx-auto">
                <AlertTitle>Could Not Load Video Room</AlertTitle>
                <AlertDescription>
                   {error}
                   <div className="mt-4">
                       <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
                   </div>
                </AlertDescription>
            </Alert>
        );
    }
    
    if (typeof roomName !== 'string') {
        return notFound();
    }


    return (
        <div className="h-[calc(100vh-100px)] w-full flex flex-col">
            <div ref={jitsiContainerRef} className="flex-1 w-full h-full" />
        </div>
    );
}
