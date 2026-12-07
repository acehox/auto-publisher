'use client';

import { type RefObject, useEffect, useEffectEvent } from 'react';

/**
 * Calls `onFrame` every animation frame while `element` is on screen and the tab is visible, so a
 * decorative loop costs nothing once the visitor has scrolled past it.
 */
export function useVisibleAnimationFrame(
  element: RefObject<Element | null>,
  onFrame: (now: number) => void,
  enabled: boolean
) {
  const frame = useEffectEvent(onFrame);

  useEffect(() => {
    const target = element.current;
    if (!enabled || !target) return;

    let handle = 0;
    let inView = false;
    const loop = (now: number) => {
      frame(now);
      handle = requestAnimationFrame(loop);
    };
    const sync = () => {
      const run = inView && document.visibilityState === 'visible';
      if (run && !handle) handle = requestAnimationFrame(loop);
      if (!run && handle) {
        cancelAnimationFrame(handle);
        handle = 0;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(target);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(handle);
    };
  }, [element, enabled]);
}
