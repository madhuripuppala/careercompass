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

    const loadJitsiScript = () => {
      const script = document.createElement('script');
      script.src = `https://${domain}/external_api.js`;
      script.async = true;
      script.onload = () => {
        if (window.JitsiMeetExternalAPI && jitsiContainerRef.current) {
          jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        } else {
          console.error('Jitsi API not loaded or container not found');
          setLoading(false);
        }
      };
      script.onerror = () => {
          console.error('Failed to load Jitsi API script');
          setLoading(false);
      }
      document.body.appendChild(script);
      return script;
    }
    
    let scriptElement: HTMLScriptElement | null = null;
    if (!window.JitsiMeetExternalAPI) {
        scriptElement = loadJitsiScript();
    } else if (jitsiContainerRef.current) {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
    }


    return () => {
        jitsiApiRef.current?.dispose();
        jitsiApiRef.current = null;
        if (jitsiContainerRef.current) {
            jitsiContainerRef.current.innerHTML = '';
        }
        if (scriptElement && document.body.contains(scriptElement)) {
            document.body.removeChild(scriptElement);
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
