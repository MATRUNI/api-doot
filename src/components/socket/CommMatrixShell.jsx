import React, { useRef, useState } from 'react';
import { MessageSquare, PhoneCall } from 'lucide-react';
import ChatComponent from './ChatComponent';
import VoiceCallRoom from './VoiceCallRoom';

export default function CommMatrixShell() {
  const [isVoiceActive,setIsVoiceActive] = useState(false);

  const audioUnlocked = useRef(false);
  const unlockAudio = async () => {
    if (audioUnlocked.current) return;

    try {
      const audio = new Audio('/silence.wav');

      audio.volume = 0;

      await audio.play();
      audio.pause();
      audio.currentTime = 0;

      audioUnlocked.current = true;

      console.log("Audio unlocked");
    } catch (err) {
      console.warn("Audio unlock failed:", err);
    }
  };
  return (
    <div
      className="comm-shell-wrapper u-flex u-flex-col u-flex-1 t-bg u-gap-2"
      style={{ minHeight: 0, padding: 10, boxSizing: 'border-box' }}
      onPointerDown={unlockAudio}
    >
      <nav className="p-panel u-flex u-gap-2 u-shrink-0" style={{ padding: 6 }}>
        <button 
          className={`p-btn p-btn-sm u-flex-1 u-justify-center u-mono u-bold ${!isVoiceActive ? 'c-brand' : 'p-btn-ghost'}`}
          onClick={() => setIsVoiceActive(false)}
        >
          <MessageSquare size={14} />
          <span>TEXT_STREAM</span>
        </button>
        <button 
          className={`p-btn p-btn-sm u-flex-1 u-justify-center u-mono u-bold ${isVoiceActive ? 'c-brand' : 'p-btn-ghost'}`}
          onClick={() => setIsVoiceActive(true)}
        >
          <PhoneCall size={14} />
          <span>VOICE_ROOM</span>
        </button>
      </nav>

      <div className="u-flex-1 u-flex u-flex-col" style={{ minHeight: 0 }}>
        {isVoiceActive?<VoiceCallRoom/>:<ChatComponent/>}
      </div>
    </div>
  );
}