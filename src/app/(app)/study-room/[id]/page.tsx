
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';

export default function StudyRoomVideoPage() {
  const { id: roomId } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId || typeof roomId !== 'string' || !jitsiContainerRef.current || !user) return;

    if (jitsiApiRef.current) {
      return;
    }

    const magicCookie = 'vpaas-magic-cookie-9e7dd432aad746568b09edb1583e766c';
    const domain = '8x8.vc';
    const scriptUrl = `https://${domain}/${magicCookie}/external_api.js`;

    const options = {
      roomName: `${magicCookie}/career-compass-study-${roomId}`,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      jwt: "eyJraWQiOiJ2cGFhcy1tYWdpYy1jb29raWUtOWU3ZGQ0MzJhYWQ3NDY1NjhiMDllZGIxNTgzZTc2NmMvYjVkOGRiLVNBTVBMRV9BUFAiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJqaXRzaSIsImlzcyI6ImNoYXQiLCJpYXQiOjE3NTY3MzEzNzQsImV4cCI6MTc1NjczODU3NCwibmJmIjoxNzU2NzMxMzY5LCJzdWIiOiJ2cGFhcy1tYWdpYy1jb29raWUtOWU3ZGQ0MzJhYWQ3NDY1NjhiMDllZGIxNTgzZTc2NmMiLCJjb250ZXh0Ijp7ImZlYXR1cmVzIjp7ImxpdmVzdHJlYW1pbmciOmZhbHNlLCJmaWxlLXVwbG9hZCI6ZmFsc2UsIm91dGJvdW5kLWNhbGwiOmZhbHNlLCJzaXAtb3V0Ym91bmQtY2FsbCI6ZmFsc2UsInRyYW5zY3JpcHRpb24iOmZhbHNlLCJsaXN0LXZpc2l0b3JzIjpmYWxzZSwicmVjb3JkaW5nIjpmYWxzZSwiZmxpcCI6ZmFsc2V9LCJ1c2VyIjp7ImhpZGRlbi1mcm9tLXJlY29yZGVyIjpmYWxzZSwibW9kZXJhdG9yIjp0cnVlLCJuYW1lIjoiVGVzdCBVc2VyIiwiaWQiOiJnb29nbGUtb2F1dGgyfDEwNTQ3NjIwNjU3MDU3NTUzMDM0NSIsImF2YXRhciI6IiIsImVtYWlsIjoidGVzdC51c2VyQGNvbXBhbnkuY29tIn19LCJyb29tIjoiKiJ9.lt_MWjMhDPlog166gSMJPe1kw-kYel0b-YL0Reiq3UHjapZuY6AcZsuuHDF9_4XXnxEde3pdSC74u8giHABKxBjvQZHx53SYzJ8XxzJuNHspURIlB4Gdfa12KDVCHqNpNY7FMRZUUcZNAtD38nlmcq1EfavfRh6wr3Kr48hUN9OSCLRrLOExavskt3MNQErqPQ0iRqq1nYT7jXf7xjYslkZYDDwonMdj-ebIis7mOAtP4pejR_SkVIs5unb5oi0NoOmxtYA98D75J0O9HC3IIdi93Z_i-ryuo2jy43u1YTPlwr2CrhWplolEY9UEEX3mWZXGlqjRbDpaW3ykCnLq4Q",
      configOverwrite: {
        prejoinPageEnabled: false,
        startWithAudioMuted: true,
        startWithVideoMuted: true,
      },
      interfaceConfigOverwrite: {
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'desktop', 'chat', 'raisehand',
            'participants-pane', 'tileview', 'fullscreen', 'hangup',
        ],
      },
      userInfo: {
          displayName: user.displayName || user.email || 'Student',
      },
      onload: () => {
        setLoading(false);
      },
    };

    const handleConferenceLeft = () => {
      router.push('/study-room');
    };

    const initializeJitsi = () => {
      if (window.JitsiMeetExternalAPI && jitsiContainerRef.current && !jitsiApiRef.current) {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current.addEventListener('videoConferenceLeft', handleConferenceLeft);
      } else {
        setLoading(false);
      }
    };
    
    if (!window.JitsiMeetExternalAPI) {
      const script = document.createElement('script');
      script.src = scriptUrl;
      script.async = true;
      document.head.appendChild(script);
      script.onload = initializeJitsi;
      script.onerror = () => setLoading(false);
    } else {
      initializeJitsi();
    }

    return () => {
        if (jitsiApiRef.current) {
            jitsiApiRef.current.removeEventListener('videoConferenceLeft', handleConferenceLeft);
            jitsiApiRef.current.dispose();
            jitsiApiRef.current = null;
        }
        if (jitsiContainerRef.current) {
            jitsiContainerRef.current.innerHTML = '';
        }
    };
  }, [roomId, user, router]);
  
  if (typeof roomId !== 'string') {
    return notFound();
  }

  return (
    <div className="flex h-[calc(100vh-100px)] w-full flex-col items-center justify-center">
        {loading && <p>Loading study room...</p>}
        <div ref={jitsiContainerRef} className="h-full w-full" style={{ display: loading ? 'none' : 'block' }} />
    </div>
  );
}

declare global {
    interface Window {
        JitsiMeetExternalAPI: any;
    }
}
