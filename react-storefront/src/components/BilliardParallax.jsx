import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BilliardParallax = () => {
  const container = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      // Parallax objects
      gsap.utils.toArray('.parallax-layer').forEach(layer => {
        const depth = layer.dataset.depth;
        gsap.to(layer, {
          yPercent: depth * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true
          }
        });
      });
    });
  }, { scope: container });

  return (
    <div ref={container} className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Pool Cue 1 */}
      <div 
        className="parallax-layer absolute top-[20%] left-[-10%] w-[120vw] h-[20px] bg-gradient-to-r from-red-900 via-[#8B4513] to-red-900 opacity-10 rotate-45 mix-blend-screen blur-md"
        data-depth="-0.2"
      />
      {/* Pool Cue 2 */}
      <div 
        className="parallax-layer absolute top-[60%] right-[-10%] w-[120vw] h-[30px] bg-gradient-to-r from-neutral-800 via-neutral-600 to-neutral-800 opacity-10 -rotate-12 mix-blend-screen blur-lg"
        data-depth="0.3"
      />
      {/* Triangle Rack Outline */}
      <div 
        className="parallax-layer absolute top-[80%] left-[20%] w-[400px] h-[400px] border-[20px] border-neutral-700 opacity-[0.03] rotate-[30deg]"
        style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}
        data-depth="-0.5"
      />
    </div>
  );
};

export default BilliardParallax;
