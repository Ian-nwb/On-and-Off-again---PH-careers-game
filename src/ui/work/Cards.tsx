import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { type Board, inCol, newBoard, scoreBoard, sizeOf } from '../../work/board';
import type { Card } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { type ProgramProps, tapSound } from './kit';

/** A wall full of cards. Tap one, and it asks where it should go. */
export function Cards({ job, onDone }: ProgramProps<'board'>) {
  const [b, setB] = useState<Board>(() => newBoard(job));
  const [hand, setHand] = useState<string | null>(null);
  const [moved, setMoved] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<{ id: string; y: number } | null>(null);
  const { fill } = job;
  const into = fill ? inCol(job, b, fill.into) : [];
  const size = sizeOf(into);
  const rank = (c: Card) => job.cards.indexOf(c);

  useLayoutEffect(() => {
    // The card flies to its new place, so that the eye can follow it.
    const m = last.current;
    last.current = null;
    if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current?.querySelector(`[data-card="${m.id}"]`);
    if (el) gsap.fromTo(el, { y: m.y - el.getBoundingClientRect().top, scale: 1.04, zIndex: 3 }, { y: 0, scale: 1, zIndex: 'auto', duration: 0.34, ease: 'power3.out', clearProps: 'transform,zIndex' });
  }, [b]);
  const move = (id: string, col: string) => {
    if (b[id] === col) return setHand(null);
    tapSound();
    last.current = { id, y: root.current!.querySelector(`[data-card="${id}"]`)!.getBoundingClientRect().top };
    setB({ ...b, [id]: col });
    setHand(null);
    setMoved(moved + 1);
  };
  const tap = (c: Card) => {
    if (job.cols.length === 2) return move(c.id, job.cols.find((x) => x.id !== b[c.id])!.id);
    tapSound();
    setHand(hand === c.id ? null : c.id);
  };
  const over = !!fill && size > fill.limit;
  return (
    <div ref={root} className="program">
      {job.heard && (
        <ul className="heard">
          {job.heard.map(([who, text]) => (
            <li key={who + text}>
              <b>{who}</b> {text}
            </li>
          ))}
        </ul>
      )}
      {job.rules && (
        <ul className="points small-rules">
          {job.rules.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {fill && (
        <section className={`meter${over ? ' over' : ''}`} aria-live="polite">
          <p>
            <b>
              {size.toLocaleString('en-US')} of {fill.limit.toLocaleString('en-US')} {fill.unit[1]}
            </b>
            <span>
              {into.reduce((s, c) => s + (c.worth ?? 0), 0)} {fill.worth}
            </span>
          </p>
          <i aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.min(1, size / fill.limit)})` }} />
          </i>
        </section>
      )}
      <div className="wall">
        {job.cols.map((col) => {
          const list = inCol(job, b, col.id).sort((x, y) => rank(x) - rank(y));
          return (
            <section key={col.id} aria-label={col.name}>
              <h3>
                {col.name}
                <small className={col.max && list.length > col.max ? 'over' : ''}>{col.max ? `${list.length} of ${col.max}` : list.length}</small>
              </h3>
              <ul>
                {list.map((c) => (
                  <li key={c.id} data-card={c.id} className={hand === c.id ? 'open' : ''}>
                    <button type="button" className="wall-card" aria-expanded={job.cols.length > 2 ? hand === c.id : undefined} onClick={() => tap(c)}>
                      <span>
                        <b>{c.text}</b>
                        {(c.who || c.tag || c.needs) && <small>{[c.who, c.tag, c.needs?.length ? `needs "${c.needs.map((n) => job.cards.find((x) => x.id === n)!.text).join('", "')}"` : ''].filter(Boolean).join(', ')}</small>}
                      </span>
                      {c.size !== undefined && (
                        <span className="wall-size">
                          <b>{c.size.toLocaleString('en-US')}</b>
                          {c.worth !== undefined && fill && <small>{c.worth} {fill.worth}</small>}
                        </span>
                      )}
                    </button>
                    {hand === c.id && (
                      <div className="wall-move" role="group" aria-label={`Move "${c.text}"`}>
                        {job.cols
                          .filter((x) => x.id !== col.id)
                          .map((x) => (
                            <button key={x.id} type="button" onClick={() => move(c.id, x.id)}>
                              {x.name}
                            </button>
                          ))}
                      </div>
                    )}
                  </li>
                ))}
                {!list.length && <li className="nobody">Nothing here</li>}
              </ul>
            </section>
          );
        })}
      </div>
      {over && (
        <p className="landed no">
          <Icon name="alert" size={16} /> {(size - fill.limit).toLocaleString('en-US')} {size - fill.limit === 1 ? fill.unit[0] : fill.unit[1]} too many.
        </p>
      )}
      <Key look={moved && !over ? 'go' : 'plain'} wide disabled={!moved} onClick={() => onDone(scoreBoard(job, b))}>
        {fill ? 'That is the plan' : 'The board is up to date'}
      </Key>
    </div>
  );
}
