import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ChalkDust = () => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const handleClick = (e) => {
      // Create chalk dust on links and buttons
      const target = e.target.closest('button, a');
      if (target) {
        const { clientX, clientY } = e;
        
        const newParticles = Array.from({ length: 8 }).map((_, i) => ({
          id: Date.now() + i,
          x: clientX,
          y: clientY,
          angle: Math.random() * Math.PI * 2,
          velocity: Math.random() * 40 + 20,
          size: Math.random() * 4 + 2,
          life: Math.random() * 0.5 + 0.5, // 0.5s to 1s
        }));

        setParticles(prev => [...prev, ...newParticles]);

        // Cleanup
        setTimeout(() => {
          setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
        }, 1000);
      }
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ 
              x: p.x, 
              y: p.y, 
              opacity: 0.8, 
              scale: 1 
            }}
            animate={{ 
              x: p.x + Math.cos(p.angle) * p.velocity, 
              y: p.y + Math.sin(p.angle) * p.velocity - 20, // drift up slightly
              opacity: 0,
              scale: 0 
            }}
            transition={{ 
              duration: p.life, 
              ease: "easeOut" 
            }}
            className="absolute rounded-full bg-blue-300 shadow-[0_0_4px_rgba(147,197,253,0.8)]"
            style={{ 
              width: p.size, 
              height: p.size,
              marginLeft: -p.size / 2,
              marginTop: -p.size / 2,
             }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ChalkDust;
