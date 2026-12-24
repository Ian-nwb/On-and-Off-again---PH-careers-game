import { useEffect, useRef } from 'react';
import { careerMeta } from '../careers';
import { speakerOf } from '../careers/cast';
import { isCareer } from '../careers/meta';
import { RANKS, careerPoints, rankAt } from '../game/career';
import { PEOPLE } from '../game/content/people';
import { ticketById } from '../game/content/tickets';
import type { PersonId, Shift, Ticket } from '../game/engine/types';
import { stage } from '../game/stage';
import { type AppState, type Screen, activeTicket, flip, getState, isOpen, openTicket, set, useApp } from '../game/store';
import type { CenterId } from '../world/center';
import type { FaceId } from '../world/people';
import type { PersonView, View } from '../world/world';
import { insets } from './bars';

const WIDE = 900;
/** Width of the control panel on large screens. */
export const PANEL = 480;

function faceOf(t: Ticket): FaceId {
  if (t.result) return ([0, 0, 1, 2, 3, 4] as const)[t.result.stars]!;
  if (t.tested === 'pass') return 4;
  if (t.mood < 34) return 0;
  if (t.mood < 54) return 1;
  const def = ticketById(t.id);
  if (def.major && !def.fixed(t.world)) return 5;
  if (t.status === 'new') return t.mood > 60 ? 5 : 1;
  return t.mood > 82 ? 3 : 2;
}

function peopleOf(s: Shift | null): Partial<Record<PersonId, PersonView>> {
  const out: Partial<Record<PersonId, PersonView>> = {};
  if (!s) return out;
  for (const t of s.tickets) {
    const def = ticketById(t.id);
    const open = isOpen(t);
    // An older ticket from the same person must not hide the one that is open.
    if (!open && out[def.who]?.badge) continue;
    const met = t.verified === 'strong' || t.verified === 'fail';
    // Somebody using a name should not make the real person look worried.
    const stranger = (!!def.unseen || !!def.impostor) && !met;
    const fixed = def.fixed(t.world);
    out[def.who] = {
      face: stranger ? 2 : def.impostor ? (open ? 1 : 3) : faceOf(t),
      badge: !open || t.parent || (def.unseen && !met) ? null : t.waiting ? 'wait' : t.triage ? t.triage.priority : 'new',
      calling: open && t.touchedAt === null && !stranger,
      atCounter: def.channel === 'walkup' && open,
      screen: !open || fixed || stranger ? 'ok' : t.id === 'bitlocker' ? 'blue' : t.world.dev.reach === 'none' ? 'off' : 'bad',
    };
  }
  return out;
}

const CLASS: Screen[] = ['course', 'lesson', 'test', 'cards', 'glossary', 'runbook', 'interview', 'cheats', 'tesda'];
const DEN: Screen[] = ['you', 'stickers', 'ready', 'shop'];
const LAB: Screen[] = ['lab', 'console', 'build', 'game'];

function viewOf(a: AppState): View {
  if (a.screen === 'title') return { kind: a.power === 'on' ? 'hello' : 'title' };
  if (a.screen === 'learn' || a.screen === 'course') return { kind: 'class', frame: 'hub' };
  if (CLASS.includes(a.screen)) return { kind: 'class', frame: 'lesson' };
  if (DEN.includes(a.screen)) return { kind: 'den', close: a.screen === 'shop' };
  if (a.screen === 'careers') {
    const id = a.param && isCareer(a.param) ? a.param : a.progress.career;
    return id === 'support' ? { kind: 'home' } : { kind: 'floor', id: id as CenterId, frame: 'pick' };
  }
  if (a.screen === 'job' && a.onCall) return { kind: 'guest', frame: 'small' };
  if (a.progress.career !== 'support') {
    const id = a.progress.career as CenterId;
    if (a.screen === 'dayend' || a.screen === 'offer') return { kind: 'floor', id, frame: 'review' };
    if (a.screen === 'work') return { kind: 'floor', id, frame: a.splash ? 'splash' : 'work' };
    if (a.screen === 'job') return { kind: 'floor', id, frame: 'work' };
    if (a.screen === 'home' || a.screen === 'lab') return { kind: 'floor', id, frame: 'home' };
  }
  if (LAB.includes(a.screen)) return { kind: 'pc' };
  if (a.screen === 'review' || a.screen === 'contract') return { kind: 'review' };
  if (a.screen !== 'shift') return { kind: 'home' };
  const t = activeTicket(a.shift);
  if (a.screen === 'shift' && t) {
    if (a.tool === 'bench' && t.world.bench) return { kind: 'bench' };
    const def = ticketById(t.id);
    const frame = a.tool === 'talk' || t.waiting ? 'full' : 'small';
    // You only get to see an unknown caller once you know who it is.
    if (def.unseen && t.verified !== 'strong' && t.verified !== 'fail') return { kind: 'line', frame };
    return { kind: 'person', id: def.who, frame };
  }
  if (a.screen === 'shift' && a.sheet?.kind === 'slip') return { kind: 'person', id: ticketById(a.sheet.id).who, frame: 'slip' };
  return a.intro ? { kind: 'tower', high: true } : { kind: 'tower' };
}

