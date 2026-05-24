'use client';

import { useEffect, useState } from 'react';

/**
 * ScrollProgress — Thin saffron progress bar fixed at the very top of the page.
 * Tracks how far the user has scrolled down the page.
 */
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress((scrollTop / docHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-saffron-500 via-saffron-400 to-emerald-400 transition-[width] duration-150 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
