import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

const PoolStickScrollbar = () => {
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollHeight, setScrollHeight] = useState(0);
  const [clientHeight, setClientHeight] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showTopBall, setShowTopBall] = useState(true);
  const [showBottomBall, setShowBottomBall] = useState(true);

  const scrollTrackRef = useRef(null);
  const dragStateRef = useRef({ startY: 0, startScrollTop: 0 });

  // Sync scroll state from window
  const handleScroll = useCallback(() => {
    const sTop = window.scrollY || document.documentElement.scrollTop;
    const sHeight = document.documentElement.scrollHeight;
    const cHeight = window.innerHeight;
    
    setScrollTop(Math.max(0, sTop));
    setScrollHeight(Math.max(cHeight, sHeight));
    setClientHeight(cHeight);

    // Logic for "Ball in Pocket" animation
    setShowTopBall(sTop > 10);
    // Add small buffer to bottom detection to avoid floating point issues
    setShowBottomBall(sTop < (sHeight - cHeight - 10));
  }, []);

  // Initialize and observe size changes
  useEffect(() => {
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    
    // Also observe document height changes (useful for lazy loaded content / animations expanding the page)
    const observer = new ResizeObserver(() => {
      handleScroll();
    });
    observer.observe(document.body);

    // Force an update shortly after mount as fonts/images load
    setTimeout(handleScroll, 100);
    setTimeout(handleScroll, 500);
    setTimeout(handleScroll, 1000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      observer.disconnect();
    };
  }, [handleScroll]);

  // Thumb dragging logic
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    dragStateRef.current = {
      startY: e.clientY,
      startScrollTop: window.scrollY || document.documentElement.scrollTop
    };
  };

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging || !scrollTrackRef.current) return;

      const trackH = Math.max(0, clientHeight - 120);
      const thumbH = Math.min(300, trackH * 0.8); // Long pool stick height
      const scrollableTrack = trackH - thumbH;
      const scrollableContent = scrollHeight - clientHeight;

      if (scrollableTrack <= 0) return;

      const deltaY = e.clientY - dragStateRef.current.startY;
      const scrollRatio = scrollableContent / scrollableTrack;
      
      const newScrollTop = dragStateRef.current.startScrollTop + (deltaY * scrollRatio);
      window.scrollTo({
        top: Math.max(0, Math.min(newScrollTop, scrollableContent)),
        behavior: 'instant'
      });
    },
    [isDragging, clientHeight, scrollHeight]
  );

  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = 'none'; // Prevent text selection while dragging
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Jump to top/bottom
  const scrollTo = (pos) => {
    if (pos === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  };

  // Calculations for thumb position
  const scrollPercentage = scrollHeight > clientHeight ? scrollTop / (scrollHeight - clientHeight) : 0;
  const trackHeight = Math.max(0, clientHeight - 120); // Accounting for pocket space
  const thumbHeight = Math.min(300, trackHeight * 0.8); // Fixed long length for the stick
  // Clamp thumb offset so it doesn't overshoot
  const thumbOffset = Math.max(0, Math.min(scrollPercentage * (trackHeight - thumbHeight) || 0, trackHeight - thumbHeight));

  const handleTrackClick = (e) => {
    if (e.target !== scrollTrackRef.current) return;
    
    const rect = scrollTrackRef.current.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const scrollableTrack = trackHeight - thumbHeight;
    const scrollableContent = scrollHeight - clientHeight;
    
    if (scrollableTrack <= 0) return;

    // Target the center of the long stick to where the user clicked
    const targetThumbTop = clickY - (thumbHeight / 2);
    const clampedThumbTop = Math.max(0, Math.min(targetThumbTop, scrollableTrack));
    const scrollRatio = scrollableContent / scrollableTrack;
    
    window.scrollTo({
      top: clampedThumbTop * scrollRatio,
      behavior: 'smooth'
    });
  };

  const isScrollable = scrollHeight > clientHeight;

  if (!isScrollable) return null;

  return (
    <div className="fixed right-2 top-0 bottom-0 w-10 flex flex-col items-center py-4 select-none z-[200] pointer-events-auto">
      
      {/* Top Pocket */}
      <div 
        onClick={() => scrollTo('top')}
        className="relative w-10 h-10 mb-2 rounded-full bg-neutral-950 shadow-inner flex items-center justify-center cursor-pointer group z-10"
      >
        <div className="absolute inset-0 rounded-full border border-neutral-800 opacity-50"></div>
        {/* Top Ball (9-ball) */}
        <div 
          className={`transition-all duration-300 transform 
            ${showTopBall ? 'scale-100 opacity-100 translate-y-0' : 'scale-50 opacity-0 translate-y-2'}`}
        >
          <div className="w-6 h-6 rounded-full bg-yellow-400 border-2 border-white flex items-center justify-center shadow-md relative overflow-hidden">
             <div className="absolute top-0 left-0 right-0 h-2 bg-white opacity-40"></div>
             <span className="text-[8px] font-bold text-black z-10">9</span>
          </div>
        </div>
        {!showTopBall && <ChevronUp className="w-4 h-4 text-white animate-bounce" />}
      </div>

      {/* The Track (Sleek Dark Track matching aesthetic) */}
      <div 
        ref={scrollTrackRef}
        className="relative flex-1 w-3 bg-neutral-900 rounded-full border-x border-neutral-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] overflow-hidden cursor-pointer"
        onClick={handleTrackClick}
      >
        {/* The Long Cue Stick Thumb */}
        <div
          onMouseDown={handleMouseDown}
          className="absolute left-0 right-0 cursor-grab active:cursor-grabbing transition-shadow rounded-sm"
          style={{
            top: `${thumbOffset}px`,
            height: `${thumbHeight}px`,
            background: 'linear-gradient(to right, #451a03, #92400e, #451a03)', // Wood grain gradient
            boxShadow: isDragging ? '0 0 10px rgba(146, 64, 14, 0.8)' : '1px 1px 3px rgba(0,0,0,0.8)',
          }}
        >
          {/* Cue Handle/Grip Wrap (Top portion) */}
          <div 
            className="absolute top-0 w-full h-1/4 bg-neutral-950 rounded-t-sm opacity-95"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.08) 2px, rgba(255,255,255,0.08) 4px)'
            }}
          ></div>
          
          {/* Cue Ferrule (White tip base) */}
          <div className="absolute bottom-1 w-full h-4 bg-slate-200 border-t border-b border-slate-400"></div>
          
          {/* Cue Tip (Blue chalk -> Red chalk to match brand aesthetic) */}
          <div className="absolute bottom-0 w-[80%] left-[10%] h-1 bg-red-600 rounded-b-sm shadow-sm"></div>
        </div>
      </div>

      {/* Bottom Pocket */}
      <div 
        onClick={() => scrollTo('bottom')}
        className="relative w-10 h-10 mt-2 rounded-full bg-neutral-950 shadow-inner flex items-center justify-center cursor-pointer group z-10"
      >
        <div className="absolute inset-0 rounded-full border border-neutral-800 opacity-50"></div>
        {/* Bottom Ball (8-ball) */}
        <div 
          className={`transition-all duration-300 transform 
            ${showBottomBall ? 'scale-100 opacity-100 translate-y-0' : 'scale-50 opacity-0 -translate-y-2'}`}
        >
          <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center shadow-[inset_-2px_-2px_4px_rgba(255,255,255,0.2),inset_2px_2px_4px_rgba(0,0,0,0.8)] relative">
             <div className="w-3 h-3 rounded-full bg-white flex items-center justify-center shadow-inner">
               <span className="text-[7px] font-bold text-black">8</span>
             </div>
          </div>
        </div>
        {!showBottomBall && <ChevronDown className="w-4 h-4 text-white animate-bounce" />}
      </div>

    </div>
  );
};

export default PoolStickScrollbar;
