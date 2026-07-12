import React, { useEffect, useRef } from 'react';

export const LandingBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates
    const mouse = {
      x: null,
      y: null,
      active: false
    };

    // Shifting space nebulae background orbs
    class AuroraOrb {
      constructor(x, y, radiusPct, hue, opacity, speed) {
        this.x = x;
        this.y = y;
        this.radiusPct = radiusPct;
        this.hue = hue;
        this.opacity = opacity;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = speed;
      }

      update() {
        this.angle += this.speed;
      }

      draw(ctx, width, height, isDark = false) {
        const screenX = this.x * width + Math.sin(this.angle) * (width * 0.04);
        const screenY = this.y * height + Math.cos(this.angle) * (height * 0.04);
        const radius = Math.min(width, height) * this.radiusPct;

        let activeHue = this.hue;
        let activeOpacity = this.opacity;

        if (isDark) {
          if (this.hue === 235) { activeHue = 145; activeOpacity = 0.06; }      // Emerald
          else if (this.hue === 275) { activeHue = 160; activeOpacity = 0.05; } // Mint
          else if (this.hue === 192) { activeHue = 135; activeOpacity = 0.04; } // Forest Green
          else if (this.hue === 335) { activeHue = 150; activeOpacity = 0.04; } // Soft Sage
        }

        const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius);
        grad.addColorStop(0, `hsla(${activeHue}, 85%, 65%, ${activeOpacity})`);
        grad.addColorStop(0.5, `hsla(${activeHue}, 80%, 65%, ${activeOpacity * 0.35})`);
        grad.addColorStop(1, `hsla(${activeHue}, 80%, 65%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const nebulae = [
      new AuroraOrb(0.12, 0.20, 0.45, 235, 0.12, 0.0003), // Indigo
      new AuroraOrb(0.88, 0.28, 0.50, 275, 0.09, 0.0002), // Purple
      new AuroraOrb(0.28, 0.78, 0.40, 192, 0.08, 0.0004), // Cyan
      new AuroraOrb(0.72, 0.82, 0.42, 335, 0.07, 0.0002)  // Pink
    ];

    // Gravity Swarm Particle class
    class GravityParticle {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        
        // Initial drift velocities
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        
        this.radius = Math.random() * 2 + 1;
        this.baseHue = Math.random() > 0.5 ? 190 : 275; // Cyan or Purple/Indigo
        this.hue = this.baseHue;
        
        this.baseOpacity = Math.random() * 0.25 + 0.2;
        this.opacity = this.baseOpacity;
        
        // Dynamic spring anchor point (when mouse is inactive)
        this.anchorX = this.x;
        this.anchorY = this.y;
        this.anchorAngle = Math.random() * Math.PI * 2;
        this.anchorSpeed = Math.random() * 0.005 + 0.002;
        this.anchorRadius = Math.random() * 30 + 10;
      }

      update(time) {
        if (mouse.active && mouse.x !== null && mouse.y !== null) {
          // 1. Calculate direction vector to mouse
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distSq = dx * dx + dy * dy + 400; // Softening factor to prevent infinite speeds
          const dist = Math.sqrt(distSq);

          // 2. Gravitational attraction pull
          // Force is inversely proportional to distance (F = G * M / dist)
          const gravityIntensity = 380;
          const force = gravityIntensity / distSq;
          const pullX = (dx / dist) * force;
          const pullY = (dy / dist) * force;

          this.vx += pullX;
          this.vy += pullY;

          // 3. Tangential Swirl force (Vortex effect to create beautiful orbits)
          const swirlFactor = 0.12; 
          const swirlX = (-dy / dist) * force * swirlFactor;
          const swirlY = (dx / dist) * force * swirlFactor;

          this.vx += swirlX;
          this.vy += swirlY;

          // 4. Close-distance Repulsion (creates a hollow orbital shield around cursor)
          const repulsionRadius = 45;
          if (dist < repulsionRadius) {
            const push = (repulsionRadius - dist) / repulsionRadius * 0.85;
            this.vx -= (dx / dist) * push;
            this.vy -= (dy / dist) * push;
          }

          // Shifting colors and brightness when close to gravity field (glowing activation)
          if (dist < 200) {
            const glowRatio = (200 - dist) / 200;
            this.hue = this.baseHue === 190 ? 190 + glowRatio * 30 : 275 + glowRatio * 30; // Shift hue toward pink/indigo
            this.opacity = this.baseOpacity + glowRatio * 0.65;
          } else {
            this.hue = this.baseHue;
            this.opacity = this.baseOpacity;
          }

        } else {
          // If mouse is inactive: return to circular orbit anchor drift (gentle stardust floating)
          this.anchorAngle += this.anchorSpeed;
          const targetX = this.anchorX + Math.sin(this.anchorAngle) * this.anchorRadius;
          const targetY = this.anchorY + Math.cos(this.anchorAngle) * this.anchorRadius;
          
          // Gentle spring pull to anchor
          this.vx += (targetX - this.x) * 0.005;
          this.vy += (targetY - this.y) * 0.005;

          // Slow decay color back to base values
          this.hue = this.baseHue;
          this.opacity = this.baseOpacity;
        }

        // Apply friction drag to stabilize speeds
        this.vx *= 0.965;
        this.vy *= 0.965;

        this.x += this.vx;
        this.y += this.vy;

        // Wrap boundaries
        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;
      }

      draw(ctx, isDark = false) {
        let activeHue = this.hue;
        if (isDark) {
          activeHue = this.baseHue === 190 ? 145 : 165;
        }
        ctx.fillStyle = `hsla(${activeHue}, 90%, ${isDark ? '55%' : '65%'}, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const particlesCount = 110;
    const particles = Array.from({ length: particlesCount }, () => new GravityParticle());

    // Listeners
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particles.forEach(p => p.reset(true));
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const animate = (time) => {
      const isDark = document.documentElement.classList.contains('dark');

      // Clean, premium slate/indigo or obsidian/green background
      ctx.fillStyle = isDark ? '#070a08' : '#f8fafc';
      ctx.fillRect(0, 0, width, height);

      // 1. Draw shifting aurora orbs
      nebulae.forEach(nebula => {
        nebula.update();
        nebula.draw(ctx, width, height, isDark);
      });

      // 2. Update particle positions
      particles.forEach(p => p.update(time));

      // 3. Draw connection lines (constellation network) between close particles
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particlesCount; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particlesCount; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 55) {
            // Lines are brighter if particles are close
            const lineOpacity = (55 - dist) / 55 * 0.12 * Math.min(p1.opacity, p2.opacity);
            ctx.strokeStyle = isDark 
              ? `rgba(16, 185, 129, ${lineOpacity * 1.8})` 
              : `rgba(99, 102, 241, ${lineOpacity})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw particles on top of lines
      particles.forEach(p => p.draw(ctx, isDark));

      // 5. Draw mouse glow overlay
      if (mouse.active && mouse.x !== null && mouse.y !== null) {
        const cursorGlow = ctx.createRadialGradient(
          mouse.x, mouse.y, 0,
          mouse.x, mouse.y, 160
        );
        if (isDark) {
          cursorGlow.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
          cursorGlow.addColorStop(0.35, 'rgba(52, 211, 153, 0.05)');
          cursorGlow.addColorStop(0.7, 'rgba(52, 211, 153, 0.01)');
          cursorGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
        } else {
          cursorGlow.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
          cursorGlow.addColorStop(0.35, 'rgba(129, 140, 248, 0.08)');
          cursorGlow.addColorStop(0.7, 'rgba(129, 140, 248, 0.02)');
          cursorGlow.addColorStop(1, 'rgba(129, 140, 248, 0)');
        }

        ctx.fillStyle = cursorGlow;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 160, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none"
    />
  );
};
