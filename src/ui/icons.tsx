import type { ReactNode } from 'react';

const PATHS = {
  talk: <path d="M4 5h16v11H11l-4.5 4V16H4z" />,
  directory: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="8.5" cy="10.5" r="2" />
      <path d="M5.5 16c.6-1.8 1.7-2.6 3-2.6s2.4.8 3 2.6M14.5 9.5h3.5M14.5 13h3.5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="m7 9.5 3 2.6-3 2.6M12.5 15h4.5" />
    </>
  ),
  remote: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  status: <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />,
  kb: <path d="M12 6.5C10 5 7 4.5 4 4.8v13.4c3-.3 6 .2 8 1.8 2-1.6 5-2.1 8-1.8V4.8c-3-.3-6 .2-8 1.7zm0 0V20" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  bench: <path d="M8 3v5M16 3v5M5.5 8h13v3.5a6.5 6.5 0 0 1-13 0zM12 18v3" />,
  phone: <path d="M6 3.5h3l1.6 4.2-2 1.6a12 12 0 0 0 6.1 6.1l1.6-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7a2 2 0 0 1 2-2.2z" />,
  portal: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.3 3.8 5 3.8 8.5s-1.2 6.2-3.8 8.5c-2.6-2.3-3.8-5-3.8-8.5S9.4 5.8 12 3.5z" />
    </>
  ),
  walkup: (
    <>
      <circle cx="13" cy="4.6" r="1.8" />
      <path d="m9 21 2.2-6.2L9 11.5l1-4 3.5.5 1.7 3 2.8 1M11.2 14.8 14.5 17l.8 4M9.8 8 7 11v2.5" />
    </>
  ),
  back: <path d="m14.5 5-7 7 7 7" />,
  badge: (
    <>
      <rect x="4" y="7" width="16" height="13.5" rx="2" />
      <path d="M10 7V3.500h4V7M8 16.500c.5-1.5 1.3-2.2 2.5-2.200s2 .7 2.5 2.200M15.5 12.500h2M15.5 15.500h2" />
      <circle cx="10.5" cy="11.6" r="1.5" />
    </>
  ),
  flame: <path d="M12 3c.6 3 4.8 5 4.8 9.800A4.9 4.9 0 0 1 12 18a4.9 4.9 0 0 1-4.8-5.200c0-2 1-3.2 1.9-4.3.4 1.3 1 2 1.9 2.300C10.5 8 10.5 5.5 12 3zM8 21h8" />,
  search: <path d="M10.5 4.500a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5" />,
  hammer: <path d="M13 7 4.5 15.500l4 4L17 11M10.5 4.500l9 9 2-2-4-4 .5-2.500L15.5 3z" />,
  shop: <path d="M4 9.5 5.5 4h13L20 9.500M4 9.500v11h16v-11M4 9.500c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M9.5 20.500v-5h5v5" />,
  sticker: <path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7zM20 13h-5a2 2 0 0 0-2 2v5M8.5 9.500v.100M15.5 9.500v.100M9 13c1.5 1.5 3 1.5 4 1" />,
  flag: <path d="M6 21V4M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0" />,
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.500 7h7M8.500 11.500h.100M12 11.500h.100M15.500 11.500h.100M8.500 15h.100M12 15h.100M15.500 15v2.500M8.500 18h3.600" />
    </>
  ),
  send: <path d="M4 12 20 4.500 15 20l-3.500-6.500zM11.500 13.500 20 4.500" />,
  floors: <path d="M4 21V9l8-5.500L20 9v12zM4 13h16M4 17h16M9 21v-4M15 21v-4" />,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14" />,
  db: <path d="M5 6.500C5 4.800 8 3.500 12 3.500s7 1.300 7 3-3 3-7 3-7-1.300-7-3zM5 6.500v11c0 1.700 3 3 7 3s7-1.300 7-3v-11M5 12c0 1.700 3 3 7 3s7-1.300 7-3" />,
  chart: <path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6" />,
  eye: (
    <>
      <path d="M2.500 12c2-4 5.300-6.500 9.500-6.500s7.500 2.500 9.500 6.500c-2 4-5.300 6.500-9.500 6.500S4.500 16 2.500 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  up: <path d="M12 19V6M6 11.500 12 5.500l6 6" />,
  menu: <path d="M8 5v14M16 5v14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevron: <path d="m7 10 5 5 5-5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.2l3.2 2" />
    </>
  ),
  shield: <path d="M12 3.5 5 6v5.5c0 4.3 2.8 7.4 7 9 4.2-1.6 7-4.7 7-9V6zM9 12l2.2 2.2L15.2 10" />,
  bulb: <path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5.9 1.1.9 1.9h5.4c0-.8.3-1.4.9-1.9A6 6 0 0 0 12 3.5z" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />,
  alert: <path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.1" />,
  cup: <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4c0 3 1 4.5 3.3 5M17 5.5h3c0 3-1 4.5-3.3 5M12 14v3.5M8.5 20.5h7" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </>
  ),
  share: <path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v7.5h14V12" />,
  sound: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />,
  play: <path d="M8 5.5v13l10-6.5z" />,
  coffee: <path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.8a2.2 2.2 0 0 1 0 4.4H16M8.5 3.5v2.3M12.5 3.5v2.3" />,
  taskmgr: <path d="M4 19V9M9 19V5M14 19v-7M19 19v-4" />,
  services: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" />
    </>
  ),
  devmgr: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5" />
    </>
  ),
  network: <path d="M12 18.5v.1M8.6 15a4.8 4.8 0 0 1 6.8 0M5.6 11.8a9 9 0 0 1 12.8 0M2.8 8.6a13 13 0 0 1 18.4 0" />,
  storage: (
    <>
      <ellipse cx="12" cy="6" rx="7.5" ry="2.7" />
      <path d="M4.5 6v12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7V6M4.5 12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7" />
    </>
  ),
  printers: <path d="M7 9V3.5h10V9M7 17H4V9h16v8h-3M7 14h10v6.5H7z" />,
  outlook: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  teams: (
    <>
      <rect x="3" y="7" width="12" height="10" rx="2" />
      <path d="m15 11 6-3.5v9L15 13z" />
    </>
  ),
  updates: <path d="M19.5 12a7.5 7.5 0 0 1-13.4 4.6M4.5 12a7.5 7.5 0 0 1 13.4-4.6M18.5 3.5v4.2h-4.2M5.5 20.5v-4.2h4.2" />,
  bag: <path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8" />,
  power: <path d="M12 3.5v8M7 6.6a7.5 7.5 0 1 0 10 0" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function Star({ on, size = 20 }: { on: boolean; size?: number }) {
  return (
    <svg className={on ? 'star on' : 'star'} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6 14.9 8.7l6.7.9-4.9 4.6 1.2 6.7L12 17.7 6.1 20.9l1.2-6.7L2.4 9.6l6.7-.9z" />
    </svg>
  );
}
