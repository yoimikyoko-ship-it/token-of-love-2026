import { useEffect, useRef } from 'react';
import { mountThemeCanvas, type ThemeId } from '../../template/canvas-engines';

interface AmbientStageProps {
  theme: ThemeId;
  reducedMotion: boolean;
  onInteractiveHit?: (info: { kind: 'balloon' | 'star' | 'signal'; x: number; y: number }) => void;
}

export function AmbientStage({ theme, reducedMotion, onInteractiveHit }: AmbientStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitRef = useRef(onInteractiveHit);
  hitRef.current = onInteractiveHit;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const getScrollProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / max));
    };
    return mountThemeCanvas({
      canvas,
      theme,
      reducedMotion,
      getScrollProgress,
      onInteractiveHit: (info) => hitRef.current?.(info),
    });
  }, [theme, reducedMotion]);

  return <canvas ref={canvasRef} className="tol-ambient-canvas" aria-hidden="true" />;
}
