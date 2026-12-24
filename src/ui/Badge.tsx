import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { sound } from '../audio/sound';
import { careerMeta } from '../careers/meta';
import { useApp } from '../game/store';
import { Wires } from './bits';

export function Signature({ value }: { value: string }) {
  if (!value) return null;
  if (value.startsWith('text:')) return <span className="signed-text">{value.slice(5)}</span>;
  return (
    <svg className="signed-ink" viewBox="0 0 320 110" role="img" aria-label="Your signature">
      <path d={value} />
    </svg>
  );
}

/** The staff badge, on a lanyard made of the eight wires. It swings when it is new. */
export function Badge({ title, at, fresh }: { title: string; at: number; fresh?: boolean }) {
  const { progress } = useApp();
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!fresh || !root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scope = gsap.context(() => {
      gsap
        .timeline({ delay: 0.9 })
        .from('.badge-hang', { yPercent: -130, duration: 0.7, ease: 'bounce.out', onStart: () => sound.punch() })
        .fromTo('.badge-hang', { rotate: -13 }, { rotate: 0, duration: 2.4, ease: 'elastic.out(1.1, 0.28)' }, 0.1);
    }, root);
    return () => scope.revert();
  }, [fresh, title]);

  return (
    <div ref={root} className="badge">
      <div className="badge-hang">
        <div className="lanyard">
          <Wires />
        </div>
        <div className="badge-card">
          <span className="badge-slot" aria-hidden="true" />
          <small>{progress.career === 'support' ? 'Mostly Freight, IT' : careerMeta(progress.career).firm}</small>
          <b>{title}</b>
          <span className="badge-foot">
            <span className="mono">No. {at === 0 ? '0016' : String(1000 + Math.floor(at / 250)).padStart(4, '0')}</span>
            <Signature value={progress.signature} />
          </span>
        </div>
      </div>
    </div>
  );
}
