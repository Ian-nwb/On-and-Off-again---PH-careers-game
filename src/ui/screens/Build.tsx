import gsap from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { stage } from '../../game/stage';
import { finishBuild, go, haptic, useApp } from '../../game/store';
import { BROKEN, BUILD, type BuildStep, type Broken, LOOKS, type Look, brokenById, stepById } from '../../lab/build';
import type { SpotId } from '../../world/pc';
import { Coins, Key, Stars } from '../bits';
import { Icon } from '../icons';
import { MagsFace } from '../Mags';
import { Cable } from './Lesson';

const pc = () => stage.world?.pc;
const look = (view: Parameters<NonNullable<typeof stage.world>['viewPc']>[0], seconds?: number) => stage.world?.viewPc(view, seconds);
const ALL = BUILD.flatMap((s) => (s.id === 'ram' ? ['ram', 'ram1', 'ram2'] : s.id === 'start' ? ['mains'] : [s.id]));
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;
const shuffle = <T,>(list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** Each question keeps its order while you look at it. */
const orders = new Map<string, NonNullable<BuildStep['ask']>['options']>();
const shuffled = (s: BuildStep) => orders.get(s.id) ?? orders.set(s.id, shuffle(s.ask!.options)).get(s.id)!;

export function Build() {
  const { param, tick } = useApp();
  // The 3D world loads a moment after the page. Without it, there is nothing to put together.
  if (!stage.world) return document.documentElement.dataset.flat ? <NoWorld /> : <main key={tick} />;
  const broken = brokenById(param?.startsWith('case:') ? param.slice(5) : undefined);
  return broken ? <Repair key={broken.id} broken={broken} /> : <Assemble key={param} alone={param === 'alone'} />;
}

function NoWorld() {
  return (
    <main className="player">
      <div className="player-sheet">
        <div className="finish">
          <h2>This needs 3D</h2>
          <p>Your phone does not give this app any 3D graphics at the moment. Restart the app, or update "Android System WebView" in the Play Store.</p>
          <Key wide onClick={() => go('lab')}>
            Back to the lab
          </Key>
        </div>
      </div>
    </main>
  );
}

/** The panel under the PC. Its content slides in when it changes. */
function Panel({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current?.parentElement?.scrollTo({ top: 0 });
    if (!ref.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.fromTo(ref.current, { x: 26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.26, ease: 'power3.out', clearProps: 'transform,opacity' });
    return () => void t.kill();
  }, [id]);
  return (
    <div className="build-sheet">
      <div ref={ref} className="step">
        {children}
      </div>
    </div>
  );
}

const Says = ({ children, tone }: { children: React.ReactNode; tone?: 'no' }) => (
  <div className={`says-row${tone ? ' no' : ''}`}>
    <MagsFace size={40} />
    <p>{children}</p>
  </div>
);

/* ------------------------------------------------------------ building */

type Phase = 'take' | 'place' | 'busy' | 'in' | 'end';

function Assemble({ alone }: { alone: boolean }) {
  const [done, setDone] = useState<string[]>([]);
  const [step, setStep] = useState<BuildStep>(BUILD[0]!);
  const [phase, setPhase] = useState<Phase>('take');
  const [note, setNote] = useState('');
  /** Slots that already hold a stick of memory. */
  const [slots, setSlots] = useState<SpotId[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [coins, setCoins] = useState(0);
  const alive = useRef(true);
  const next = BUILD.find((s) => !done.includes(s.id));
  const left = BUILD.filter((s) => !done.includes(s.id));

  useEffect(() => {
    alive.current = true;
    pc()?.arrange([], 'board');
    look('board', 0.9);
    return () => {
      alive.current = false;
      pc()?.targets(null);
    };
  }, []);
  useEffect(() => {
    if (!alone || phase === 'end') return;
    const t = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [alone, phase]);

  // From memory: everything that is left, in no helpful order. With Mags: the right one and two others.
  const [mixed] = useState(() => shuffle(BUILD.map((s) => s.id)));
  const offer = useMemo(() => {
    if (alone) return mixed.filter((id) => !done.includes(id)).map(stepById);
    if (!next || next.ask || next.id === 'start') return [];
    const others = shuffle(left.filter((s) => s !== next && !s.ask && s.id !== 'start' && s.id !== 'video')).slice(0, 2);
    return shuffle([next, ...others]);
    // Only a new step deals new cards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alone, done, mixed]);

  const oops = (text: string, cost = 0) => {
    sound.bad();
    haptic([40, 50, 40]);
    setNote(text);
    if (alone && cost) setPenalty((n) => n + cost);
  };

  const take = (s: BuildStep) => {
    if (phase === 'busy') return;
    if (!alone && s !== next) return oops(`${s.what} We need another one now.`);
    const missing = Object.entries(s.needs ?? {}).find(([id]) => !done.includes(id));
    if (missing) return oops(missing[1], 10);
    const later = Object.entries(s.better ?? {}).find(([id]) => !done.includes(id));
    if (later) return oops(later[1]);
    sound.key();
    haptic(15);
    setNote('');
    setStep(s);
    setPhase('place');
    look(s.view);
    if (s.part && s.part !== 'paste') pc()?.hold(s.part);
    if (s.id === 'board') pc()?.bringCase();
    if (s.id === 'start') void pc()?.plug('mains', true);
    if (!s.ask) pc()?.targets([...(s.spots ?? []), ...(Object.keys(s.not ?? {}) as SpotId[])]);
  };
  const drop = () => {
    if (phase !== 'place') return;
    sound.key();
    pc()?.hold(null);
    pc()?.targets(null);
    setNote('');
    setPhase('take');
  };

  const complete = async (s: BuildStep) => {
    const list = [...done, s.id];
    setDone(list);
    sound.stamp();
    haptic([20, 30, 40]);
    if (s.id === 'start') {
      look('final', 1.4);
      pc()?.screenOn('post');
      pc()?.run(true);
      sound.switchOn();
      setCoins(finishBuild(alone ? 'alone' : 'guided', seconds + penalty));
      setPhase('end');
    } else if (alone) {
      setPhase('take');
      look(list.includes('board') ? 'inside' : 'board');
    } else setPhase('in');
  };

  const spot = useCallback(
    async (id: SpotId) => {
      if (phase !== 'place' || step.ask) return;
      const wrong = step.not?.[id];
      if (wrong) {
        pc()?.refuse(step.part ?? null);
        return oops(wrong, 10);
      }
      if (!step.spots?.includes(id) || slots.includes(id)) return;
      if (step.id === 'cpu' && !pc()?.fits) {
        pc()?.refuse('cpu');
        return oops('Stop, do not push! The golden triangles have to be in the same corner. Turn the chip.', 10);
      }
      setNote('');
      setPhase('busy');
      pc()?.targets(null);
      if (step.id === 'ram') {
        sound.key();
        const second = slots.length > 0;
        await pc()?.put(second ? 'ram2' : 'ram1', id);
        if (!alive.current) return;
        haptic(25);
        setSlots([...slots, id]);
        if (!second) {
          pc()?.hold('ram2');
          pc()?.targets((['slot1', 'slot2', 'slot3', 'slot4'] as SpotId[]).filter((x) => x !== id));
          sound.stamp();
          return setPhase('place');
        }
      } else if (step.part) await pc()?.put(step.part);
      else if (step.wire && step.id !== 'start') await pc()?.plug(step.wire, true);
      if (alive.current) void complete(step);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase, step, slots, done, alone, seconds, penalty],
  );
  useEffect(() => {
    stage.onPc = (hit) => hit.spot && void spot(hit.spot);
    return () => void (stage.onPc = null);
  }, [spot]);

  const choose = async (o: NonNullable<BuildStep['ask']>['options'][number]) => {
    if (phase === 'busy') return;
    if (!o.ok) return oops(o.why, 10);
    setNote('');
    setPhase('busy');
    if (step.id === 'paste') await pc()?.put('paste');
    else stage.world?.shake(0.05);
    if (alive.current) void complete(step);
  };
  const carryOn = () => {
    const s = BUILD.find((x) => !done.includes(x.id))!;
    sound.key();
    setStep(s);
    setPhase('take');
    look(s.id === 'board' ? 'board' : s.view);
    // Questions and the last switch have nothing to choose from.
    if (s.ask) setPhase('place');
    if (s.id === 'start') take(s);
  };
  useEffect(() => {
    if (!alone && done.length === 0) setPhase('place');
  }, [alone, done.length]);

  const total = seconds + penalty;
  if (phase === 'end')
    return (
      <main className="build">
        <Top k={1} alone={alone} total={total} />
        <Panel id="end">
          <h2>It is alive!</h2>
          <Says>{stepById('start').why}</Says>
          {alone && (
            <p>
              <b>{clock(total)}</b>
              {penalty > 0 && `, with ${penalty} seconds for mistakes`}
            </p>
          )}
          <Coins n={coins} plus />
          <div className="stack">
            <Key look="go" wide onClick={() => (sound.punch(), go('build', alone ? `case:${BROKEN[0]!.id}` : 'alone'))}>
              {alone ? 'Now repair one' : 'Now from memory, on time'}
            </Key>
            <Key wide onClick={() => (sound.key(), go('lab'))}>
              Back to the lab
            </Key>
          </div>
        </Panel>
      </main>
    );

  const holding = phase === 'place' || phase === 'busy';
  const answers = step.ask ? shuffled(step) : [];
  return (
    <main className="build">
      <Top k={done.length / BUILD.length} alone={alone} total={total} />
      <Panel id={`${step.id}-${phase === 'busy' ? 'place' : phase}`}>
        {!alone && phase === 'take' && next && (
          <>
            {note ? (
              <Says key={note} tone="no">
                {note}
              </Says>
            ) : (
              <Says>{next.take}</Says>
            )}
            <Offer list={offer} onTake={take} />
          </>
        )}
        {alone && phase === 'take' && (
          <>
            {note ? (
              <Says key={note} tone="no">
                {note}
              </Says>
            ) : (
              <h2>{done.length ? 'What is next?' : 'From an empty table. Go!'}</h2>
            )}
            <Offer list={offer} onTake={take} small />
          </>
        )}
        {holding && step.ask && (
          <>
            {note ? (
              <Says key={note} tone="no">
                {note}
              </Says>
            ) : (
              !alone && <Says>{step.take}</Says>
            )}
            <h2>{step.ask.q}</h2>
            <div className="options">
              {answers.map((o) => (
                <button key={o.text} type="button" className="option" onClick={() => void choose(o)}>
                  {o.text}
                </button>
              ))}
            </div>
          </>
        )}
        {holding && !step.ask && (
          <>
            <h2>{step.name}</h2>
            {!alone && <p>{step.where}</p>}
            {alone && <p className="quiet">Tap the right place up there.</p>}
            <div className="row">
              {step.id === 'cpu' && (
                <Key icon="updates" onClick={() => (sound.key(), haptic(10), setNote(''), pc()?.turn())}>
                  Turn it
                </Key>
              )}
              {alone && step.id !== 'start' && !slots.length && <Key onClick={drop}>Put it back</Key>}
            </div>
          </>
        )}
        {phase === 'in' && (
          <>
            <h2>{step.id === 'touch' ? 'Grounded' : step.id === 'paste' ? 'Just right' : `${step.name}: in`}</h2>
            <Says>{step.why}</Says>
            <Key look="go" wide onClick={carryOn}>
              Go on
            </Key>
          </>
        )}
        {note && holding && !step.ask && (
          <Says key={note} tone="no">
            {note}
          </Says>
        )}
      </Panel>
    </main>
  );
}

function Offer({ list, onTake, small }: { list: BuildStep[]; onTake: (s: BuildStep) => void; small?: boolean }) {
  return (
    <div className={small ? 'part-keys small' : 'part-keys'}>
      {list.map((s) => (
        <button key={s.id} type="button" onClick={() => onTake(s)}>
          {s.name}
        </button>
      ))}
    </div>
  );
}

function Top({ k, alone, total }: { k: number; alone?: boolean; total?: number }) {
  return (
    <header className="player-top">
      <button type="button" className="round" aria-label="Back to the lab" onClick={() => (sound.key(), go('lab'))}>
        <Icon name="close" />
      </button>
      <Cable k={k} />
      {alone && <span className="timer mono">{clock(total ?? 0)}</span>}
    </header>
  );
}

/* ----------------------------------------------------------- repairing */

function Repair({ broken }: { broken: Broken }) {
  const [tested, setTested] = useState(false);
  const [part, setPart] = useState<Look | null>(null);
  const [seen, setSeen] = useState<Look[]>([]);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState('');
  const [coins, setCoins] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const { progress } = useApp();

  useEffect(() => {
    pc()?.arrange(ALL, 'inside');
    pc()?.damage(broken.defect);
    look('inside', 0.9);
    return () => {
      pc()?.mark(null);
      pc()?.damage(null);
    };
  }, [broken]);

  const test = () => {
    sound.switchOn();
    haptic(30);
    setTested(true);
    setPart(null);
    pc()?.mark(null);
    pc()?.screenOn(broken.power ? broken.screen : 'nosignal');
    pc()?.run(broken.power);
    look('final', 1);
    if (broken.id === 'black') for (const at of [0, 260, 520]) setTimeout(() => sound.bad(), 700 + at);
    if (broken.id === 'hot') setTimeout(() => pc()?.run(false), 3200);
  };
  const inspect = useCallback((id: Look) => {
    sound.key();
    haptic(12);
    setPart(id);
    setSeen((list) => (list.includes(id) ? list : [...list, id]));
    setNote('');
    pc()?.run(false);
    pc()?.screenOn(null);
    pc()?.mark(id === 'video' ? 'video' : id);
    look(id === 'video' ? 'back' : 'inside');
  }, []);
  useEffect(() => {
    stage.onPc = (hit) => {
      const id = hit.part === 'ram2' ? 'ram1' : hit.part;
      if (coins === null && !busy && id && id in LOOKS) inspect(id as Look);
    };
    return () => void (stage.onPc = null);
  }, [inspect, coins, busy]);

  const repair = async (how: Broken['fix']) => {
    if (!part || busy) return;
    const right = part === broken.look;
    if (!right || how !== broken.fix) {
      sound.bad();
      haptic([40, 50, 40]);
      setMisses((n) => n + 1);
      setNote(right ? (how === 'swap' ? 'You could buy a new one. But there is nothing wrong with it, it only does not sit where it should.' : 'You press it down. It sits perfectly, and nothing changes. It is simply empty.') : how === 'swap' ? 'A new part, half an hour, and the same trouble as before.' : 'You press it in. It was in already. Nothing changes.');
      return;
    }
    setBusy(true);
    setNote('');
    pc()?.damage(null);
    pc()?.mark(null);
    sound.stamp();
    haptic([20, 30, 50]);
    await new Promise((r) => setTimeout(r, 700));
    look('final', 1.2);
    pc()?.screenOn('hello');
    pc()?.run(true);
    sound.good();
    setCoins(finishBuild('case', broken.id));
    setBusy(false);
  };

  const at = BROKEN.indexOf(broken);
  const next = [...BROKEN.slice(at + 1), ...BROKEN.slice(0, at)].find((b) => !progress.builds.cases.includes(b.id));

  if (coins !== null)
    return (
      <main className="build">
        <Top k={1} />
        <Panel id="end">
          <h2>{broken.who} can work again</h2>
          <Stars value={Math.max(1, 3 - misses)} of={3} size={34} />
          <Says>{broken.after}</Says>
          <Coins n={coins} plus />
          <div className="stack">
            {next && (
              <Key look="go" wide onClick={() => (sound.punch(), go('build', `case:${next.id}`))}>
                Next: {next.title}
              </Key>
            )}
            <Key wide onClick={() => (sound.key(), go('lab'))}>
              Back to the lab
            </Key>
          </div>
        </Panel>
      </main>
    );
  return (
    <main className="build">
      <Top k={tested ? 0.3 + Math.min(0.5, seen.length * 0.1) : 0.1} />
      <Panel id={part ?? (tested ? 'tested' : 'start')}>
        {!part && !tested && (
          <>
            <h2>{broken.title}</h2>
            <p className="caller">
              <b>{broken.who}:</b> {'\u201c'}
              {broken.says}
              {'\u201d'}
            </p>
            <Key look="go" wide icon="power" onClick={test}>
              Press the button and look
            </Key>
          </>
        )}
        {!part && tested && (
          <>
            <h2>{broken.test}</h2>
            <p>You pull the plug and open the case. What do you look at? Tap it in the PC, or here.</p>
          </>
        )}
        {part && (
          <>
            <h2>{LOOKS[part].name}</h2>
            <p>{part === broken.look ? broken.see : LOOKS[part].ok}</p>
            <div className="row even">
              <Key icon="hammer" disabled={busy} onClick={() => void repair('push')}>
                {part === 'video' ? 'Plug it in elsewhere' : 'Push it in properly'}
              </Key>
              <Key icon="bag" disabled={busy} onClick={() => void repair('swap')}>
                Put in a new one
              </Key>
            </div>
          </>
        )}
        {note && (
          <Says key={note + misses} tone="no">
            {note}
          </Says>
        )}
        {tested && (
          <div className="part-keys small looks">
            {(Object.keys(LOOKS) as Look[]).map((id) => (
              <button key={id} type="button" aria-pressed={part === id} className={seen.includes(id) ? 'seen' : ''} onClick={() => inspect(id)}>
                {LOOKS[id].name}
              </button>
            ))}
          </div>
        )}
        {tested && (
          <button type="button" className="text-link" onClick={test}>
            What did it do again?
          </button>
        )}
      </Panel>
    </main>
  );
}
