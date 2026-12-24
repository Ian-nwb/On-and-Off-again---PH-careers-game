import { type Look, speakerOf } from '../careers/cast';
import { careerMeta } from '../careers/meta';
import { useApp } from '../game/store';
import { MagsFace } from './Mags';

const INK = '#1b1e3c';
const BACK = ['#ffd45c', '#ffb9cc', '#a9e6c8', '#bfe0ff', '#d9ccff', '#ffbf97'];

/** Hair in front of a head that sits at 24, 22 with a radius of 13. */
function Hair({ look }: { look: Look }) {
  const c = look.hair;
  switch (look.style) {
    case 'bald':
      return null;
    case 'cap':
      return (
        <>
          <path d="M10.800 19.500C11 11.500 16.500 7.800 24 7.800s13 3.700 13.200 11.700z" fill={c} />
          <path d="M22 17.600h18.500c1.500 0 1.500 3 0 3H22z" fill={c} />
        </>
      );
    case 'curly':
      return (
        <g fill={c}>
          {[
            [12, 18, 5],
            [15, 12, 5.500],
            [21, 9, 5.500],
            [28, 9, 5.500],
            [33.500, 12.500, 5.500],
            [36, 18.500, 5],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case 'spiky':
      return <path d="M10.800 20l1-8 4.200 3 .500-7.500 5 5L24 5.500l2.800 7 4.700-5.200.700 7.500 4.300-3 .800 8.200c-4-4.500-8-5.500-13.300-5.500s-9.500 1-13.200 5.500z" fill={c} />;
    case 'bun':
      return (
        <>
          <circle cx="24" cy="6.500" r="4.600" fill={c} />
          <path d="M10.800 20.500C10.500 12 16 8 24 8s13.500 4 13.200 12.500C34 14.500 30 13 24 13s-10 1.500-13.200 7.500z" fill={c} />
        </>
      );
    case 'tail':
      return (
        <>
          <path d="M35 14c6 1 7.500 8 5 16-1.500-1-2.500-3-3-5z" fill={c} />
          <path d="M10.800 20.500C10.500 12 16 8 24 8s13.500 4 13.200 12.500C34 14.500 30 13 24 13s-10 1.500-13.200 7.500z" fill={c} />
        </>
      );
    case 'bob':
      return <path d="M10 28C8 14 14 7.500 24 7.500S40 14 38 28c-1.500.500-3 .500-4 0 1-6-.500-11-4-13.500-3 1.500-9 2.500-13.500 2.500-2.500 2.500-3 6.500-2.500 11-1 .500-2.500.500-4 0z" fill={c} />;
    case 'long':
      return <path d="M9.500 38C7 20 11 7.500 24 7.500S41 20 38.500 38c-1.500.300-3 .300-4.500 0 1.500-9 1-19-4-23.500-3 1.500-9 2.500-13.500 2.500-3 4-3.500 12-2.500 21-1.500.300-3 .300-4.500 0z" fill={c} />;
    case 'side':
      return <path d="M10.800 20.500C10 11 17 7 25 7.500c8.500.500 13 5 12.200 13-2-4-4.500-6-8.200-7-5 2.500-12 2-18.200 7z" fill={c} />;
    default:
      return <path d="M10.800 20.500C10.500 11.500 16 8 24 8s13.500 3.500 13.200 12.500c-1.500-3.500-3-5.500-5-6.500-5 1-12 1-16.400 0-2 1-3.500 3-5 6.500z" fill={c} />;
  }
}

/** Anybody, as a sticker. The same person as in 3D. */
export function Face({ look, size = 44, seed = 0 }: { look: Look; size?: number; seed?: number }) {
  const has = (x: string) => look.extra?.includes(x as never);
  return (
    <svg className="face" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill={BACK[seed % BACK.length]} />
      {look.style === 'long' && <path d="M10 42c-1.500-9-1-18 2-24h24c3 6 3.500 15 2 24a24 24 0 0 1-28 0z" fill={look.hair} />}
      <path d="M7 41c1.500-7.500 8-11 17-11s15.500 3.500 17 11a24 24 0 0 1-34 0z" fill={look.top} />
      <circle cx="24" cy="22" r="13" fill={look.skin} />
      {has('beard') && <path d="M11.500 24c.500 7 5.500 12 12.500 12s12-5 12.500-12c-2 3-5 4-7 3.500-3.500-1-7.500-1-11 0-2 .500-5-.500-7-3.500z" fill={look.style === 'cap' || look.style === 'bald' ? '#3a2c2c' : look.hair} />}
      <Hair look={look} />
      <circle cx="19" cy="23" r="1.700" fill={INK} />
      <circle cx="29" cy="23" r="1.700" fill={INK} />
      <path d="M20.500 28c2 2 5 2 7 0" fill="none" stroke={INK} strokeWidth="1.900" strokeLinecap="round" />
      {has('glasses') && (
        <g fill="none" stroke={INK} strokeWidth="1.700">
          <circle cx="19" cy="23" r="4.200" />
          <circle cx="29" cy="23" r="4.200" />
          <path d="M23.200 22.500h1.600" />
        </g>
      )}
      {has('headset') && (
        <>
          <path d="M10.200 22a13.800 13.800 0 0 1 27.600 0" fill="none" stroke={INK} strokeWidth="2.600" />
          <rect x="7.500" y="19.500" width="5" height="8" rx="2.500" fill={INK} />
          <rect x="35.500" y="19.500" width="5" height="8" rx="2.500" fill={INK} />
          <path d="M10 27c1 4.500 4 6.800 8 6.800" fill="none" stroke={INK} strokeWidth="1.800" strokeLinecap="round" />
          <circle cx="18.500" cy="33.800" r="1.800" fill="#ea3355" />
        </>
      )}
    </svg>
  );
}

export function WhoFace({ who, size }: { who: string; size?: number }) {
  if (who === 'mags') return <MagsFace size={size} />;
  const s = speakerOf(who);
  return <Face look={s.look} size={size} seed={s.name.length} />;
}

/** Whoever teaches you in the career that is open. */
export function MentorFace({ size }: { size?: number }) {
  const { progress } = useApp();
  return <WhoFace who={careerMeta(progress.career).mentor} size={size} />;
}