/** Some screens cover everything, so there is nothing to draw behind them. */
const covered = (a: AppState) => a.screen === 'console' || a.screen === 'game' || (a.screen === 'job' && !a.onCall && window.innerWidth < WIDE);

/** The 3D canvas, plus the glue that keeps it in step with the game state. */
export function Stage() {
  const app = useApp();
  const canvas = useRef<HTMLCanvasElement>(null);
  const hitbox = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLElement>(null);
  const lastView = useRef('');

  useEffect(() => {
    let dead = false;
    let cleanup = () => {};
    void (async () => {
      // Labels are painted into textures, so the display font has to be there first.
      await Promise.race([document.fonts?.load('48px "Bagel Fat One"', 'P1!') ?? Promise.resolve([]), new Promise((r) => setTimeout(r, 2500))]);
      const { World } = await import('../world/world');
      if (dead || !canvas.current) return;
      const root = document.documentElement;
      let world: InstanceType<typeof World>;
      try {
        world = new World(canvas.current, {
          pickPerson: (id) => {
            const t = getState().shift?.tickets.find((x) => isOpen(x) && !x.parent && ticketById(x.id).who === id);
            if (t) openTicket(t.id);
          },
          pickPort: (port) => set({ bench: { ...getState().bench, port } }),
          pickCable: (cable) => set({ bench: { cable, port: null } }),
          pickPc: (hit) => stage.onPc?.(hit),
          insets,
          sky: (hex, dark) => {
            root.style.setProperty('--sky', hex);
            root.dataset.sky = dark ? 'dark' : 'light';
            document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hex);
          },
        });
      } catch {
        // No WebGL: every screen also works without the tower behind it.
        root.dataset.flat = 'true';
        set({ tick: getState().tick + 1 });
        return;
      }
      stage.world = world;
      world.setLight(getState().progress.settings.light);
      const fit = () => world.resize(window.innerWidth, window.innerHeight, window.innerWidth >= WIDE ? PANEL : 0);
      fit();
      if (getState().screen === 'title') world.freeze(true);
      world.start();
      const visibility = () => (document.hidden || covered(getState()) ? world.stop() : world.start());
      window.addEventListener('resize', fit);
      // Android says a moment later how much of the screen is behind the clock.
      const later = new ResizeObserver(fit);
      if (bars.current) later.observe(bars.current);
      document.addEventListener('visibilitychange', visibility);
      cleanup = () => {
        window.removeEventListener('resize', fit);
        later.disconnect();
        document.removeEventListener('visibilitychange', visibility);
        world.dispose();
        stage.world = null;
      };
      root.dataset.ready = 'true';
      set({ tick: getState().tick + 1 });
    })();
    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    const world = stage.world;
    if (!world) return;
    const s = app.shift;
    if (app.power === 'on') world.setPeople(peopleOf(s));
    world.setClock(s ? s.clock : 555, s ? Math.min(2.2, 0.5 + (s.fx.some((f) => f.k === 'jump') ? 1.4 : 0)) : 0.8);
    const down = !s || s.over ? undefined : s.tickets.find((t) => isOpen(t) && (t.world.flags.storm === true || t.world.flags.dark === true));
    const floor = down ? PEOPLE[ticketById(down.id).who].floor : null;
    world.setOutage(down && floor && floor !== 'remote' ? { floor, storm: down.world.flags.storm === true } : null);
    world.setPresents(RANKS.indexOf(rankAt(careerPoints(app.progress))));
    world.setDecor(app.progress.placed);
    if (covered(app)) world.stop();
    else if (!document.hidden) world.start();
    const t = activeTicket(s);
    world.setBench(t?.world.bench ?? null);
    world.highlightCable(app.bench.cable);
    const { career } = app.progress;
    world.classroom.setTeacher(career === 'support' ? 'mags' : careerMeta(career).mentor, career === 'support' ? undefined : speakerOf(careerMeta(career).mentor).look);
    if (app.day) world.setClock(app.day.run.clock % 1440, 1.4);
    const view = viewOf(app);
    const key = JSON.stringify(view);
    if (key !== lastView.current) {
      const first = lastView.current === '';
      lastView.current = key;
      world.setView(view, first ? 0 : view.kind === 'person' && view.frame === 'small' ? 0.45 : 1.1);
    }
  }, [app]);

  /* Taps, drags and the title switch all start on this transparent layer. */
  useEffect(() => {
    const el = hitbox.current;
    if (!el) return;
    let start: { x: number; y: number; moved: number } | null = null;
    const down = (e: PointerEvent) => {
      start = { x: e.clientX, y: e.clientY, moved: 0 };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start.moved += Math.abs(dx) + Math.abs(dy);
      start.x = e.clientX;
      start.y = e.clientY;
      if (start.moved > 8 && getState().screen !== 'title') stage.world?.orbit(dx, dy);
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const tapped = start.moved <= 8;
      start = null;
      if (tapped) {
        if (getState().screen === 'title') void flip();
        else stage.world?.tap(e.clientX, e.clientY);
      } else stage.world?.release();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', () => (start = null));
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <i ref={bars} className="bars" aria-hidden="true" />
      <div ref={hitbox} className="hitbox" aria-hidden="true" />
    </>
  );
}
