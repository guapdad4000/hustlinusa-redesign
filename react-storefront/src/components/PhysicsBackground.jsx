import React, { useEffect, useRef } from 'react';
import Matter from 'matter-js';

const PhysicsBackground = () => {
  const sceneRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Mouse = Matter.Mouse,
          MouseConstraint = Matter.MouseConstraint,
          Composite = Matter.Composite,
          Bodies = Matter.Bodies,
          Events = Matter.Events;

    // Create engine
    const engine = Engine.create({
      gravity: { x: 0, y: 0, scale: 0 }, // No gravity, top-down view
    });
    engineRef.current = engine;

    // Create renderer
    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width: window.innerWidth,
        height: window.innerHeight,
        background: 'transparent',
        wireframes: false,
      }
    });

    // Create bounds
    const wallOptions = { isStatic: true, render: { visible: false } };
    const createBounds = (w, h) => {
      return [
        Bodies.rectangle(w / 2, -25, w, 50, wallOptions), // Top
        Bodies.rectangle(w / 2, h + 25, w, 50, wallOptions), // Bottom
        Bodies.rectangle(-25, h / 2, 50, h, wallOptions), // Left
        Bodies.rectangle(w + 25, h / 2, 50, h, wallOptions), // Right
      ];
    };
    
    let bounds = createBounds(window.innerWidth, window.innerHeight);
    
    // Create pool balls
    const colors = ['#EAB308', '#2563EB', '#DC2626', '#16A34A', '#9333EA'];
    const balls = colors.map((color, i) => {
      return Bodies.circle(
        Math.random() * (window.innerWidth - 100) + 50, 
        Math.random() * (window.innerHeight - 100) + 50, 
        30, // radius
        {
          restitution: 0.9, // bouncy
          friction: 0.005,
          frictionAir: 0.001,
          render: {
            fillStyle: color,
            strokeStyle: '#ffffff',
            lineWidth: 2,
          }
        }
      );
    });

    Composite.add(engine.world, [...bounds, ...balls]);

    // Give them an initial gentle push
    balls.forEach(ball => {
      Matter.Body.applyForce(ball, ball.position, {
        x: (Math.random() - 0.5) * 0.05,
        y: (Math.random() - 0.5) * 0.05
      });
    });

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    // Handle mouse movement to bump balls
    const handleMouseMove = (e) => {
      const mousePosition = { x: e.clientX, y: e.clientY };
      
      balls.forEach(ball => {
        const dx = ball.position.x - mousePosition.x;
        const dy = ball.position.y - mousePosition.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          // Repel force
          const forceMagnitude = 0.002 * (100 - distance);
          Matter.Body.applyForce(ball, ball.position, {
            x: (dx / distance) * forceMagnitude,
            y: (dy / distance) * forceMagnitude
          });
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Handle window resize
    const handleResize = () => {
      render.canvas.width = window.innerWidth;
      render.canvas.height = window.innerHeight;
      
      // Update bounds
      Composite.remove(engine.world, bounds);
      bounds = createBounds(window.innerWidth, window.innerHeight);
      Composite.add(engine.world, bounds);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      Render.stop(render);
      Runner.stop(runner);
      Composite.clear(engine.world);
      Engine.clear(engine);
      render.canvas.remove();
      render.canvas = null;
      render.context = null;
      render.textures = {};
    };
  }, []);

  return (
    <div 
      ref={sceneRef} 
      className="fixed inset-0 z-0 pointer-events-none opacity-40 mix-blend-screen"
    />
  );
};

export default PhysicsBackground;
