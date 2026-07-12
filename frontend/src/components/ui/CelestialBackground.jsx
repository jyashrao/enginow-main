import React, { useEffect, useRef } from 'react';

// 3D rotation math helper
const rotate3D = (x, y, z, rx, ry, rz) => {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);

  // Rotate around Y-axis
  let x1 = x * cosY - z * sinY;
  let z1 = x * sinY + z * cosY;

  // Rotate around X-axis
  let y2 = y * cosX - z1 * sinX;
  let z2 = y * sinX + z1 * cosX;

  // Rotate around Z-axis
  let rx_final = x1 * cosZ - y2 * sinZ;
  let ry_final = x1 * sinZ + y2 * cosZ;
  let rz_final = z2;

  return { x: rx_final, y: ry_final, z: rz_final };
};

// 2D linear interpolation helper
const lerp2D = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t
});

export const CelestialBackground = ({ showCubes = false }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracking with lerp (easing) for smooth cinematic reaction
    const mouse = {
      x: null,
      y: null,
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0,
      active: false
    };

    // Cluster Positioning variables (responsive)
    let px, py, L, S, baseScale;
    const updateReactorPosition = () => {
      if (width < 768) {
        px = width * 0.5;
        py = height * 0.65;
        baseScale = 0.72;
      } else {
        px = width * 0.73;
        py = height * 0.5;
        baseScale = 1.15;
      }
      L = 82 * baseScale;
      S = 32 * baseScale;
    };
    updateReactorPosition();

    class AuroraOrb {
      constructor(x, y, baseRadius, hue, saturation, lightness, opacity, angleSpeed, seed) {
        this.x = x; // normalized position (0 to 1)
        this.y = y; // normalized position (0 to 1)
        this.baseRadius = baseRadius; // percentage of min(width, height)
        this.hue = hue;
        this.saturation = saturation;
        this.lightness = lightness;
        this.opacity = opacity;
        this.angleSpeed = angleSpeed;
        this.seed = seed;
        this.angle = Math.random() * Math.PI * 2;
      }

      update() {
        this.angle += this.angleSpeed;
      }

      draw(ctx, width, height, parallaxX, parallaxY, isDark = false) {
        const baseScreenX = this.x * width;
        const baseScreenY = this.y * height;
        
        // Slow organic floating movement
        const floatX = Math.sin(this.angle + this.seed) * (width * 0.08);
        const floatY = Math.cos(this.angle * 0.7 + this.seed) * (height * 0.08);
        
        const finalX = baseScreenX + floatX + parallaxX;
        const finalY = baseScreenY + floatY + parallaxY;
        
        // Dynamic breathing scale
        const sizeMultiplier = Math.sin(this.angle * 0.5) * 0.08 + 0.92;
        const radius = Math.min(width, height) * this.baseRadius * sizeMultiplier;
        
        let activeHue = this.hue;
        let activeOpacity = this.opacity;
        if (isDark) {
          // Map to emerald/mint/teal
          if (this.hue >= 220 && this.hue <= 250) { activeHue = 145; activeOpacity = 0.05; }
          else if (this.hue >= 260 && this.hue <= 290) { activeHue = 160; activeOpacity = 0.04; }
          else if (this.hue >= 180 && this.hue <= 210) { activeHue = 135; activeOpacity = 0.04; }
          else { activeHue = 150; activeOpacity = 0.04; }
        }

        const grad = ctx.createRadialGradient(finalX, finalY, 0, finalX, finalY, radius);
        grad.addColorStop(0, `hsla(${activeHue}, ${this.saturation}%, ${this.lightness}%, ${activeOpacity})`);
        grad.addColorStop(0.5, `hsla(${activeHue}, ${this.saturation}%, ${this.lightness}%, ${activeOpacity * 0.45})`);
        grad.addColorStop(1, `hsla(${activeHue}, ${this.saturation}%, ${this.lightness}%, 0)`);
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(finalX, finalY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    class BokehBubble {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 50;
        this.radius = Math.random() * 20 + 15; // 15px to 35px for soft bokeh feel
        this.vy = -(Math.random() * 0.12 + 0.04); // extremely slow floating
        this.vx = (Math.random() - 0.5) * 0.06;
        this.baseOpacity = Math.random() * 0.04 + 0.02; // extremely subtle
        this.opacity = 0;
        this.pulseSpeed = Math.random() * 0.003 + 0.001;
        this.seed = Math.random() * 100;
        
        const colors = [
          'rgba(99, 102, 241, ', // Indigo
          'rgba(168, 85, 247, ', // Purple
          'rgba(6, 182, 212, ',  // Cyan
          'rgba(236, 72, 153, '  // Pink
        ];
        this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
      }

      update(time) {
        this.y += this.vy;
        this.x += this.vx + Math.sin(time * this.pulseSpeed + this.seed) * 0.04;
        
        // Breath pulsation
        const pulse = Math.sin(time * this.pulseSpeed + this.seed) * 0.3 + 0.7;
        this.opacity = this.baseOpacity * pulse;

        // Reset if floats off the top screen
        if (this.y < -50) {
          this.reset(false);
        }
        // Keep within boundaries
        if (this.x < -50 || this.x > width + 50) {
          this.vx *= -1;
        }
      }

      draw(ctx, parallaxX, parallaxY, isDark = false) {
        const drawX = this.x + parallaxX;
        const drawY = this.y + parallaxY;
        
        let activeColorPrefix = this.colorPrefix;
        if (isDark) {
          if (this.colorPrefix.includes('99, 102, 241')) activeColorPrefix = 'rgba(16, 185, 129, ';
          else if (this.colorPrefix.includes('168, 85, 247')) activeColorPrefix = 'rgba(52, 211, 153, ';
          else if (this.colorPrefix.includes('6, 182, 212')) activeColorPrefix = 'rgba(4, 120, 87, ';
          else activeColorPrefix = 'rgba(110, 231, 183, ';
        }
        
        const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, this.radius);
        grad.addColorStop(0, activeColorPrefix + this.opacity + ')');
        grad.addColorStop(0.6, activeColorPrefix + (this.opacity * 0.3) + ')');
        grad.addColorStop(1, activeColorPrefix + '0)');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    class Stardust {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 20;
        this.radius = Math.random() * 1.1 + 0.4; // 0.4px to 1.5px fine dust
        this.vy = -(Math.random() * 0.15 + 0.06); // slow drift up
        this.vx = (Math.random() - 0.5) * 0.1;
        this.baseOpacity = Math.random() * 0.4 + 0.2; // 0.2 to 0.6
        this.opacity = 0;
        this.seed = Math.random() * 1000;
        this.speed = Math.random() * 0.004 + 0.001;
        
        // Rare golden sparks (15%) or soft ice blue / white (85%)
        const isGold = Math.random() > 0.85;
        this.color = isGold ? 'rgba(245, 158, 11, ' : 'rgba(224, 231, 255, ';
      }

      update(time, mouse) {
        let forceX = 0;
        let forceY = 0;

        // Interactive gravity swirl around mouse cursor
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.hypot(dx, dy);
          
          if (dist < 220) {
            const force = (220 - dist) / 220; // 0 to 1 scaling based on proximity
            
            // Soft gravitational pull towards cursor
            forceX += (dx / dist) * force * 0.05;
            forceY += (dy / dist) * force * 0.05;
            
            // Orbiting swirl force (tangential vector)
            forceX += (-dy / dist) * force * 0.07;
            forceY += (dx / dist) * force * 0.07;
          }
        }

        // Apply friction and force integration
        this.vx = this.vx * 0.96 + forceX;
        this.vy = this.vy * 0.96 + forceY;

        // Apply velocities and organic wave movement
        this.y += this.vy;
        this.x += this.vx + Math.sin(time * this.speed + this.seed) * 0.05;

        // Glimmering pulse
        const glimmer = Math.sin(time * this.speed + this.seed) * 0.35 + 0.65;
        this.opacity = this.baseOpacity * glimmer;

        // Wrap around boundaries
        if (this.y < -20) {
          this.reset(false);
        }
        if (this.x < -20 || this.x > width + 20) {
          this.reset(false);
        }
      }

      draw(ctx, parallaxX, parallaxY) {
        const drawX = this.x + parallaxX;
        const drawY = this.y + parallaxY;
        
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color + this.opacity + ')';
        
        // Soft glowing highlights for larger stardust
        if (this.radius > 1.1) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = this.color + '0.4)';
        }
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
    }

    // 3D Vector normal math helper
    const computeNormal = (p0, p1, p2) => {
      const ax = p1.x - p0.x;
      const ay = p1.y - p0.y;
      const az = p1.z - p0.z;
      
      const bx = p2.x - p1.x;
      const by = p2.y - p1.y;
      const bz = p2.z - p1.z;
      
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      
      const len = Math.hypot(nx, ny, nz);
      if (len === 0) return { x: 0, y: 0, z: 0 };
      return { x: nx / len, y: ny / len, z: nz / len };
    };

    // Global rotation angles for the rigid 3D cluster
    let angleX = Math.random() * Math.PI * 2;
    let angleY = Math.random() * Math.PI * 2;
    let angleZ = Math.random() * Math.PI * 2;

    // Cubes configurations in the cluster (6 outer cubes along axes + 1 central hub core)
    const cubeConfigs = [
      { x: 0, y: 0, z: 1, isCenter: false },   // 0: Front face (+Z)
      { x: 0, y: 0, z: -1, isCenter: false },  // 1: Back face (-Z)
      { x: 0, y: -1, z: 0, isCenter: false },  // 2: Top face (-Y, pointing up)
      { x: 0, y: 1, z: 0, isCenter: false },   // 3: Bottom face (+Y, pointing down)
      { x: -1, y: 0, z: 0, isCenter: false },  // 4: Left face (-X)
      { x: 1, y: 0, z: 0, isCenter: false },   // 5: Right face (+X)
      { x: 0, y: 0, z: 0, isCenter: true }     // 6: Center Hub Core
    ];

    const faceIndices = [
      { indices: [3, 2, 1, 0], faceIndex: 0 }, // Front Face (local Z = -1)
      { indices: [2, 6, 5, 1], faceIndex: 1 }, // Right Face (local X = 1)
      { indices: [6, 7, 4, 5], faceIndex: 2 }, // Back Face (local Z = 1)
      { indices: [7, 3, 0, 4], faceIndex: 3 }, // Left Face (local X = -1)
      { indices: [0, 1, 5, 4], faceIndex: 4 }, // Top Face (local Y = -1)
      { indices: [7, 6, 2, 3], faceIndex: 5 }  // Bottom Face (local Y = 1)
    ];

    // Helper to get scaled/positioned cube offsets
    const getCubeOffsets = () => {
      return cubeConfigs.map(c => ({
        x: c.x * L,
        y: c.y * L,
        z: c.z * L,
        isCenter: c.isCenter
      }));
    };

    // Helper to get rotated vertices for a single cube in the cluster
    const getVerticesForCube = (offset, rx, ry, rz) => {
      const size = offset.isCenter ? S * 0.75 : S;
      
      const cubeVertices = [
        { x: -1, y: -1, z: -1 }, // 0
        { x:  1, y: -1, z: -1 }, // 1
        { x:  1, y:  1, z: -1 }, // 2
        { x: -1, y:  1, z: -1 }, // 3
        { x: -1, y: -1, z:  1 }, // 4
        { x:  1, y: -1, z:  1 }, // 5
        { x:  1, y:  1, z:  1 }, // 6
        { x: -1, y:  1, z:  1 }  // 7
      ];

      return cubeVertices.map(v => {
        const lx = v.x * size;
        const ly = v.y * size;
        const lz = v.z * size;

        const cx = lx + offset.x;
        const cy = ly + offset.y;
        const cz = lz + offset.z;

        return rotate3D(cx, cy, cz, rx, ry, rz);
      });
    };

    // Initialize environment elements
    const orbs = [
      new AuroraOrb(0.12, 0.18, 0.45, 239, 84, 67, 0.14, 0.0003, 12),    // Indigo top-left
      new AuroraOrb(0.88, 0.28, 0.55, 271, 91, 65, 0.11, 0.0002, 54),    // Violet top-right
      new AuroraOrb(0.28, 0.78, 0.50, 340, 82, 59, 0.09, 0.00025, 128),  // Pink bottom-left
      new AuroraOrb(0.78, 0.82, 0.40, 188, 86, 53, 0.09, 0.00035, 240)   // Cyan bottom-right
    ];

    const bokehCount = 10;
    const bokehBubbles = Array.from({ length: bokehCount }, () => new BokehBubble());

    const stardustCount = 45; 
    const stardustArray = Array.from({ length: stardustCount }, () => new Stardust());

    // Mouse Listeners
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.targetX = e.clientX - width / 2;
      mouse.targetY = e.clientY - height / 2;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
      mouse.targetX = 0;
      mouse.targetY = 0;
      mouse.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      updateReactorPosition();
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const animate = (time) => {
      const isDark = document.documentElement.classList.contains('dark');

      // Clear with clean base theme background color
      ctx.fillStyle = isDark ? '#070a08' : '#f6f8fd';
      ctx.fillRect(0, 0, width, height);

      // Smoothly update mouse parallax offset
      if (mouse.active) {
        mouse.currentX += (mouse.targetX - mouse.currentX) * 0.05;
        mouse.currentY += (mouse.targetY - mouse.currentY) * 0.05;
      } else {
        mouse.currentX += (0 - mouse.currentX) * 0.05;
        mouse.currentY += (0 - mouse.currentY) * 0.05;
      }

      // Parallax shifts for environment layers
      const bgPxX = mouse.currentX * -0.03;
      const bgPxY = mouse.currentY * -0.03;
      
      const midPxX = mouse.currentX * -0.08;
      const midPxY = mouse.currentY * -0.08;
      
      const fgPxX = mouse.currentX * -0.15;
      const fgPxY = mouse.currentY * -0.15;

      // 1. Draw Background Aurora Orbs
      orbs.forEach((orb) => {
        orb.update();
        orb.draw(ctx, width, height, bgPxX, bgPxY, isDark);
      });

      // 2. Draw Midground Bokeh Bubbles
      bokehBubbles.forEach((bubble) => {
        bubble.update(time);
        bubble.draw(ctx, midPxX, midPxY, isDark);
      });

      // 3. Update and Draw 3D Metallic Cubes (Painter's depth sorting algorithm)
      if (showCubes) {
        const depthElements = [];
        const offsets = getCubeOffsets();
        
        // Update global rotation angles
        angleX += 0.0016;
        angleY += 0.0024;
        angleZ += 0.0010;

        // Add mouse cursor reaction
        const rx = angleX + mouse.currentY * 0.0012;
        const ry = angleY + mouse.currentX * 0.0012;
        const rz = angleZ;

        // Gentle organic float bobbing for the entire cluster
        const floatPeriod = time * 0.001;
        const centerY = py + Math.sin(floatPeriod * 0.7) * 12 * baseScale;
        const centerX = px + Math.cos(floatPeriod * 0.4) * 6 * baseScale;

        const projectPoint = (v, mouseX, mouseY) => {
          const d = 500;
          const scale = d / (d + v.z);
          const pxOffset = mouseX * -0.045 * (1.0 - v.z / 600);
          const pyOffset = mouseY * -0.045 * (1.0 - v.z / 600);
          return {
            x: centerX + v.x * scale + pxOffset,
            y: centerY + v.y * scale + pyOffset,
            z: v.z
          };
        };

        // Generate elements for each cube in the cluster
        offsets.forEach((cubeOffset, idx) => {
          const rotatedVerts = getVerticesForCube(cubeOffset, rx, ry, rz);

          // A. Add connection rod if it is an outer cube
          if (!cubeOffset.isCenter) {
            const rodStart = rotate3D(0, 0, 0, rx, ry, rz);
            const rodEnd = rotate3D(cubeOffset.x, cubeOffset.y, cubeOffset.z, rx, ry, rz);
            const spStart = projectPoint(rodStart, mouse.currentX, mouse.currentY);
            const spEnd = projectPoint(rodEnd, mouse.currentX, mouse.currentY);
            const avgZ = (spStart.z + spEnd.z) / 2;
            depthElements.push({
              type: 'rod',
              pStart: spStart,
              pEnd: spEnd,
              depth: avgZ,
              cubeIndex: idx
            });
          }

          // B. Add visible faces
          faceIndices.forEach(({ indices, faceIndex }) => {
            const p0 = rotatedVerts[indices[0]];
            const p1 = rotatedVerts[indices[1]];
            const p2 = rotatedVerts[indices[2]];
            const p3 = rotatedVerts[indices[3]];

            const normal = computeNormal(p0, p1, p2);

            const sp0 = projectPoint(p0, mouse.currentX, mouse.currentY);
            const sp1 = projectPoint(p1, mouse.currentX, mouse.currentY);
            const sp2 = projectPoint(p2, mouse.currentX, mouse.currentY);
            const sp3 = projectPoint(p3, mouse.currentX, mouse.currentY);

            // 2D Winding Order culling
            const isVisible = (sp1.x - sp0.x) * (sp2.y - sp1.y) - (sp1.y - sp0.y) * (sp2.x - sp1.x) > 0;

            if (isVisible) {
              const avgZ = (sp0.z + sp1.z + sp2.z + sp3.z) / 4;
              depthElements.push({
                type: 'face',
                p0: sp0,
                p1: sp1,
                p2: sp2,
                p3: sp3,
                depth: avgZ,
                normal: normal,
                faceIndex: faceIndex,
                isCenter: cubeOffset.isCenter
              });
            }
          });
        });

        // Painter's algorithm: sort elements from back-to-front
        depthElements.sort((a, b) => b.depth - a.depth);

        // Render the sorted 3D elements
        depthElements.forEach(el => {
          if (el.type === 'rod') {
            // Render glowing neon connection rod
            const rodGrad = ctx.createLinearGradient(el.pStart.x, el.pStart.y, el.pEnd.x, el.pEnd.y);
            rodGrad.addColorStop(0, '#f43f5e'); // magenta core
            rodGrad.addColorStop(0.5, '#db2777'); // pink
            rodGrad.addColorStop(1, '#6366f1'); // outer indigo
            
            ctx.strokeStyle = rodGrad;
            ctx.lineWidth = 5.5 * baseScale;
            ctx.lineCap = 'round';
            
            ctx.shadowBlur = 12;
            ctx.shadowColor = 'rgba(217, 70, 239, 0.75)';
            
            ctx.beginPath();
            ctx.moveTo(el.pStart.x, el.pStart.y);
            ctx.lineTo(el.pEnd.x, el.pEnd.y);
            ctx.stroke();
            
            ctx.shadowBlur = 0;
          } else {
            // Render cube face
            const shading = (el.normal.x * -0.57 + el.normal.y * -0.57 + el.normal.z * -0.57 + 1) / 2;
            
            ctx.beginPath();
            ctx.moveTo(el.p0.x, el.p0.y);
            ctx.lineTo(el.p1.x, el.p1.y);
            ctx.lineTo(el.p2.x, el.p2.y);
            ctx.lineTo(el.p3.x, el.p3.y);
            ctx.closePath();
            
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            if (el.isCenter) {
              // Glowing core face
              const grad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p2.x, el.p2.y);
              grad.addColorStop(0, '#f43f5e');
              grad.addColorStop(0.5, '#ec4899');
              grad.addColorStop(1, '#db2777');
              ctx.fillStyle = grad;
              ctx.fill();

              ctx.strokeStyle = '#fecdd3';
              ctx.lineWidth = 2 * baseScale;
              ctx.stroke();
            } else {
              // Outer cube face styling
              if (el.faceIndex === 1 || el.faceIndex === 3) {
                // Carbon Fiber face (Left / Right)
                const grad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p2.x, el.p2.y);
                grad.addColorStop(0, '#1e293b');
                grad.addColorStop(0.5, '#0f172a');
                grad.addColorStop(1, '#020617');
                ctx.fillStyle = grad;
                ctx.fill();
                
                // Custom diagonal grid texture lines (Perspective warped)
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.04 + shading * 0.05})`;
                ctx.lineWidth = 1;
                const divisions = 7;
                for (let i = 1; i < divisions; i++) {
                  const t = i / divisions;
                  const s1 = lerp2D(el.p0, el.p1, t);
                  const e1 = lerp2D(el.p3, el.p2, t);
                  ctx.beginPath();
                  ctx.moveTo(s1.x, s1.y);
                  ctx.lineTo(e1.x, e1.y);
                  ctx.stroke();

                  const s2 = lerp2D(el.p1, el.p2, t);
                  const e2 = lerp2D(el.p0, el.p3, t);
                  ctx.beginPath();
                  ctx.moveTo(s2.x, s2.y);
                  ctx.lineTo(e2.x, e2.y);
                  ctx.stroke();
                }
                
                // Amber edge highlight border stroke (metallic bevel)
                ctx.strokeStyle = `rgba(217, 119, 6, ${0.45 + shading * 0.45})`;
                ctx.lineWidth = 3.5 * baseScale;
                ctx.stroke();
              } else if (el.faceIndex === 4) {
                // Gold face (Top)
                const grad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p2.x, el.p2.y);
                grad.addColorStop(0, '#78350f');
                grad.addColorStop(0.3, '#d97706');
                grad.addColorStop(0.5, '#f59e0b');
                grad.addColorStop(0.7, '#fef08a');
                grad.addColorStop(1, '#b45309');
                ctx.fillStyle = grad;
                ctx.fill();

                // Specular sheen gloss overlay
                const glossGrad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p1.x, el.p1.y);
                glossGrad.addColorStop(0, `rgba(255, 255, 255, ${0.4 * shading})`);
                glossGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = glossGrad;
                ctx.fill();

                ctx.strokeStyle = `rgba(251, 191, 36, ${0.65 + shading * 0.35})`;
                ctx.lineWidth = 3.5 * baseScale;
                ctx.stroke();
              } else if (el.faceIndex === 5) {
                // Neon Green face (Bottom)
                const grad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p2.x, el.p2.y);
                grad.addColorStop(0, '#064e3b');
                grad.addColorStop(0.4, '#10b981');
                grad.addColorStop(0.7, '#34d399');
                grad.addColorStop(1, '#022c22');
                ctx.fillStyle = grad;
                ctx.fill();

                ctx.strokeStyle = `rgba(110, 231, 183, ${0.65 + shading * 0.35})`;
                ctx.lineWidth = 3.5 * baseScale;
                ctx.stroke();
              } else {
                // Iridescent Neon Blue/Cyan/Magenta face (Face 0 & 2 - Front / Back)
                const grad = ctx.createLinearGradient(el.p0.x, el.p0.y, el.p2.x, el.p2.y);
                grad.addColorStop(0, '#1e1b4b');
                grad.addColorStop(0.3, '#3b82f6');
                grad.addColorStop(0.55, '#06b6d4');
                grad.addColorStop(0.8, '#ec4899');
                grad.addColorStop(1, '#d946ef');
                ctx.fillStyle = grad;
                ctx.fill();

                ctx.strokeStyle = `rgba(165, 243, 252, ${0.65 + shading * 0.35})`;
                ctx.lineWidth = 3.5 * baseScale;
                ctx.stroke();
              }
            }
          }
        });
      }

      // 4. Draw Foreground Star Dust
      stardustArray.forEach((dust) => {
        dust.update(time, mouse);
        dust.draw(ctx, fgPxX, fgPxY);
      });

      // 5. Draw Atmospheric Cursor Glow Overlay
      if (mouse.x !== null && mouse.y !== null) {
        const glowRadius = 220;
        const cursorGlow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, glowRadius);
        cursorGlow.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
        cursorGlow.addColorStop(0.5, 'rgba(224, 231, 255, 0.08)');
        cursorGlow.addColorStop(1, 'rgba(224, 231, 255, 0)');
        
        ctx.fillStyle = cursorGlow;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, glowRadius, 0, Math.PI * 2);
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
  }, [showCubes]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none"
    />
  );
};
