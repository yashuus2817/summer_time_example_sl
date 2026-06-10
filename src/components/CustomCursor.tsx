import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [hidden, setHidden] = useState(true);

  // Store latest state in refs to avoid rebuilding the main mouse listener effect constantly
  const hoveredRef = useRef(hovered);
  const clickingRef = useRef(clicking);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    clickingRef.current = clicking;
  }, [clicking]);

  useEffect(() => {
    const dot = dotRef.current;
    const glow = glowRef.current;
    if (!dot || !glow) return;

    let mouseX = 0;
    let mouseY = 0;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let glowX = 0;
    let glowY = 0;
    let speedFactor = 0;
    let lastAngle = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setHidden(false);
      
      // Update dot coordinate immediately
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    };

    const onMouseDown = () => setClicking(true);
    const onMouseUp = () => setClicking(false);
    const onMouseLeave = () => setHidden(true);

    // Smooth lerp for outer glow ring + speed effects
    const animateCursor = () => {
      // 1. Position Lerping
      glowX += (mouseX - glowX) * 0.15;
      glowY += (mouseY - glowY) * 0.15;
      
      glow.style.left = `${glowX}px`;
      glow.style.top = `${glowY}px`;

      // Prevent initial velocity spike on load
      if (lastMouseX === 0 && lastMouseY === 0) {
        lastMouseX = mouseX;
        lastMouseY = mouseY;
      }

      // 2. Velocity calculation
      const dx = mouseX - lastMouseX;
      const dy = mouseY - lastMouseY;
      const velocity = Math.sqrt(dx * dx + dy * dy);
      
      lastMouseX = mouseX;
      lastMouseY = mouseY;

      // Smooth out speed factor
      speedFactor += (velocity - speedFactor) * 0.1;

      // 3. Stretch & Rotation calculations
      let angle = lastAngle;
      if (velocity > 1) {
        angle = Math.atan2(dy, dx) * (180 / Math.PI);
        lastAngle = angle;
      }

      const isHovered = hoveredRef.current;
      const isClicking = clickingRef.current;

      // Base scales (hover increases size)
      const baseDotScale = isHovered ? 1.5 : 1.0;
      const baseGlowScale = isHovered ? 1.5 : 1.0;

      // Dynamic scales based on velocity & clicks
      const stretchAmount = Math.min(speedFactor * 0.015, 0.45);
      
      const dotScale = isClicking 
        ? baseDotScale * 0.6 
        : Math.max(0.7, baseDotScale - stretchAmount * 0.3);
        
      const glowScaleX = isClicking 
        ? baseGlowScale * 1.8 
        : baseGlowScale + stretchAmount;
        
      const glowScaleY = isClicking 
        ? baseGlowScale * 1.8 
        : Math.max(0.6, baseGlowScale - stretchAmount * 0.8);

      // Apply transforms
      dot.style.transform = `translate(-50%, -50%) scale(${dotScale})`;
      glow.style.transform = `translate(-50%, -50%) rotate(${angle}deg) scale(${glowScaleX}, ${glowScaleY})`;

      // Dynamic click border flashes
      if (isClicking) {
        glow.style.borderColor = 'rgba(99, 102, 241, 0.8)';
        glow.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
      } else {
        glow.style.borderColor = '';
        glow.style.backgroundColor = '';
      }

      requestAnimationFrame(animateCursor);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    
    const animationFrameId = requestAnimationFrame(animateCursor);

    // Dynamic hover listeners for links, buttons, and cards
    const updateHoverState = () => {
      const interactiveElements = document.querySelectorAll(
        'a, button, input, select, textarea, [role="button"], .glass-card, .hover-target'
      );

      const handleMouseEnter = () => setHovered(true);
      const handleMouseLeave = () => setHovered(false);

      interactiveElements.forEach((el) => {
        el.addEventListener('mouseenter', handleMouseEnter);
        el.addEventListener('mouseleave', handleMouseLeave);
      });

      // Implement magnetic hover details
      const magneticElements = document.querySelectorAll('.magnetic-target');
      
      const handleMagneticMove = (e: Event) => {
        const mouseEvent = e as MouseEvent;
        const target = mouseEvent.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        
        // Calculate distance from center
        const x = mouseEvent.clientX - rect.left - rect.width / 2;
        const y = mouseEvent.clientY - rect.top - rect.height / 2;
        
        // Push element in direction of mouse (max 10px)
        target.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      };

      const handleMagneticLeave = (e: Event) => {
        const target = e.currentTarget as HTMLElement;
        target.style.transform = 'translate(0px, 0px)';
      };

      magneticElements.forEach((el) => {
        el.addEventListener('mousemove', handleMagneticMove);
        el.addEventListener('mouseleave', handleMagneticLeave);
      });

      return () => {
        interactiveElements.forEach((el) => {
          el.removeEventListener('mouseenter', handleMouseEnter);
          el.removeEventListener('mouseleave', handleMouseLeave);
        });
        magneticElements.forEach((el) => {
          el.removeEventListener('mousemove', handleMagneticMove);
          el.removeEventListener('mouseleave', handleMagneticLeave);
        });
      };
    };

    // Run listeners immediately
    const cleanups = updateHoverState();

    // Set up a MutationObserver to re-attach listeners when DOM updates
    const observer = new MutationObserver(() => {
      cleanups();
      updateHoverState();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      cleanups();
    };
  }, []); // Run once on mount

  return (
    <>
      <div
        ref={dotRef}
        className={`custom-cursor z-[9999] pointer-events-none hidden md:block ${
          hovered ? 'hovered' : ''
        } ${clicking ? 'clicking' : ''} ${hidden ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}`}
      />
      <div
        ref={glowRef}
        className={`custom-cursor-glow z-[9998] pointer-events-none hidden md:block ${
          hovered ? 'hovered' : ''
        } ${clicking ? 'clicking' : ''} ${hidden ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}`}
      />
    </>
  );
};
