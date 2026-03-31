import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import splashVideo from '../assets/generated-client-images/splash.mp4';

const NeonLogo = () => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 1, ease: 'easeOut' }}
    className="w-[500px] max-w-[90vw] mx-auto z-10 absolute inset-0 flex items-center justify-center pointer-events-none"
  >
      <svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <defs>
              <filter id="neon-glow-filter" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
                  <feComponentTransfer in="blur" result="faded">
                      <feFuncA type="linear" slope="0.9" />
                  </feComponentTransfer>
                  <feMerge>
                      <feMergeNode in="faded" />
                      <feMergeNode in="faded" />
                      <feMergeNode in="SourceGraphic" />
                  </feMerge>
              </filter>
          </defs>

          <ellipse cx="400" cy="250" rx="380" ry="230" className="neon-border" />

          <g className="neon-text">
              <g transform="translate(400, 220) scale(0.8, 1.4)">
                  <text x="-270" y="45" fontSize="180" textAnchor="middle">H</text>
                  <text x="-160" y="20" fontSize="140" textAnchor="middle">U</text>
                  <text x="-75" y="0" fontSize="110" textAnchor="middle">S</text>
                  <text x="0" y="-10" fontSize="95" textAnchor="middle">T</text>
                  <text x="70" y="0" fontSize="110" textAnchor="middle">L</text>
                  <text x="135" y="20" fontSize="140" textAnchor="middle">I</text>
                  <text x="235" y="45" fontSize="180" textAnchor="middle">N</text>
              </g>
              <text x="400" y="340" textAnchor="middle" className="usa-sub">USA</text>
              <text x="400" y="405" textAnchor="middle" className="clothing-co">CLOTHING CO.</text>
          </g>
      </svg>
  </motion.div>
);

const SplashBreakAnimation = ({ onComplete }) => {
  const [hasBroken, setHasBroken] = useState(false);

  useEffect(() => {
    const breakTimer = setTimeout(() => {
      setHasBroken(true);
    }, 1500); // Cue ball hits after 1.5s

    const finishTimer = setTimeout(() => {
      onComplete();
    }, 3500); // Splash disappears after 3.5s

    return () => {
      clearTimeout(breakTimer);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  // Rack geometry (5 rows)
  const rack = [];
  const rows = 5;
  let id = 1;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col <= row; col++) {
      rack.push({
        id: id++,
        x: (col - row / 2) * 52,
        y: row * 45,
      });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden"
    >
      <video 
        className="absolute inset-0 w-full h-full object-cover mix-blend-luminosity opacity-40 z-0" 
        src={splashVideo} 
        autoPlay 
        muted 
        playsInline 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80 z-0 pointer-events-none" />

      <NeonLogo />

      <div className="relative w-full max-w-lg aspect-square flex items-center justify-center z-20 pointer-events-none">
        {/* Cue ball */}
        <motion.div
          initial={{ y: 600, scale: 1.2 }}
          animate={{ y: hasBroken ? -100 : 0, scale: hasBroken ? 1 : 1.2 }}
          transition={{
            duration: hasBroken ? 0.3 : 1.5,
            ease: hasBroken ? 'easeOut' : 'easeIn',
          }}
          className="absolute z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
        >
          <div className="w-4 h-4 rounded-full bg-white opacity-90 blur-[1px] absolute top-2 left-2" />
        </motion.div>

        {/* Triangle of balls */}
        <div className="relative -top-20">
          {rack.map((ball) => {
            // Random scatter angles
            const scatterAngle = Math.random() * Math.PI * 2;
            const scatterDist = Math.random() * 800 + 400; // Far off screen

            return (
              <motion.div
                key={ball.id}
                initial={{ x: ball.x, y: ball.y, opacity: 1, scale: 1 }}
                animate={
                  hasBroken
                    ? {
                        x: ball.x + Math.cos(scatterAngle) * scatterDist,
                        y: ball.y + Math.sin(scatterAngle) * scatterDist,
                        opacity: 0,
                        rotate: Math.random() * 720 - 360,
                      }
                    : { x: ball.x, y: ball.y, opacity: 1, scale: 1 }
                }
                transition={{
                  duration: hasBroken ? 1.5 + Math.random() * 0.5 : 0,
                  ease: 'easeOut',
                }}
                className="absolute w-12 h-12 rounded-full shadow-lg shadow-black/50 border-2 border-white/10 flex items-center justify-center font-bold text-xs"
                style={{
                  backgroundColor: `hsl(${ball.id * 85}, 80%, 45%)`, // Distinct colors
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-black">
                  {ball.id === 8 ? '8' : ''}
                  {ball.id === 8 && <div className="absolute inset-0 bg-black rounded-full text-white flex items-center justify-center">8</div>}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default SplashBreakAnimation;
