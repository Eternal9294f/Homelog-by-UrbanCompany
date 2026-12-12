import React, { useEffect, useRef } from 'react';

export function WinterSnowOverlay({ showSnow, theme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!showSnow || prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return undefined;
    }

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let surfaceRect = null;
    let heightMap = new Float32Array(0);

    const updateSurface = () => {
      const el = document.querySelector('[data-snow-surface]');
      if (!el) {
        surfaceRect = null;
        return;
      }
      const rect = el.getBoundingClientRect();
      const targetLen = Math.max(1, Math.round(rect.width));
      if (heightMap.length !== targetLen) {
        heightMap = new Float32Array(targetLen);
      }
      surfaceRect = rect;
    };

    const configureCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateSurface();
    };

    configureCanvas();

    const flakeCount = 42;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.1,
      vy: 0.55 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.45 + Math.random() * 0.45,
    }));

    const color = theme === 'dark' ? '#F8FAFC' : '#CBD5E1';

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.x += f.vx;
        f.y += f.vy;

        if (f.x < 0) f.x = width;
        if (f.x > width) f.x = 0;

        if (surfaceRect && f.x >= surfaceRect.left && f.x <= surfaceRect.right) {
          const idx = Math.min(
            heightMap.length - 1,
            Math.max(0, Math.floor(f.x - surfaceRect.left))
          );
          const pileY = surfaceRect.top - heightMap[idx];
          if (f.y >= pileY && f.y <= surfaceRect.top + 8) {
            for (let k = -2; k <= 2; k += 1) {
              const j = idx + k;
              if (j >= 0 && j < heightMap.length) {
                const weight = 1 - Math.abs(k) * 0.25;
                heightMap[j] = Math.min(6, heightMap[j] + 0.55 * weight);
              }
            }
            f.y = 0;
            f.x = Math.random() * width;
          }
        }

        if (f.y > height) {
          f.y = 0;
          f.x = Math.random() * width;
        }

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (surfaceRect && heightMap.length > 1) {
        ctx.globalAlpha = theme === 'dark' ? 0.9 : 0.85;
        ctx.strokeStyle = color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(surfaceRect.left + 12, surfaceRect.top);
        for (let x = 12; x < heightMap.length - 12; x += 2) {
          ctx.lineTo(surfaceRect.left + x, surfaceRect.top - heightMap[x]);
        }
        ctx.lineTo(surfaceRect.right - 12, surfaceRect.top);
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(tick);
    };

    animationId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', configureCanvas);
    window.addEventListener('scroll', updateSurface, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', configureCanvas);
      window.removeEventListener('scroll', updateSurface);
      ctx.clearRect(0, 0, width, height);
      heightMap = new Float32Array(0);
    };
  }, [showSnow, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
