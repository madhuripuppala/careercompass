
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
      jwt: "eyJraWQiOiJ2cGFhcy1tYWdpYy1jb29raWUtOWU3ZGQ0MzJhYWQ3NDY1NjhiMDllZGIxNTgzZTc2NmMvYjVkOGRiLVNBTVBMRV9BUFAiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJqaXRzaSIsImlzcyI6ImNoYXQiLCJpYXQiOjE3NTkwNTYyNzIsImV4cCI6MTc1OTA2MzQ3MiwibmJmIjoxNzU5MDU2MjY3LCJzdWIiOiJ2cGFhcy1tYWdpYy1jb29raWUtOWU3ZGQ0MzJhYWQ3NDY1NjhiMDllZGIxNTgzZTc2NmMiLCJjb250ZXh0Ijp7ImZlYXR1cmVzIjp7ImxpdmVzdHJlYW1pbmciOmZhbHNlLCJmaWxlLXVwbG9hZCI6ZmFsc2UsIm91dGJvdW5kLWNhbGwiOmZhbHNlLCJzaXAtb3V0Ym91bmQtY2FsbCI6ZmFsc2UsInRyYW5zY3JpcHRpb24iOmZhbHNlLCJsaXN0LXZpc2l0b3JzIjpmYWxzZSwicmVjb3JkaW5nIjpmYWxzZSwiZmxpcCI6ZmFsc2V9LCJ1c2VyIjp7ImhpZGRlbi1mcm9tLXJlY29yZGVyIjpmYWxzZSwibW9kZXJhdG9yIjp0cnVlLCJuYW1lIjoiVGVzdCBVc2VyIiwiaWQiOiJnb29nbGUtb2F1dGgyfDEwNTQ3NjIwNjU3MDU3NTUzMDM0NSIsImF2YXRhciI6IiIsImVtYWlsIjoidGVzdC51c2VyQGNvbXBhbnkuY29tIn19LCJyb29tIjoiKiJ9.V_GzWb-I-o0r1-5J0H1a6R7S_B1n2n7e2C6k2Z9D9b1c7D0b0w4W6e4x8r1y0R8r0f6u7U7V3S0w9p0r2V0c7W6c7f8c0d9v7v6z4f1c9k8x2c1u1j1w4h0w2z6r9y0R8r0f6u7U7V3S0w9p0r2V0c7W6c7f8c0d9v7v6z4f1c9k8x2c1u1j1w4h0w2z6r9y0R8r0f6u7U7V3S0w9p0r2V0c7W6c7f8c0d9v7v6z4f1c9k8x2c1u1j1w4h0w2z6r9y0R8r0f6u7U7V3S0w9p0r2V0c7W6c7f8c0d9v7v6z4f1c9k8x2c1u1j1w4h0w2z6r9y0R8r0f6u7U7V3S0w9p0r2V0c7W6c7f8c0d9v7v6z4f1c9k8x2c1u1j1w4h0w2z6A",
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
