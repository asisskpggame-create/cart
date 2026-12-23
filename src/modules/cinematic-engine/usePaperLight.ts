import { useLayoutEffect, type RefObject } from 'react';

// Keep tilt independent of the extraction timeline and native vertical scrolling.
export function usePaperLight(
  stage: RefObject<HTMLDivElement | null>,
  scene: number,
  reduced: boolean
) {
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root || reduced || (scene !== 0 && scene !== 8)) return;
    const surface = root.querySelector<HTMLElement>(
      scene === 0 ? '.iv-envelope' : '.iv-guest-card'
    );
    if (!surface) return;
    let frame = 0,
      x = 0,
      y = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.removeAttribute('data-held');
      for (const key of ['--tilt', '--lx', '--ly', '--cast', '--drop']) surface.style.removeProperty(key);
    };
    const update = () => {
      frame = 0;
      surface.dataset.held = 'true';
      surface.style.setProperty(
        '--tilt',
        Math.hypot(x, y) > 0.001
          ? [-y * 4.5, x * 6, 0, Math.hypot(y * 4.5, x * 6) + 'deg'].join(' ')
          : '0deg'
      );
      surface.style.setProperty('--lx', 50 + x * 42 + '%');
      surface.style.setProperty('--ly', 50 + y * 42 + '%');
      // The shadow falls away from the highlight on both axes.
      surface.style.setProperty('--cast', 7 - x * 10 + 'px');
      surface.style.setProperty('--drop', 24 - y * 8 + 'px');
    };
    const track = (e: PointerEvent) => {
      if (!e.isPrimary || (e.target as Element).closest('button')) return;
      const r = surface.getBoundingClientRect();
      const limit = (v: number) => Math.max(-1, Math.min(1, v));
      x = limit((2 * (e.clientX - r.left)) / r.width - 1);
      y = limit((2 * (e.clientY - r.top)) / r.height - 1);
      if (!frame) frame = requestAnimationFrame(update);
    };
    surface.addEventListener('pointermove', track);
    surface.addEventListener('pointerdown', track);
    const stops = ['pointerleave', 'pointerup', 'pointercancel', 'lostpointercapture'];
    stops.forEach((event) => surface.addEventListener(event, reset));
    window.addEventListener('blur', reset);
    return () => {
      reset();
      surface.removeEventListener('pointermove', track);
      surface.removeEventListener('pointerdown', track);
      stops.forEach((event) => surface.removeEventListener(event, reset));
      window.removeEventListener('blur', reset);
    };
  }, [stage, scene, reduced]);
}
