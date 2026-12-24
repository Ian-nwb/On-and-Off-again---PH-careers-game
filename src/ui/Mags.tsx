/** Your team lead, as a sticker. */
export function MagsFace({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#ffd45c" />
      <path d="M7 41c1.500-7.500 8-11 17-11s15.500 3.500 17 11a24 24 0 0 1-34 0z" fill="#fff" />
      <circle cx="24" cy="22" r="13" fill="#c58a63" />
      <path d="M10.500 21C10 11 16.500 7 24 7c8 0 14 4.500 13.500 14-2.500-5-6-7.500-11-7.500-6.500 0-12 1.500-16 7.500z" fill="#5a3df0" />
      <path d="M10.200 22a13.800 13.800 0 0 1 27.600 0" fill="none" stroke="#1b1e3c" strokeWidth="2.600" />
      <rect x="7.500" y="19.500" width="5" height="8" rx="2.500" fill="#1b1e3c" />
      <rect x="35.500" y="19.500" width="5" height="8" rx="2.500" fill="#1b1e3c" />
      <path d="M10 27c1 4 4 6.200 8 6.200" fill="none" stroke="#1b1e3c" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19" cy="33.200" r="1.800" fill="#ea3355" />
      <circle cx="19.500" cy="22" r="1.700" fill="#1b1e3c" />
      <circle cx="28.500" cy="22" r="1.700" fill="#1b1e3c" />
      <path d="M20.500 27c2 2 5 2 7 0" fill="none" stroke="#1b1e3c" strokeWidth="1.900" strokeLinecap="round" />
    </svg>
  );
}

export function Tip({ text }: { text: string }) {
  return (
    <div className="tip-bubble" role="status">
      <MagsFace />
      <p>
        <b>Mags</b> {text}
      </p>
    </div>
  );
}
