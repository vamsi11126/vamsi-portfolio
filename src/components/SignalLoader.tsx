import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

interface SignalLoaderProps {
  onComplete: () => void;
}

interface BarColumn {
  x: number;
  envelope: number;
  phase: number;
  freq: number;
  segments: Array<[number, number]>;
}

const WORDMARK = 'KRISHNAVAMSI';

const STATUS_STEPS = [
  { threshold: 0, label: 'INIT // BOOTING' },
  { threshold: 32, label: 'SAMPLING SIGNAL' },
  { threshold: 68, label: 'CALIBRATING GLASS' },
  { threshold: 96, label: 'SYSTEMS READY' },
];

function sampleWordmarkColumns(
  width: number,
  height: number,
  fontSize: number
): { columns: BarColumn[]; fontSpec: string } {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const octx = offscreen.getContext('2d');

  const fontSpec = `700 ${fontSize}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;
  if (!octx) {
    return { columns: [], fontSpec };
  }

  octx.clearRect(0, 0, width, height);
  octx.fillStyle = '#ffffff';
  octx.font = fontSpec;
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(WORDMARK, width / 2, height / 2);

  const imgData = octx.getImageData(0, 0, width, height).data;
  const step = width < 440 ? 3 : 4;
  const columns: BarColumn[] = [];

  // Sample across the central waveform span
  const marginX = Math.round(width * 0.06);
  const startX = marginX;
  const endX = width - marginX;
  const span = Math.max(endX - startX, 1);

  for (let x = startX; x <= endX; x += step) {
    const norm = (x - startX) / span; // 0..1
    const centered = (norm - 0.5) * 2; // -1..1
    // Symmetrical bell envelope peaking in the center
    const envelope = Math.exp(-centered * centered * 3.2);

    const segments: Array<[number, number]> = [];
    let inSegment = false;
    let segStart = 0;

    for (let y = 0; y < height; y++) {
      const alpha = imgData[(y * width + x) * 4 + 3];
      if (alpha > 45 && !inSegment) {
        inSegment = true;
        segStart = y;
      } else if (alpha <= 45 && inSegment) {
        inSegment = false;
        if (y - segStart >= 2) {
          segments.push([segStart, y]);
        }
      }
    }
    if (inSegment && height - segStart >= 2) {
      segments.push([segStart, height]);
    }

    columns.push({
      x,
      envelope,
      phase: norm * Math.PI * 5.5,
      freq: 2.2 + Math.sin(norm * Math.PI * 3) * 0.9,
      segments,
    });
  }

  return { columns, fontSpec };
}

export function SignalLoader({ onComplete }: SignalLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let tl: gsap.core.Timeline | null = null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const logicalWidth = Math.min(760, Math.max(260, window.innerWidth - 32));
    const logicalHeight = logicalWidth < 460 ? 132 : 180;

    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${logicalHeight}px`;

    // Fit KRISHNAVAMSI cleanly inside ~82% of the canvas width on all screens
    const baseFontSize = Math.round(logicalWidth * 0.092);
    const fontSize = Math.min(74, Math.max(22, baseFontSize));

    const animState = {
      morph: 0, // 0 = oscillating waveform, 1 = locked to letter slices
      solidAlpha: 0, // 0 -> 1 solid wordmark reveal
      sliceAlpha: 1, // 1 -> 0 lingering vertical slice dissolve
      progress: 0, // 0 -> 100 status readout
    };

    const startAnimation = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed with fallback sans-serif if font readiness rejects
      }
      if (cancelled) return;

      const { columns, fontSpec } = sampleWordmarkColumns(
        logicalWidth,
        logicalHeight,
        fontSize
      );

      const barWidth = logicalWidth < 440 ? 1.35 : 1.7;
      const maxWaveHalf = logicalHeight * 0.38;
      const startTime = performance.now();

      const drawFrame = (now: number) => {
        if (cancelled) return;
        const tSec = (now - startTime) * 0.001;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, logicalWidth, logicalHeight);

        const morph = animState.morph;
        const sliceAlpha = animState.sliceAlpha;
        const solidAlpha = animState.solidAlpha;

        // 1. Draw oscillating waveform morphing into vertical letterform slices
        if (sliceAlpha > 0.01) {
          for (let i = 0; i < columns.length; i++) {
            const col = columns[i];
            const waveOsc =
              Math.abs(Math.sin(tSec * 2.75 * col.freq + col.phase)) * 0.65 +
              Math.abs(Math.cos(tSec * 1.75 - col.phase * 1.3)) * 0.35;
            const waveHalf = Math.max(2, col.envelope * maxWaveHalf * (0.28 + waveOsc * 0.72));
            const waveTop = logicalHeight / 2 - waveHalf;
            const waveBot = logicalHeight / 2 + waveHalf;

            if (col.segments.length === 0) {
              // Non-letter bars shrink and fade out as morph completes
              const alpha = (1 - morph) * sliceAlpha * (0.35 + col.envelope * 0.55);
              if (alpha > 0.01) {
                const h = (waveBot - waveTop) * (1 - morph);
                ctx.fillStyle = `rgba(232, 236, 240, ${alpha.toFixed(3)})`;
                ctx.fillRect(col.x - barWidth / 2, logicalHeight / 2 - h / 2, barWidth, h);
              }
            } else {
              // Letter-aligned bars morph from the waveform into exact letter segments
              const alpha = sliceAlpha * (0.55 + morph * 0.45);
              ctx.fillStyle = `rgba(244, 246, 248, ${alpha.toFixed(3)})`;
              for (let s = 0; s < col.segments.length; s++) {
                const [segTop, segBot] = col.segments[s];
                const yTop = waveTop + (segTop - waveTop) * morph;
                const yBot = waveBot + (segBot - waveBot) * morph;
                const segH = Math.max(1.5, yBot - yTop);
                ctx.fillRect(col.x - barWidth / 2, yTop, barWidth, segH);
              }
            }
          }
        }

        // 2. Solid luminous wordmark cross-fade
        if (solidAlpha > 0.01) {
          ctx.save();
          ctx.font = fontSpec;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = `rgba(255, 255, 255, ${(solidAlpha * 0.28).toFixed(3)})`;
          ctx.shadowBlur = 18;
          ctx.fillStyle = `rgba(244, 246, 248, ${solidAlpha.toFixed(3)})`;
          ctx.fillText(WORDMARK, logicalWidth / 2, logicalHeight / 2);
          ctx.restore();
        }

        rafId = requestAnimationFrame(drawFrame);
      };

      rafId = requestAnimationFrame(drawFrame);

      tl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) {
            onCompleteRef.current();
          }
        },
      });

      // Synced status progress 0 -> 100
      tl.to(
        animState,
        {
          progress: 100,
          duration: 2.8,
          ease: 'power2.out',
          onUpdate: () => {
            setProgress(Math.round(animState.progress));
          },
        },
        0
      )
        // Stage 1 -> 2: Waveform morphs into vertical letter slices
        .to(
          animState,
          {
            morph: 1,
            duration: 1.25,
            ease: 'power3.inOut',
          },
          0.85
        )
        // Stage 3: Solid wordmark locks in while vertical slices dissolve
        .to(
          animState,
          {
            solidAlpha: 1,
            duration: 0.7,
            ease: 'power2.out',
          },
          2.0
        )
        .to(
          animState,
          {
            sliceAlpha: 0,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          2.25
        )
        // Brief hold on crisp KRISHNAVAMSI before exit veil
        .to({}, { duration: 0.55 });
    };

    startAnimation();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (tl) tl.kill();
    };
  }, []);

  const currentStatus =
    [...STATUS_STEPS].reverse().find((step) => progress >= step.threshold)?.label ??
    STATUS_STEPS[0].label;

  return (
    <motion.div
      className="loader-veil"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.03,
        filter: 'blur(12px)',
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      }}
      aria-label="Loading portfolio"
    >
      <div className="loader-glow" />

      <div className="loader-core">
        <canvas
          ref={canvasRef}
          className="loader-wave-canvas"
          aria-label={WORDMARK}
        />

        <div className="loader-status-wrap">
          <div className="loader-track">
            <div className="loader-bar" style={{ width: `${progress}%` }} />
          </div>

          <div className="loader-meta">
            <span>{currentStatus}</span>
            <span className="pct tabular">{String(progress).padStart(3, '0')}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
