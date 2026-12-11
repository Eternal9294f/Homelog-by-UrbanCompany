import { useEffect, useRef } from 'react';

export type ThemeMode = 'light' | 'dark';

interface WinterSnowOverlayProps {
  showSnow: boolean;
  theme: ThemeMode;
}

interface SnowRidgeCapProps {
  showSnow: boolean;
  theme: ThemeMode;
}

export function WinterSnowOverlay({ showSnow, theme }: WinterSnowOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!showSnow) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const configureCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureCanvas();
    window.addEventListener('resize', configureCanvas);

    const flakeCount = 40;
    const flakes = Array.from({ length: flakeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.2 + (idx % 5) * 0.45 + Math.random() * 0.4,
      speedY: 0.35 + (idx % 4) * 0.18 + Math.random() * 0.2,
      swayAmp: 0.2 + Math.random() * 0.45,
      swayFreq: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.45,
    }));

    let tick = 0;
    const isDark = theme === 'dark';

    const renderFrame = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        } else {
          ctx.fillStyle = `rgba(110, 66, 229, ${(f.alpha * 0.28).toFixed(2)})`;
        }
        ctx.fill();

        if (!isDark) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(f.alpha * 0.85).toFixed(2)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      animationId = window.requestAnimationFrame(renderFrame);
    };

    animationId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', configureCanvas);
    };
  }, [showSnow, theme]);

  if (!showSnow) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

export function SnowRidgeCap({ showSnow, theme }: SnowRidgeCapProps) {
  if (!showSnow) return null;
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="snow-ridge-cap pointer-events-none absolute -top-[10px] left-3 right-3 z-10 h-3.5 overflow-visible"
    >
      <svg
        viewBox="0 0 600 18"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          d="M0 16 C 36 8, 72 13, 114 9 C 165 4, 210 13, 268 8 C 325 3, 378 13, 438 8 C 495 4, 548 12, 600 15 L 600 18 L 0 18 Z"
          fill={isDark ? 'rgba(248, 250, 252, 0.92)' : 'rgba(241, 245, 249, 0.96)'}
          stroke={isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(203, 213, 225, 0.9)'}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
