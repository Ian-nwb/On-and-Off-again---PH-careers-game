import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../audio/sound';
import { type AppState, GUIDE, TOUR, activeTicket, endTour, go, haptic, set, startTour, tourCall, useApp } from '../game/store';
import { insets } from './bars';
import { Key } from './bits';
import { careerMeta } from '../careers';
import { speakerOf } from '../careers/cast';
import { school } from '../school';
import { examId } from '../school/exams';
import { MentorFace } from './Face';
import { MagsFace } from './Mags';

interface Stop {
  /** What lights up. Several names: the first one that is on the screen right now. */
  on?: string;
  say: string;
  /** A key to go on, for things that are only shown. */
  next?: () => void;
  /** You may look around freely, nothing is locked. */
  loose?: boolean;
  /** Mags stays below, because the answer above is worth reading. */
  low?: boolean;
}

/** The first call, step by step. It only depends on where the call is, so nobody can get lost. */
function duringCall(app: AppState): Stop[] {
  const t = activeTicket(app.shift);
  if (app.sheet?.kind === 'slip') return [{ on: 'bye', say: 'Your receipt. It shows what went well, and at the bottom what you can use in a real job. Scroll through it, and then say goodbye.', loose: true }];
  if (app.sheet?.kind === 'wrap')
    return [
      { on: 'close', say: 'That note helps the next person. Close it.' },
      { on: 'notes', say: 'What was it, what did you do, does it work? Choose the note that answers all three.' },
      { on: 'solved', say: 'She has her picture back, so it is solved.' },
    ];
  if (app.sheet?.kind === 'ticket')
    return [
      { on: 'pickup', say: 'Stamped. From now on the clock runs. Pick up the phone.' },
      { on: 'matrix', say: 'First you decide how urgent it is. How many people have the problem? And can they still work? Tap the square where both answers meet.' },
    ];
  if (app.sheet) return [];
  if (!t) return [{ on: 'card', say: 'The phone rings. This is a ticket, and that is Fe from the front desk. Tap it.' }];
  if (t.tested === 'pass') return [{ on: 'finish', say: 'It works. Now comes the part that everybody forgets: writing it down.' }];
  if (t.world.flags.plugged) return [{ on: 'test', say: 'Sounds good. But never believe it, always check. Let her try it.' }];
  if (t.asked.includes('changed')) return [{ on: 'ask-cable', low: true, say: 'She cleaned behind the screen. So what could be loose back there?' }];
  if (t.asked.includes('light')) return [{ on: 'ask-changed', low: true, say: 'Orange means: I have power, but nobody sends me a picture. Now the best question in this job. What happened just before?' }];
  return [{ on: 'ask-light', low: true, say: 'Ask first, repair later. Start with something that she can see.' }];
}

