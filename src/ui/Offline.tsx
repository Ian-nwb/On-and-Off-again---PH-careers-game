'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker and tells it which files this version is made of.
 * The 3D world is loaded on demand, so the list is taken once everything is there.
 */
export function Offline() {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    let timer = 0;
    const report = async () => {
      const { active } = await navigator.serviceWorker.ready;
      // The terminal font only loads when somebody opens the terminal. Offline is too late for that.
      await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
      const files = performance
        .getEntriesByType('resource')
        .map((e) => new URL(e.name))
        .filter((u) => u.origin === location.origin && !u.pathname.startsWith('/api/'))
        .map((u) => u.pathname + u.search);
      active?.postMessage({ keep: ['/', '/manifest.webmanifest', '/icon-192.png', ...new Set(files)] });
    };
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => {
        const wait = () => {
          const { ready, flat } = document.documentElement.dataset;
          if (ready || flat) void report();
          else timer = window.setTimeout(wait, 1500);
        };
        wait();
      })
      .catch(() => undefined);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
