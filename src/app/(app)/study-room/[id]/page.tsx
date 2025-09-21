
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import Video, { Room, LocalTrack, RemoteParticipant, createLocalTracks } from 'twilio-video';
import { Loader2, Mic, MicOff, VideoIcon, VideoOff, PhoneOff, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const getUsername = (user: any) => {
    if (!user) return 'Anonymous';
    return user.displayName || user.email?.split('@')[0] || 'Anonymous';
};

const Participant = ({ participant }: { participant: RemoteParticipant | any }) => {
    const [videoTracks, setVideoTracks] = useState<(any)[]>([]);
    const [audioTracks, setAudioTracks] = useState<(any)[]>([]);

    const videoRef = useRef<HTMLVideoElement>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        setVideoTracks(Array.from(participant.videoTracks.values()));
        setAudioTracks(Array.from(participant.audioTracks.values()));

        const trackSubscribed = (track: any) => {
            if (track.kind === 'video') {
                setVideoTracks(videoTracks => [...videoTracks, track]);
            } else {
                setAudioTracks(audioTracks => [...audioTracks, track]);
            }
        };

        const trackUnsubscribed = (track: any) => {
            if (track.kind === 'video') {
                setVideoTracks(videoTracks => videoTracks.filter(v => v !== track));
            } else {
                setAudioTracks(audioTracks => audioTracks.filter(a => a !== track));
            }
        };

        participant.on('trackSubscribed', trackSubscribed);
        participant.on('trackUnsubscribed', trackUnsubscribed);

        return () => {
            setVideoTracks([]);
            setAudioTracks([]);
            participant.removeAllListeners();
        };
    }, [participant]);

    useEffect(() => {
        const videoTrack = videoTracks[0];
        if (videoTrack) {
            videoTrack.attach(videoRef.current);
            return () => {
                videoTrack.detach();
            };
        }
    }, [videoTracks]);

    useEffect(() => {
        const audioTrack = audioTracks[0];
        if (audioTrack) {
            audioTrack.attach(audioRef.current);
            return () => {
                audioTrack.detach();
            };
        }
    }, [audioTracks]);

    return (
        <Card className="relative overflow-hidden aspect-video">
            <video ref={videoRef} autoPlay={true} className="w-full h-full object-cover" />
            <audio ref={audioRef} autoPlay={true} />
            <div className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">
                {participant.identity}
            </div>
            {videoTracks.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted">
                    <VideoOff className="h-10 w-10 text-muted-foreground" />
                </div>
            )}
        </Card>
    );
};

