'use client';

import { useState, useEffect } from 'react';
import { getSoundManager } from '@/lib/sounds';

export default function SoundToggle() {
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    // Load mute state from localStorage
    const saved = localStorage.getItem('plinko-sound-muted');
    if (saved !== null) {
      const muted = saved === 'true';
      setIsMuted(muted);
      getSoundManager().setMuted(muted);
    }
  }, []);

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    getSoundManager().setMuted(newMuted);
    localStorage.setItem('plinko-sound-muted', String(newMuted));
  };

  return (
    <button
      onClick={toggleMute}
      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
      title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
    >
      <span className="text-xl">{isMuted ? '🔇' : '🔊'}</span>
      <span className="text-sm">{isMuted ? 'Unmuted' : 'Muted'}</span>
    </button>
  );
}
