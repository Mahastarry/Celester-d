/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

export default function FuturisticHeroIllustration() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 300),
          height: Math.max(height, 200),
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const particles: Particle[] = [];
    const particleCount = 45;
    const connectionDistance = 100;
    const mouse = { x: -1000, y: -1000, radius: 120 };

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      pulseSpeed: number;
      pulseDir: number;
      pulseVal: number;
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * dimensions.width,
        y: Math.random() * dimensions.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1.5,
        color: i % 3 === 0 ? 'rgba(139, 92, 246, 0.65)' : i % 3 === 1 ? 'rgba(99, 102, 241, 0.65)' : 'rgba(16, 185, 129, 0.65)',
        pulseSpeed: 0.01 + Math.random() * 0.02,
        pulseDir: Math.random() > 0.5 ? 1 : -1,
        pulseVal: Math.random(),
      });
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const draw = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.22;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw and update particles
      particles.forEach((p) => {
        p.pulseVal += p.pulseSpeed * p.pulseDir;
        if (p.pulseVal > 1 || p.pulseVal < 0.2) {
          p.pulseDir *= -1;
        }

        // Apply mouse interaction (subtle attraction)
        if (mouse.x !== -1000) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.vx += (dx / dist) * force * 0.02;
            p.vy += (dy / dist) * force * 0.02;
          }
        }

        // Update position
        p.x += p.vx;
        p.y += p.vy;

        // Friction dampening to prevent infinity speed
        p.vx *= 0.98;
        p.vy *= 0.98;

        // Boundary checks
        if (p.x < 0) {
          p.x = 0;
          p.vx *= -1;
        } else if (p.x > dimensions.width) {
          p.x = dimensions.width;
          p.vx *= -1;
        }

        if (p.y < 0) {
          p.y = 0;
          p.vy *= -1;
        } else if (p.y > dimensions.height) {
          p.y = dimensions.height;
          p.vy *= -1;
        }

        // Draw particle with glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + p.pulseVal * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [dimensions]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full min-h-[300px] md:min-h-[380px] rounded-2xl relative overflow-hidden glass-panel border border-slate-200/50 shadow-inner flex items-center justify-center select-none"
    >
      <canvas 
        ref={canvasRef} 
        width={dimensions.width} 
        height={dimensions.height}
        className="absolute inset-0 block cursor-crosshair"
      />
      
      {/* Absolute Overlays for high-tech holographic UI look */}
      <div className="absolute top-4 left-4 flex items-center gap-2 px-2.5 py-1 bg-slate-900/5 backdrop-blur-xs rounded-lg border border-slate-200/30 text-[9px] font-mono text-slate-500 font-bold tracking-wider uppercase">
        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
        <span>Quantum Sim Node #09</span>
      </div>

      <div className="absolute top-4 right-4 text-right">
        <span className="text-[9px] font-mono font-bold text-purple-600/70 tracking-wider block">LEDS STATUS</span>
        <span className="text-[10px] font-mono text-slate-400 font-medium">99.84% Synced</span>
      </div>

      <div className="absolute bottom-4 left-4 max-w-[200px] text-left space-y-1 bg-white/40 backdrop-blur-md p-3 rounded-xl border border-slate-100/50">
        <span className="text-[10px] font-bold font-mono text-slate-800 block uppercase tracking-wide">Celesté Academic Ledger</span>
        <p className="text-[9px] text-slate-500 leading-normal font-medium">
          Enabling real-time academic research collaborations and consensus networks.
        </p>
      </div>

      <div className="absolute bottom-4 right-4 flex gap-1.5">
        <div className="w-1.5 h-6 bg-purple-500/10 rounded" />
        <div className="w-1.5 h-6 bg-purple-500/20 rounded" />
        <div className="w-1.5 h-6 bg-purple-500/40 rounded" />
        <div className="w-1.5 h-6 bg-purple-500/60 rounded" />
        <div className="w-1.5 h-6 bg-purple-500 rounded animate-bounce" />
      </div>
    </div>
  );
}
