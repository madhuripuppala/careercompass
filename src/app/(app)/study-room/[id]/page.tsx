
'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound, useParams } from 'next/navigation';

export default function StudyRoomVideoPage() {
  const { id: roomId } = useParams();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId || typeof roomId !== 'string' || !jitsiContainerRef.current) return;

    // Ensure we don't create multiple instances
    if (jitsiApiRef.current) {
      return;
    }

    const domain = 'meet.jit.si';
    const options = {
      roomName: `career-compass-study-${roomId}`,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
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
      onload: () => {
        setLoading(false);
      },
    };

    const initializeJitsi = () => {
      if (window.JitsiMeetExternalAPI && jitsiContainerRef.current && !jitsiApiRef.current) {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current.addEventListener('videoConferenceLeft', () => {
            // Optional: handle user leaving
        });
      } else {
        setLoading(false);
      }
    };
    
    if (!window.JitsiMeetExternalAPI) {
      const script = document.createElement('script');
      script.src = `https://${domain}/external_api.js`;
      script.async = true;
      document.head.appendChild(script);
      script.onload = initializeJitsi;
      script.onerror = () => setLoading(false);
    } else {
      initializeJitsi();
    }


    return () => {
        if (jitsiApiRef.current) {
            jitsiApiRef.current.dispose();
            jitsiApiRef.current = null;
        }
        if (jitsiContainerRef.current) {
            jitsiContainerRef.current.innerHTML = '';
        }
    };
  }, [roomId]);
  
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
