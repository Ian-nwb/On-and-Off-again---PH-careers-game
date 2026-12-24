'use client';

import { useEffect, useState } from 'react';
import { ApiError, type Board, type BoardRow, fetchBoard } from '../../game/api';
import { careerPoints, currentWeek, rankAt } from '../../game/career';
import { dailyId, daysOf } from '../../game/content/shifts';
import { go, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon } from '../icons';

const n = (x: number) => x.toLocaleString('en-US');

function Row({ row, career, gap }: { row: BoardRow; career: boolean; gap?: boolean }) {
  return (
    <li className={`${row.you ? 'you' : ''}${gap ? ' gap' : ''}`}>
      <span className="mono">{row.rank}</span>
      <b>{row.initials}</b>
      <small>{career ? rankAt(row.points).title : `No. ${row.employee}`}</small>
      <span className="mono">{n(row.points)}</span>
    </li>
  );
}

export function Leaderboard() {
  const { progress } = useApp();
  const today = dailyId(new Date());
  const [shift, setShift] = useState<string>(progress.best[today] ? today : 'career');
  const [week, setWeek] = useState(() => currentWeek(progress));
  const [state, setState] = useState<{ board?: Board; error?: string }>({});
  const career = shift === 'career';
  const days = daysOf(week);
  const byDay = !career && shift !== today;

  useEffect(() => {
    let live = true;
    setState({});
    fetchBoard(shift, progress.player)
      .then((board) => live && setState({ board }))
      .catch((e: unknown) => live && setState({ error: e instanceof ApiError ? e.message : 'The scoreboard did not answer. Try again in a minute.' }));
    return () => {
      live = false;
    };
  }, [shift, progress.player]);

  const mine = career ? careerPoints(progress) : progress.best[shift]?.points;
  const { board, error } = state;
  const open = (id: string) => () => (sound.key(), setShift(id));
  const turn = (to: number) => {
    sound.key();
    setWeek(to);
    setShift(daysOf(to)[0]!.shift);
  };

  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('home'))}>
          <Icon name="back" />
        </button>
        <h1>Scores</h1>
      </header>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={shift === today} onClick={open(today)}>
          Today
        </button>
        <button type="button" role="tab" aria-selected={career} onClick={open('career')}>
          Career
        </button>
        <button type="button" role="tab" aria-selected={byDay} onClick={open(days[0]!.shift)}>
          By day
        </button>
      </div>
      <div className="page-body">
        {byDay && (
          <div className="week-bar">
            <div className="weeks">
              <button type="button" aria-label="Previous week" disabled={week <= 1} onClick={() => turn(week - 1)}>
                <Icon name="back" size={18} />
              </button>
              <h2>Week {week}</h2>
              <button type="button" aria-label="Next week" className="fwd" disabled={week >= currentWeek(progress)} onClick={() => turn(week + 1)}>
                <Icon name="back" size={18} />
              </button>
            </div>
            <div className="mini-days">
              {days.map((d) => (
                <button key={d.id} type="button" aria-pressed={shift === d.shift} aria-label={d.title} onClick={open(d.shift)}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {!!mine && (
          <p className="lead">
            {career ? 'Your career points' : 'Your best'}: <b>{n(mine)}</b>
          </p>
        )}
        {error && <p className="note">{error}</p>}
        {!error && !board && <p className="quiet">Loading the scoreboard.</p>}
        {board && board.rows.length === 0 && <p className="note">Nobody has sent a score for this one yet. Finish it and be the first.</p>}
        {board && board.rows.length > 0 && (
          <ol className="board">
            {board.rows.map((r) => (
              <Row key={r.employee} row={r} career={career} />
            ))}
            {board.you && !board.rows.some((r) => r.you) && <Row row={board.you} career={career} gap />}
          </ol>
        )}
        {career && <p className="quiet">The best run of every shift, added up. Only runs that were sent in count.</p>}
      </div>
    </main>
  );
}
