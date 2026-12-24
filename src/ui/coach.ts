import { type AppState, activeTicket, isOpen } from '../game/store';

/** Mags looks over your shoulder on the first morning. After that you press the hint key. */
export function coach(app: AppState): string | null {
  const s = app.shift;
  if (!s || s.shift !== 'mon' || s.over) return null;
  const t = activeTicket(s);

  if (app.sheet?.kind === 'ticket') {
    const id = app.sheet.id;
    const x = s.tickets.find((y) => y.id === id);
    if (id !== 'slow-pc' || !x) return null;
    return x.triage
      ? "Stamped. That sets the clock on it. Now pick it up."
      : 'Two questions set the priority. How many people have the problem, and can they still work? Tap the square where the answers meet.';
  }
  if (app.sheet) return null;

  if (!t) {
    const open = s.tickets.filter((x) => isOpen(x) && !x.parent);
    if (open.length === 1 && open[0]!.id === 'slow-pc' && open[0]!.touchedAt === null) return "Morning! I'm Mags, I run this desk. That's Cora waving on the third floor. Tap her ticket.";
    if (open.some((x) => x.id === 'gerald' && !x.triage) && open.some((x) => x.id === 'no-signal')) return 'Two at once. Set both priorities, then decide who goes first. That choice is half the job.';
    return null;
  }

  if (t.id === 'slow-pc') {
    const { flags } = t.world;
    if (t.waiting) return s.tickets.some((x) => x.status === 'new') ? 'Never watch a loading bar. Go back to the queue and take the next one.' : 'It is restarting. Nobody else is waiting, so wait with her.';
    if (t.tested === 'pass') return 'She is happy. Close the ticket, and leave a note the next person can use.';
    if (flags.restarted) return "Looks good, but don't assume. Have her try it.";
    if (t.asked.length < 2) return 'Start with questions. People always leave out the interesting part.';
    if (!t.opened.includes('remote')) return 'Now see what the PC says. Go to PC, connect, and open Task Manager.';
    if (flags.unsaved) return 'Look at the up time. 47 days! She needs a restart, but have her save her work first. That is under Talk.';
    return 'Her work is safe. Go to PC, open Power, and restart it.';
  }
  if (t.id === 'locked-out') {
    if (t.tested !== 'no') return null;
    if (t.verified === 'none') return "Fe has worked here for 31 years. Check that it's really her anyway, before you touch an account.";
    if (t.verified === 'strong' && t.world.people[0]?.locked) return 'That is Fe. Now the Directory: is she locked out, or did she forget it? Those are different buttons.';
  }
  return null;
}
