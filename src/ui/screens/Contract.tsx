import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { today } from '../../game/days';
import { getState, go, haptic, set, setProgress, startShift } from '../../game/store';
import { daysOf } from '../../game/content/shifts';
import { stage } from '../../game/stage';
import { sound } from '../../audio/sound';
import { Key, Wires } from '../bits';
import { SignHere } from '../SignHere';

/** Friday is over and nobody fired you. Sign with your finger. */
export function Contract() {
  const [signed, setSigned] = useState(false);
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => void gsap.from('.contract-paper', { yPercent: 60, rotate: 4, duration: 0.75, ease: 'power3.out' }), root);
    return () => c.revert();
  }, []);

  const sign = (signature: string) => {
    setProgress({ signature, signed: { ...getState().progress.signed, support: today() } });
    setSigned(true);
    sound.stamp();
    haptic([40, 60, 90]);
    set({ week: 2 });
    setTimeout(() => {
      sound.good();
      stage.world?.cheer();
      stage.world?.shake(0.08);
    }, 220);
  };
  const first = daysOf(2)[0]!;

  return (
    <main ref={root} className="contract">
      <div className="contract-paper">
        <Wires />
        <h1>Permanent contract</h1>
        <p>between Mostly Freight and the person in the basement.</p>
        <dl>
          <dt>Position</dt>
          <dd>Help desk. The trial week went better than the printer.</dd>
          <dt>Hours</dt>
          <dd>08:00 to 17:00. Fridays tend to run long.</dd>
          <dt>Duties</dt>
          <dd>The phone, the queue, and Gerald.</dd>
          <dt>Term</dt>
          <dd>Week after week, for as long as people have computers.</dd>
        </dl>
        <p className="by">
          <span>Nina Osei</span>
          <small>for the company</small>
        </p>
        <SignHere signed={signed} stamp="Hired" onSign={sign} onLater={() => (sound.key(), go('home'))} />
        {signed && (
          <>
            <p>
              Welcome to the building. From now on there is a new week whenever you finish the last one, a little busier each time. The complaints will sound familiar. The causes will not.
            </p>
            <Key look="go" wide onClick={() => startShift(first.shift, first.title, first.line)}>
              Start week 2
            </Key>
            <Key wide onClick={() => (sound.key(), go('home'))}>
              Time card
            </Key>
          </>
        )}
      </div>
    </main>
  );
}
