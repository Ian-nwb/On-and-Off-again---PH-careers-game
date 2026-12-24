'use client';

import { useEffect } from 'react';
import { activeTicket, init, useApp } from '../game/store';
import { Stage } from './Stage';
import { Contract } from './screens/Contract';
import { Home } from './screens/Home';
import { Interview } from './screens/Interview';
import { Leaderboard } from './screens/Leaderboard';
import { Queue } from './screens/Queue';
import { Review } from './screens/Review';
import { Runbook } from './screens/Runbook';
import { Title } from './screens/Title';
import { Workspace } from './screens/Workspace';
import { BadgeSheet } from './sheets/Badge';
import { Log } from './sheets/Log';
import { Menu } from './sheets/Menu';
import { Slip } from './sheets/Slip';
import { TicketSheet } from './sheets/TicketSheet';
import { WrapUp } from './sheets/WrapUp';
import { Tip } from './Mags';
import { useBack } from './back';
import { coach } from './coach';

export function Game() {
  const app = useApp();
  useEffect(init, []);
  useBack();

  const { shift, sheet, screen } = app;
  const active = activeTicket(shift);
  const about = sheet && 'id' in sheet ? shift?.tickets.find((t) => t.id === sheet.id) : null;
  const tip = sheet?.kind === 'ticket' ? coach(app) : null;

  return (
    <div className={`app s-${screen}`}>
      <Stage />
      <div className={`ui${sheet?.kind === 'slip' ? ' gone' : ''}`} inert={!!sheet}>
        {screen === 'title' && <Title />}
        {screen === 'home' && <Home />}
        {screen === 'shift' && shift && (active ? <Workspace shift={shift} ticket={active} /> : <Queue shift={shift} />)}
        {screen === 'review' && app.summary && <Review summary={app.summary} />}
        {screen === 'contract' && <Contract />}
        {screen === 'runbook' && <Runbook />}
        {screen === 'interview' && <Interview />}
        {screen === 'board' && <Leaderboard />}
      </div>

      {sheet?.kind === 'ticket' && about && shift && <TicketSheet shift={shift} ticket={about} />}
      {sheet?.kind === 'slip' && about && shift && <Slip shift={shift} ticket={about} />}
      {sheet?.kind === 'wrap' && active && <WrapUp ticket={active} />}
      {sheet?.kind === 'log' && active && <Log ticket={active} />}
      {sheet?.kind === 'menu' && <Menu />}
      {sheet?.kind === 'badge' && <BadgeSheet />}
      {tip && (
        <div className="over-sheet">
          <Tip text={tip} />
        </div>
      )}

      <div className="toasts" aria-live="polite">
        {app.toasts.map((t) => (
          <div key={t.key} className={`toast ${t.tone}`}>
            <b>{t.title}</b>
            {t.text && <span>{t.text}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
