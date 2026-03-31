import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

const EightBallMesh = () => {
  const meshRef = useRef();

  // Generate 8-ball texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Fill shiny black background
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, 1024, 1024);

    // Draw prominent white circle
    ctx.beginPath();
    ctx.arc(512, 512, 240, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Draw prominent '8'
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 340px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('8', 512, 542); // offset slightly to visually center

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    return tex;
  }, []);

  // Animate rotation based on scroll and time
  useFrame((state) => {
    if (!meshRef.current) return;
    const scrollY = window.scrollY;
    
    // Slow continuous rotation + scroll-based rotation
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.2 + scrollY * 0.002;
    meshRef.current.rotation.x = scrollY * 0.001;
    meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
  });

  return (
    <Float
      speed={2} // Animation speed
      rotationIntensity={0.5} // XYZ rotation intensity
      floatIntensity={1} // Up/down float intensity
    >
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshPhysicalMaterial
          map={texture}
          color="#ffffff" 
          roughness={0.15}
          metalness={0.1}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          reflectivity={1}
        />
      </mesh>
    </Float>
  );
};

// We wrap it in a div that ignores pointer events if we just want it as a background element
const FloatingEightBall = () => {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed right-[-5%] top-[10%] w-[120px] h-[120px] sm:right-[2%] sm:w-[150px] sm:h-[150px] md:w-[200px] md:h-[200px] pointer-events-none z-10 drop-shadow-2xl transition-all duration-700">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <EightBallMesh />
        
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
};

export default FloatingEightBall;
