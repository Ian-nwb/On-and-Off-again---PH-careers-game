import gsap from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { MAILS, type Mail } from '../../games/data';
import { Key } from '../bits';
import { Icon } from '../icons';
import { type Miss, Result } from './Result';

const COUNT = 10;
/** Five or six bad ones in ten, so that nobody can count along. */
function dealMails(): Mail[] {
  const mix = <T,>(list: T[]) => list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const bad = 4 + Math.floor(Math.random() * 3);
  return mix([...mix(MAILS.filter((m) => m.phish)).slice(0, bad), ...mix(MAILS.filter((m) => !m.phish)).slice(0, COUNT - bad)]);
}

export function Phish() {
  const [run, setRun] = useState(0);
  return <Inbox key={run} onAgain={() => setRun(run + 1)} />;
}

function Inbox({ onAgain }: { onAgain: () => void }) {
  const [mails] = useState(dealMails);
  const [at, setAt] = useState(0);
  const [points, setPoints] = useState(0);
  const [verdict, setVerdict] = useState<{ right: boolean; plus: number } | null>(null);
  const [missed, setMissed] = useState<Miss[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const since = useRef(performance.now());
  const mail = mails[at];

  useLayoutEffect(() => {
    since.current = performance.now();
    if (!card.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.fromTo(card.current, { y: 50, scale: 0.94, opacity: 0, x: 0, rotation: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.4)' });
    return () => void t.kill();
  }, [at]);

  const decide = useCallback(
    (phish: boolean) => {
      if (!mail || verdict) return;
      const right = phish === mail.phish;
      // Quick is nice, right is better.
      const plus = right ? 100 + Math.max(0, Math.round(50 - (performance.now() - since.current) / 300)) : 0;
      setPoints((p) => p + plus);
      setVerdict({ right, plus });
      if (right) sound.good();
      else {
        sound.bad();
        setMissed((l) => [...l, { title: `${mail.from}: ${mail.subject}`, why: mail.why }]);
      }
      haptic(right ? 16 : [40, 50, 40]);
      if (card.current) gsap.to(card.current, { x: 0, rotation: 0, duration: 0.25, ease: 'back.out(1.6)' });
    },
    [mail, verdict],
  );
  const next = () => {
    sound.whoosh();
    const go = () => {
      setVerdict(null);
      setAt((n) => n + 1);
    };
    if (!card.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    gsap.to(card.current, { x: mail!.phish ? -420 : 420, rotation: mail!.phish ? -14 : 14, duration: 0.22, ease: 'power2.in', onComplete: go });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') decide(true);
      if (e.key === 'ArrowRight') decide(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [decide]);

  if (!mail) return <Result id="phish" points={points} missed={missed} onAgain={onAgain} line={missed.length ? 'Now you know what to look for.' : 'Ten of ten. Nobody fools you.'} />;
  return (
    <div className="phish">
      <p className="sprint-top">
        <b className="mono">{points.toLocaleString('en-US')}</b>
        <span>
          Mail {at + 1} of {COUNT}
        </span>
      </p>
      <div
        ref={card}
        className="mail-card"
        onPointerDown={(e) => {
          if (verdict) return;
          drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current || !card.current) return;
          const dx = e.clientX - drag.current.x;
          gsap.set(card.current, { x: dx, rotation: dx * 0.04 });
          card.current.dataset.lean = dx < -50 ? 'bad' : dx > 50 ? 'good' : '';
        }}
        onPointerUp={(e) => {
          if (!drag.current || !card.current) return;
          const dx = e.clientX - drag.current.x;
          drag.current = null;
          card.current.dataset.lean = '';
          if (Math.abs(dx) > 90) decide(dx < 0);
          else gsap.to(card.current, { x: 0, rotation: 0, duration: 0.3, ease: 'back.out(1.8)' });
        }}
        onPointerCancel={() => {
          drag.current = null;
          if (card.current) gsap.to(card.current, { x: 0, rotation: 0, duration: 0.2 });
        }}
      >
        <header>
          <i style={{ background: ['#2f6bff', '#ff8a1f', '#2fb36b', '#94613f', '#7b5cff'][mail.from.length % 5] }}>{mail.from[0]}</i>
          <div>
            <b>{mail.from}</b>
            <span className="mono">{mail.address}</span>
          </div>
        </header>
        <h2>{mail.subject}</h2>
        <p>{mail.body}</p>
        {mail.link && (
          <div className="mail-link">
            <u>{mail.link[0]}</u>
            <span className="mono">goes to {mail.link[1]}</span>
          </div>
        )}
        {mail.file && (
          <div className="mail-file">
            <Icon name="link" size={18} />
            <span className="mono">{mail.file}</span>
          </div>
        )}
        {verdict && <span className={`stamp-mark ${mail.phish ? 'bad' : 'good'}`}>{mail.phish ? 'Phish' : 'Fine'}</span>}
      </div>
      {verdict ? (
        <div className={`tray ${verdict.right ? 'yes' : 'no'}`} role="status">
          <div>
            <b>{verdict.right ? `Right. +${verdict.plus}` : mail.phish ? 'That was a phish' : 'That one was fine'}</b>
            <p>{mail.why}</p>
          </div>
          <Key look={verdict.right ? 'go' : 'ink'} wide onClick={next}>
            {at + 1 === COUNT ? 'Finish' : 'Next mail'}
          </Key>
        </div>
      ) : (
        <div className="phish-keys">
          <Key look="warn" icon="alert" onClick={() => decide(true)}>
            Report it
          </Key>
          <Key icon="check" onClick={() => decide(false)}>
            It is fine
          </Key>
        </div>
      )}
    </div>
  );
}
