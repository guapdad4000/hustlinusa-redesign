import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Create context
const SoundContext = createContext();

export const useSoundEffects = () => {
  return useContext(SoundContext);
};

export const SoundProvider = ({ children }) => {
  const [isMuted, setIsMuted] = useState(true); // Default to muted for auto-play policies
  
  // We can use simple synthetic oscillators or very short base64 audio clips to avoid extra assets.
  // Instead of complex use-sound with external URLs, generating web audio API sounds is lightweight and reliable.
  const audioCtxRef = useRef(null);

  useEffect(() => {
    // Initialize audio context on first user interaction if not already
    const initAudio = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
    };
    
    window.addEventListener('click', initAudio, { once: true });
    return () => window.removeEventListener('click', initAudio);
  }, []);

  const playClack = () => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
      
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const playGlide = () => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (e.target.closest('button, a')) {
        playClack();
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [isMuted, playClack]);

  return (
    <SoundContext.Provider value={{ playClack, playGlide, isMuted, setIsMuted }}>
      {children}
    </SoundContext.Provider>
  );
};