export default function StudyRoomVideoPage() {
    const { id: roomName } = useParams();
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [room, setRoom] = useState<Room | null>(null);
    const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
    const [isConnecting, setIsConnecting] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAudioEnabled, setIsAudioEnabled] = useState(true);
    const [isVideoEnabled, setIsVideoEnabled] = useState(true);
    
    const localVideoRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (!user || typeof roomName !== 'string') return;

        const connectToRoom = async () => {
            setIsConnecting(true);
            setError(null);
            
            try {
                const response = await fetch('/api/twilio/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ identity: getUsername(user), room: roomName }),
                });

                if (!response.ok) {
                  const errorData = await response.json();
                  throw new Error(errorData.error || 'Failed to fetch token');
                }

                const { token } = await response.json();

                const localTracks = await createLocalTracks({
                    audio: true,
                    video: { width: 640 }
                });

                const connectedRoom = await Video.connect(token, {
                    name: roomName,
                    tracks: localTracks
                });
                
                setRoom(connectedRoom);
                
                if (localVideoRef.current) {
                    const localVideoTrack = localTracks.find(track => track.kind === 'video');
                    if (localVideoTrack) {
                        const el = localVideoTrack.attach();
                        el.style.width = '100%';
                        el.style.height = '100%';
                        el.style.objectFit = 'cover';
                        localVideoRef.current.innerHTML = '';
                        localVideoRef.current.appendChild(el);
                    }
                }
                
                const remoteParticipants = Array.from(connectedRoom.participants.values());
                setParticipants(remoteParticipants);

                connectedRoom.on('participantConnected', (participant: RemoteParticipant) => {
                    setParticipants(prevParticipants => [...prevParticipants, participant]);
                });

                connectedRoom.on('participantDisconnected', (participant: RemoteParticipant) => {
                    setParticipants(prevParticipants => prevParticipants.filter(p => p !== participant));
                });
                
                connectedRoom.on('disconnected', () => {
                    router.push('/study-room');
                });


            } catch (err: any) {
                console.error("Error connecting to Twilio:", err);
                setError(err.message || "Failed to connect to the video room. Please ensure your Twilio credentials are set correctly in the .env file.");
                toast({
                    variant: 'destructive',
                    title: 'Connection Error',
                    description: err.message || "Could not connect to the room.",
                })
            } finally {
                setIsConnecting(false);
            }
        };

        connectToRoom();

        return () => {
            if (room) {
                room.localParticipant.tracks.forEach(publication => {
                    const attachedElements = publication.track.detach();
                    attachedElements.forEach(element => element.remove());
                });
                room.disconnect();
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, roomName, router, toast]);

    const handleDisconnect = () => {
        if (room) {
            room.disconnect();
        } else {
            router.push('/study-room');
        }
    };
    
    const toggleAudio = () => {
        if (!room) return;
        room.localParticipant.audioTracks.forEach(publication => {
            if(isAudioEnabled) {
                publication.track.disable();
            } else {
                publication.track.enable();
            }
        });
        setIsAudioEnabled(!isAudioEnabled);
    };

    const toggleVideo = () => {
        if (!room) return;
        room.localParticipant.videoTracks.forEach(publication => {
            if(isVideoEnabled) {
                publication.track.disable();
            } else {
                publication.track.enable();
            }
        });
        setIsVideoEnabled(!isVideoEnabled);
    };

    if (isConnecting) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 h-full">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-medium text-muted-foreground">Connecting to study room...</p>
            </div>
        );
    }
    
    if (error) {
         return (
            <Alert variant="destructive" className="max-w-xl mx-auto">
                <AlertTitle>Could Not Connect to Study Room</AlertTitle>
                <AlertDescription>
                   {error}
                   <div className="mt-4">
                       <Button variant="outline" onClick={() => router.push('/study-room')}>Go Back</Button>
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
            <div className="flex-1 p-4 grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {room && (
                    <Card className="relative overflow-hidden aspect-video">
                       <div ref={localVideoRef} className="w-full h-full" />
                       <div className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">
                            {room.localParticipant.identity} (You)
                        </div>
                         {!isVideoEnabled && (
                            <div className="absolute inset-0 flex items-center justify-center bg-muted">
                                <VideoOff className="h-10 w-10 text-muted-foreground" />
                            </div>
                        )}
                    </Card>
                )}
                {participants.map(participant => (
                    <Participant key={participant.sid} participant={participant} />
                ))}
            </div>
            
            <div className="flex justify-center items-center p-4 border-t bg-background gap-4">
                <Button variant={isAudioEnabled ? "secondary" : "destructive"} size="icon" onClick={toggleAudio}>
                    {isAudioEnabled ? <Mic className="h-6 w-6"/> : <MicOff className="h-6 w-6"/>}
                </Button>
                <Button variant={isVideoEnabled ? "secondary" : "destructive"} size="icon" onClick={toggleVideo}>
                    {isVideoEnabled ? <VideoIcon className="h-6 w-6"/> : <VideoOff className="h-6 w-6"/>}
                </Button>
                <Button variant="destructive" size="lg" onClick={handleDisconnect} className="px-6">
                    <PhoneOff className="mr-2 h-5 w-5" /> Leave Room
                </Button>
            </div>
        </div>
    );
}

declare global {
    interface Window {
        JitsiMeetExternalAPI: any;
    }
}