function stopsFor(app: AppState): Stop[] {
  const to = (guide: number, screen: 'home' | 'learn' | 'lab' | 'you') => () => {
    sound.key();
    go(screen);
    set({ guide });
  };
  const down = app.progress.career === 'support';
  switch (app.guide) {
    case GUIDE.call:
      return app.shift?.shift === TOUR ? duringCall(app) : [];
    case GUIDE.desk:
      return [{ on: 'tab-home', say: down ? 'That was your first ticket, and it was a good one. This is your desk. A shift is a few tickets like that, and every week they get trickier.' : 'This is your desk. You clock in, a few jobs land in front of you, and you do them. Every week they get a bit trickier. The key above the time card takes you to other careers.', next: to(GUIDE.learn, 'learn') }];
    case GUIDE.learn:
      return [{ on: 'tab-learn', say: 'In here I teach you everything, from "What is a computer?" to the job interview. Five minutes a day are enough.', next: to(GUIDE.lab, 'lab') }];
    case GUIDE.lab:
      return [{ on: 'tab-lab', say: down ? 'The lab. A PC that you may break as often as you like, one that you build yourself, and the breakroom with quick games.' : 'The lab. The same work as on a real day, but without a clock, and with somebody who helps. The breakroom is in there too, with quick games.', next: to(GUIDE.you, 'you') }];
    case GUIDE.you:
      return [{ on: 'tab-you', say: down ? 'And this is you. How close you are to a real job, your stickers, and what you did to my basement.' : 'And this is you. How close you are to a real job, your certificates and your stickers.', next: to(GUIDE.choice, 'home') }];
    default:
      return [];
  }
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const PAD = 7;

/** Mags shows you around: one thing is lit, everything else has to wait. */
export function Guide() {
  const app = useApp();
  if (app.welcome && app.screen !== 'careers') return <Welcome />;
  if (app.guide === null) return null;
  if (app.guide === GUIDE.hello) return <Hello />;
  if (app.guide === GUIDE.choice) return <Choice />;
  return <Light key={app.guide} />;
}

function Light() {
  const app = useApp();
  const stops = stopsFor(app);
  const now = useRef(stops);
  now.current = stops;
  const [found, setFound] = useState<{ stop: Stop; box: Box | null } | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(120);

  /* Things move, sheets slide in, lists scroll. So look again all the time. */
  useLayoutEffect(() => {
    let last = '';
    const look = () => {
      let stop: Stop | undefined;
      let el: HTMLElement | null = null;
      for (const s of now.current) {
        el = s.on ? document.querySelector<HTMLElement>(`[data-guide="${s.on}"]:not(:disabled)`) : null;
        if (el || !s.on) {
          stop = s;
          break;
        }
      }
      if (!stop) {
        if (last) setFound(null);
        last = '';
        return;
      }
      const r = el?.getBoundingClientRect();
      const [top, bottom] = insets();
      if (el && r && (r.top < 70 + top || r.bottom > innerHeight - bottom - 8) && !stop.loose) el.scrollIntoView({ block: r.height > innerHeight * 0.5 ? 'end' : 'center' });
      const box = r && r.width ? { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 } : null;
      const key = `${stop.say}|${box ? [box.x, box.y, box.w, box.h].map(Math.round).join() : ''}`;
      if (key === last) return;
      last = key;
      setFound({ stop, box });
    };
    look();
    const t = setInterval(look, 90);
    return () => clearInterval(t);
  }, []);

  const say = found?.stop.say;
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!el) return;
    setTall(el.offsetHeight);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.fromTo(el, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' });
    return () => void t.kill();
  }, [say]);
  if (!found) return null;
  const { stop, box } = found;

  const [vw, vh] = [window.innerWidth, window.innerHeight];
  const [clock, buttons] = insets();
  const above = box ? box.y - clock : 0;
  const below = vh - buttons - (box ? box.y + box.h : 0);
  const under = !box || ((stop.low || below > above) && below > tall + 24);
  // No room on either side: then it sits at the top, where the least is going on.
  const top = !box ? vh * 0.3 : under ? box.y + box.h + 14 : above > tall + 24 ? box.y - tall - 14 : clock + 12;
  const nudge = () => {
    sound.bad();
    haptic(25);
    if (bubble.current) gsap.fromTo(bubble.current, { x: -7 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.6, 0.25)' });
  };
  const wall = (style: React.CSSProperties) => <i className="guide-wall" style={style} onClick={nudge} />;

  return (
    <div className={`guide${stop.loose ? ' loose' : ''}`} role="dialog" aria-label="A short tour">
      {box && !stop.loose && (
        <>
          <div className="guide-hole" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />
          {wall({ left: 0, top: 0, width: vw, height: Math.max(0, box.y) })}
          {wall({ left: 0, top: box.y + box.h, width: vw, bottom: 0 })}
          {wall({ left: 0, top: box.y, width: Math.max(0, box.x), height: box.h })}
          {wall({ left: box.x + box.w, top: box.y, right: 0, height: box.h })}
          {stop.next && wall({ left: box.x, top: box.y, width: box.w, height: box.h })}
        </>
      )}
      <div ref={bubble} className="guide-bubble" style={{ top: Math.max(clock + 12, Math.min(vh - buttons - tall - 12, top)) }}>
        <MentorFace size={44} />
        <div>
          <p>{stop.say}</p>
          <div className="guide-row">
            <button type="button" className="text-link" onClick={() => (sound.key(), endTour(false))}>
              Skip the tour
            </button>
            {stop.next && (
              <Key look="go" onClick={stop.next}>
                Go on
              </Key>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.from(ref.current, { y: 60, rotate: -3, opacity: 0, duration: 0.5, ease: 'back.out(1.5)', delay: 0.25 });
    return () => void t.revert();
  }, []);
  return (
    <div className="guide" role="dialog" aria-label="Welcome">
      <i className="guide-wall dim" style={{ inset: 0 }} />
      <div ref={ref} className="guide-card">
        {children}
      </div>
    </div>
  );
}

function Hello() {
  const { progress } = useApp();
  const old = Object.keys(progress.best).length > 0;
  return (
    <Card>
      <MagsFace size={76} />
      <h2>{old ? 'There you are again' : "Hi, I'm Mags"}</h2>
      <p>
        {old
          ? 'While you were away, we rebuilt half the place. There is a school now, a lab, and a breakroom. Give me two minutes, and I will show you around.'
          : 'I run the help desk down here, and you are the new one. You do not have to know anything yet. Give me two minutes, and I will show you how this works.'}
      </p>
      <Key look="go" wide onClick={() => (sound.punch(), tourCall())}>
        Show me
      </Key>
      <button type="button" className="text-link" onClick={() => (sound.key(), endTour(false))}>
        I will find my way
      </button>
    </Card>
  );
}

/** Three ways in: from the first lesson, with a test, or straight into work. */
function Ways({ then }: { then: () => void }) {
  const { progress } = useApp();
  const pick = (where: () => void) => () => {
    sound.punch();
    then();
    where();
  };
  const next = school().lessons.find((l) => !progress.lessons[l.id]) ?? school().lessons[0]!;
  const zero = next === school().lessons[0];
  return (
    <div className="stack">
      <Key look="go" wide icon="kb" onClick={pick(() => go('lesson', next.id))}>
        {zero ? 'From zero, with lesson one' : `With the lesson "${next.title}"`}
      </Key>
      <Key wide icon="shield" onClick={pick(() => go('test', examId('place')))}>
        I know a few things. Test me
      </Key>
      <Key wide icon="play" onClick={pick(() => go('home'))}>
        Straight to Monday
      </Key>
    </div>
  );
}

/** Your first minute on a new floor. */
function Welcome() {
  const { progress, pack } = useApp();
  const mentor = speakerOf(careerMeta(progress.career).mentor);
  if (!pack) return null;
  const close = () => set({ welcome: null });
  return (
    <Card>
      <MentorFace size={76} />
      <h2>Hi, I'm {mentor.first}</h2>
      {pack.hello.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {progress.toured ? (
        <Ways then={close} />
      ) : (
        <>
          <Key look="go" wide onClick={() => (sound.punch(), set({ welcome: null, guide: GUIDE.desk, screen: 'home' }))}>
            Show me around
          </Key>
          <button type="button" className="text-link" onClick={() => (sound.key(), close(), endTour(false))}>
            I will find my way
          </button>
        </>
      )}
    </Card>
  );
}

/** The last question: where do you stand? */
function Choice() {
  const { progress } = useApp();
  return (
    <Card>
      <MentorFace size={76} />
      <h2>So, where do we begin?</h2>
      <p>{progress.career === 'support' ? 'Be honest. Nobody is listening except me, and I once called the help desk because my monitor was off.' : 'Be honest. Everybody up here started with lesson one, including the ones who say they did not.'}</p>
      <Ways then={() => endTour(true)} />
      <button type="button" className="text-link" onClick={() => (sound.key(), startTour())}>
        Once more from the start, please
      </button>
    </Card>
  );
}
