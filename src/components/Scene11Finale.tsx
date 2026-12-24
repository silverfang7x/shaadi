import { useEffect, useRef, useState } from 'react';
import { CONTENT } from '../content';
import { gsap, prefersReducedMotion } from '../motion/gsapSetup';

interface FloatingDiya {
  x: number;
  y: number;
  vy: number;
  driftPhase: number;
  rippleAge: number;
  flickerPhase: number;
  scale: number;
}

const MAX_DIYAS = 14;

/**
 * S11 — Moonlit Pond Finale (full-screen interactive diya canvas):
 * - Painted moon & Taj stay completely clear
 * - Tap the pond water to float a brass diya (max 14, oldest reused, one canvas, zero backend)
 * - Special request, Sign-off, Names & Date on warm ivory panel below the pond
 */
export function Scene11Finale({ onWatchAgain }: { onWatchAgain: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const diyasRef = useRef<FloatingDiya[]>([]);
  const [diyaCount, setDiyaCount] = useState(0);

  // Single high-DPI canvas loop for interactive floating diyas + subtle fireflies
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;
    const reduced = prefersReducedMotion();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 390;
      height = rect.height || 300;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed 5 glowing floating diyas strictly on the pond water
    if (diyasRef.current.length === 0) {
      const seeds = [
        [0.24, 0.56],
        [0.44, 0.42],
        [0.58, 0.62],
        [0.72, 0.46],
        [0.36, 0.72],
      ];
      diyasRef.current = seeds.map(([px, py], i) => ({
        x: px * width,
        y: py * height,
        vy: 0.08 + (i % 3) * 0.03,
        driftPhase: i * 1.4,
        rippleAge: 0.8 + i * 0.35,
        flickerPhase: i * 1.1,
        scale: 0.45 + 0.65 * py,
      }));
      setDiyaCount(seeds.length);
    }

    const fireflies = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      phase: i * 0.9,
      r: 1.1 + Math.random() * 1.4,
    }));

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });

    let t = 0;
    const render = () => {
      if (!visible || document.hidden) return;
      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Gentle drifting golden fireflies
      if (!reduced) {
        for (const f of fireflies) {
          const fx = f.x + Math.sin(t * 0.5 + f.phase) * 18;
          const fy = f.y + Math.cos(t * 0.35 + f.phase) * 10;
          const a = 0.25 + (Math.sin(t * 1.4 + f.phase) * 0.5 + 0.5) * 0.55;
          ctx.fillStyle = `rgba(246, 231, 196, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw floating brass diyas drifting slowly toward distant Taj horizon
      const list = diyasRef.current;
      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        if (!reduced) {
          d.y = Math.max(height * 0.14, d.y - d.vy);
          d.x += Math.sin(t * 0.6 + d.driftPhase) * 0.12;
          d.rippleAge += 0.016;
          // Perspective shrink as diya drifts toward Taj
          d.scale = 0.45 + 0.65 * Math.min(1, d.y / height);
        }

        // Expanding concentric water ripple rings
        if (d.rippleAge < 3.2) {
          const r1 = 8 + d.rippleAge * 18;
          const alpha = Math.max(0, 0.55 * (1 - d.rippleAge / 3.2));
          ctx.strokeStyle = `rgba(246, 231, 196, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 3 * d.scale, r1, r1 * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const s = d.scale;
        const flick = reduced ? 1 : 0.88 + Math.sin(t * 5.2 + d.flickerPhase) * 0.14;

        // Warm water glow halo
        const glow = ctx.createRadialGradient(d.x, d.y - 3 * s, 1, d.x, d.y - 3 * s, 20 * s * flick);
        glow.addColorStop(0, 'rgba(255, 240, 188, 0.68)');
        glow.addColorStop(0.45, 'rgba(168, 132, 63, 0.25)');
        glow.addColorStop(1, 'rgba(168, 132, 63, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(d.x, d.y - 3 * s, 20 * s * flick, 0, Math.PI * 2);
        ctx.fill();

        // Brass diya saucer
        ctx.fillStyle = '#A8843F';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y + 2 * s, 7.5 * s, 3.2 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        // Flame teardrop
        ctx.fillStyle = '#FFF5D0';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - 9 * s * flick);
        ctx.quadraticCurveTo(d.x + 3.2 * s, d.y - 1 * s, d.x, d.y + 1 * s);
        ctx.quadraticCurveTo(d.x - 3.2 * s, d.y - 1 * s, d.x, d.y - 9 * s * flick);
        ctx.fill();
      }
    };

    gsap.ticker.add(render);
    return () => {
      io.disconnect();
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(render);
    };
  }, []);

  const handleWaterTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = Math.max(rect.height * 0.22, e.clientY - rect.top);

    const newDiya: FloatingDiya = {
      x,
      y,
      vy: 0.14 + Math.random() * 0.08,
      driftPhase: Math.random() * Math.PI * 2,
      rippleAge: 0,
      flickerPhase: Math.random() * Math.PI * 2,
      scale: 1,
    };

    const list = diyasRef.current;
    if (list.length >= MAX_DIYAS) {
      // Reuse oldest slot
      list.shift();
    }
    list.push(newDiya);
    setDiyaCount(list.length);
  };

  return (
    <section ref={sectionRef} className="s11-scene" aria-label="Moonlit Pond Finale">
      {/* Bright daytime Taj & turquoise lotus pond plate */}
      <div className="s11-plate plate-9-16">
        <img
          src="/art/day-taj-pond.webp"
          alt="Sunlit Taj Mahal reflected in a turquoise lotus pond"
          className="plate-img"
          loading="lazy"
        />

        {/* Interactive diya canvas positioned strictly over the pond area (top: 56% -> bottom) */}
        <div
          className="s11-pond-interactive"
          onClick={handleWaterTap}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const fakeX = 160 + (Math.random() - 0.5) * 140;
              const fakeY = 170 + (Math.random() - 0.5) * 60;
              const list = diyasRef.current;
              if (list.length >= MAX_DIYAS) list.shift();
              list.push({
                x: fakeX,
                y: fakeY,
                vy: 0.16,
                driftPhase: Math.random() * 6,
                rippleAge: 0,
                flickerPhase: Math.random() * 6,
                scale: 1,
              });
              setDiyaCount(list.length);
            }
          }}
          aria-label="Tap the water to float a diya for the couple"
        >
          <canvas ref={canvasRef} className="s11-diya-canvas" />

          <p className="s11-tap-hint">
            Tap the water to float a diya for the couple.
            {diyaCount > 0 ? ` (${diyaCount}/${MAX_DIYAS})` : ''}
          </p>
        </div>
      </div>

      {/* Special Request, Sign-Off, Couple Names, Date & Watch again on ivory panel BELOW pond */}
      <div className="s11-closing-ivory">
        <p className="s11-heading">{CONTENT.specialRequest.heading}</p>
        <p className="s11-request">{CONTENT.specialRequest.text}</p>

        <div className="s11-rule" aria-hidden="true" />

        <p className="s11-signoff">{CONTENT.signOff}</p>
        <p className="s11-names">{CONTENT.gate.coupleNames}</p>
        <p className="s11-date">{CONTENT.programme.date}</p>

        <button type="button" className="s11-replay-btn" onClick={onWatchAgain}>
          Watch again
        </button>
      </div>
    </section>
  );
}
