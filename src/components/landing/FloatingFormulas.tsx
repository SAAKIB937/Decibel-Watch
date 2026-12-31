import { useEffect, useRef } from 'react';

interface FormulaItem {
  text: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedX: number;
  speedY: number;
  isBoxed?: boolean;
}

export const FloatingFormulas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const formulaTexts = [
      'L_p = 20 log₁₀(P / P₀)',
      'FFT(x[n]) = Σ x[n]e^(-j2πkn/N)',
      'SNR = 10 log₁₀(P_signal / P_noise)',
      'RMS = √(1/N Σ xᵢ²)',
      'Δt < 30ms',
      'f_horn = 420Hz ± 15Hz',
      'L_eq,T = 10 log₁₀(1/T ∫ 10^(L/10) dt)',
      'dB(A) Weighting',
      '-15 + 6dB',
      '3y',
      'P(Honk) ≥ 0.994',
      '∫ s(t)e^(-iωt)dt',
      '24',
      '12',
      '√(5×9 / 8)',
      'DMSS ↔ RTSP',
      'SPL ≥ 75.0 dB',
      'k = 2π / λ',
      'v = 343 m/s',
      'p_ref = 20 µPa',
      '16',
      '-8',
    ];

    const items: FormulaItem[] = formulaTexts.map((text, i) => ({
      text,
      x: (Math.random() * 0.9 + 0.05) * width,
      y: (Math.random() * 0.9 + 0.05) * height,
      size: i % 4 === 0 ? 14 : i % 3 === 0 ? 12 : 11,
      opacity: 0.12 + Math.random() * 0.22,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: (Math.random() - 0.5) * 0.25,
      isBoxed: i % 5 === 0 || text === '24' || text === '12' || text === '16',
    }));

    // Ambient floating particles
    const particles = Array.from({ length: 45 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3,
    }));

    // Mouse coordinates for gentle parallax
    let mouseX = width / 2;
    let mouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Render floating particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 197, 94, ${p.opacity * 0.7})`;
        ctx.fill();
      });

      // Render floating formula typography
      items.forEach((item, index) => {
        item.x += item.speedX;
        item.y += item.speedY;

        // Wrap around boundaries
        if (item.x < -100) item.x = width + 50;
        if (item.x > width + 100) item.x = -50;
        if (item.y < -50) item.y = height + 30;
        if (item.y > height + 50) item.y = -30;

        // Parallax offset based on mouse
        const dx = (mouseX - width / 2) * 0.015 * (index % 3 + 1);
        const dy = (mouseY - height / 2) * 0.015 * (index % 3 + 1);

        const drawX = item.x + dx;
        const drawY = item.y + dy;

        ctx.save();
        ctx.font = `${item.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = `rgba(180, 220, 200, ${item.opacity})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (item.isBoxed) {
          const metrics = ctx.measureText(item.text);
          const boxWidth = metrics.width + 16;
          const boxHeight = item.size + 10;
          ctx.strokeStyle = `rgba(34, 197, 94, ${item.opacity * 0.8})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX - boxWidth / 2, drawY - boxHeight / 2, boxWidth, boxHeight);
        }

        ctx.fillText(item.text, drawX, drawY);
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Deep Aurora Radial Light Orbs */}
      <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-emerald-500/10 rounded-full blur-[140px] -z-10 animate-pulse pointer-events-none" />
      <div className="absolute top-[35%] left-[20%] w-[450px] h-[350px] bg-emerald-600/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-[50%] right-[15%] w-[500px] h-[400px] bg-teal-500/8 rounded-full blur-[130px] -z-10 pointer-events-none" />
      
      {/* Canvas for Particles & Mathematical Equations */}
      <canvas ref={canvasRef} className="w-full h-full block opacity-75" />
    </div>
  );
};
