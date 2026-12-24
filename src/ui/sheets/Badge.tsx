'use client';

import { RANKS, careerPoints, nextRank, rankAt } from '../../game/career';
import { set, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Badge } from '../Badge';
import { Key, SheetFrame } from '../bits';

const n = (x: number) => x.toLocaleString('en-US');

/** Who you are now, and what the people above you do all day. */
export function BadgeSheet() {
  const { progress } = useApp();
  const points = careerPoints(progress);
  const rank = rankAt(points);
  const next = nextRank(points);
  const close = () => (sound.key(), set({ sheet: null }));
  return (
    <SheetFrame title="Your badge" onClose={close} tall>
      <Badge rank={rank} />
      <h2>{rank.title}</h2>
      <p>
        {rank.line} {next ? `${n(next.at - points)} points to ${next.title}.` : 'There is nobody above you, except everybody with a printer.'}
      </p>
      <p className="quiet">Career points are the best run of every shift, added up. Playing a day again only counts if you beat yourself.</p>
      <ol className="ladder">
        {[...RANKS].reverse().map((r) => (
          <li key={r.id} className={r.id === rank.id ? 'now' : points >= r.at ? 'done' : ''} aria-current={r.id === rank.id ? 'step' : undefined}>
            <b>{r.title}</b>
            <span className="mono">{n(r.at)}</span>
            <small>{r.real}</small>
          </li>
        ))}
      </ol>
      <div className="stick">
        <Key look="go" wide onClick={close}>
          Back to the time card
        </Key>
      </div>
    </SheetFrame>
  );
}
