import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { sound } from '../audio/sound';
import { streak } from '../game/days';
import { type Hub, go, haptic, hubOf, useApp } from '../game/store';
import { Coins } from './bits';
import { Icon, type IconName } from './icons';

const TABS: { id: Hub; name: string; icon: IconName }[] = [
  { id: 'home', name: 'Desk', icon: 'phone' },
  { id: 'learn', name: 'Learn', icon: 'kb' },
  { id: 'lab', name: 'Lab', icon: 'bench' },
  { id: 'you', name: 'You', icon: 'badge' },
];

/** Four big keys, always within reach of a thumb. */
export function Tabs() {
  const { screen } = useApp();
  const hub = hubOf(screen);
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t) => (
        <button key={t.id} type="button" data-guide={`tab-${t.id}`} aria-current={hub === t.id ? 'page' : undefined} onClick={() => hub !== t.id && (sound.key(), haptic(10), go(t.id))}>
          <Icon name={t.icon} size={24} />
          {t.name}
        </button>
      ))}
    </nav>
  );
}

/** Streak and petty cash, top right on every main screen. */
export function Purse() {
  const { progress } = useApp();
  const days = streak(progress.days);
  const ref = useRef<HTMLDivElement>(null);
  const before = useRef(progress.coins);
  useLayoutEffect(() => {
    if (before.current !== progress.coins && ref.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(ref.current, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    before.current = progress.coins;
  }, [progress.coins]);
  return (
    <div ref={ref} className="purse">
      {days > 0 && (
        <span className="streak" aria-label={`${days} days in a row`}>
          <Icon name="flame" size={18} />
          {days}
        </span>
      )}
      <Coins n={progress.coins} />
    </div>
  );
}
