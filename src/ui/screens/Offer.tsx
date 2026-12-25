import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { COMPANY, careerMeta } from '../../careers';
import { stage } from '../../game/stage';
import { go, haptic, useApp } from '../../game/store';
import { signOffer, startWork } from '../../game/work';
import { dayKey } from '../../work/day';
import { Key, Wires } from '../bits';
import { SignHere } from '../SignHere';

/** The trial week is over, and somebody holds out a pen. */
export function Offer() {
  const { pack } = useApp();
  const [signed, setSigned] = useState(false);
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => void gsap.from('.contract-paper', { yPercent: 60, rotate: 4, duration: 0.75, ease: 'power3.out' }), root);
    return () => c.revert();
  }, []);
  if (!pack) return null;
  const { contract } = pack;
  const sign = (signature: string) => {
    signOffer(signature);
    setSigned(true);
    sound.stamp();
    haptic([40, 60, 90]);
    setTimeout(() => {
      sound.good();
      stage.world?.cheer();
    }, 220);
  };
  return (
    <main ref={root} className="contract">
      <div className="contract-paper">
        <Wires />
        <h1>Contract</h1>
        <p>between {COMPANY} and you.</p>
        <dl>
          <dt>Position</dt>
          <dd>{contract.role}</dd>
          {contract.rows.map(([k, v]) => (
            <div key={k} className="pair-row">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="by">
          <span>{contract.by}</span>
          <small>
            for {COMPANY}, {careerMeta(pack.id).dept}
          </small>
        </p>
        <SignHere signed={signed} stamp="Signed" onSign={sign} onLater={() => (sound.key(), go('home'))} />
        {signed && (
          <>
            <p>Welcome. From now on there is always another week, a bit busier each time, and no two of them are the same.</p>
            <Key look="go" wide onClick={() => startWork(dayKey(pack.id, 2, 0))}>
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
