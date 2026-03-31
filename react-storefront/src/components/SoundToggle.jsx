import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSoundEffects } from './SoundProvider';

const SoundToggle = () => {
  const { isMuted, setIsMuted } = useSoundEffects();

  return (
    <button
      onClick={() => setIsMuted(!isMuted)}
      className="fixed bottom-6 right-6 z-[100] w-10 h-10 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-white hover:bg-neutral-800 hover:scale-105 transition-all shadow-xl"
      title="Toggle Sound"
    >
      {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
    </button>
  );
};

export default SoundToggle;
