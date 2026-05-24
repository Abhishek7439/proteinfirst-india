import { useEffect, useRef, useState } from 'react';

/**
 * useCountUp — Animates a number from 0 → end when element scrolls into view.
 * Uses IntersectionObserver + requestAnimationFrame for smooth performance.
 *
 * @param end - Target number to count up to
 * @param duration - Animation duration in ms (default 2000)
 * @returns { count, ref } — current animated count and ref to attach to the DOM element
 */
export function useCountUp(end: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        let startTime: number | null = null;

        const tick = (timestamp: number) => {
          if (!startTime) startTime = timestamp;
          const elapsed = timestamp - startTime;
          const progress = Math.min(elapsed / duration, 1);

          // Ease-out cubic for smooth deceleration
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * end));

          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, [end, duration]);

  return { count, ref };
}
