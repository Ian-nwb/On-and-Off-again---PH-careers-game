import { useEffect } from 'react';
import { today } from '../game/days';
import { type Screen, activeTicket, getState, init, useApp } from '../game/store';
import { Guide } from './Guide';
import { Tip } from './Mags';
import { Stage } from './Stage';
import { Tabs } from './Tabs';
import { useBack } from './back';
import { setBars } from './bars';
import { coach } from './coach';
import { plan } from './remind';
import { Build } from './screens/Build';
import { CareerLab } from './screens/CareerLab';
import { Careers } from './screens/Careers';
import { Cards } from './screens/Cards';
import { Cheats } from './screens/Cheats';
import { Console } from './screens/Console';
import { Contract } from './screens/Contract';
import { DayEnd } from './screens/DayEnd';
import { Glossary } from './screens/Glossary';
import { Home } from './screens/Home';
import { Interview } from './screens/Interview';
import { JobScreen } from './screens/Job';
import { Lab } from './screens/Lab';
import { Course, Learn } from './screens/Learn';
import { Lesson } from './screens/Lesson';
import { Offer } from './screens/Offer';
import { Play } from './screens/Play';
import { Queue } from './screens/Queue';
import { Ready } from './screens/Ready';
import { Review } from './screens/Review';
import { Runbook } from './screens/Runbook';
import { Shop } from './screens/Shop';
import { Stickers } from './screens/Stickers';
import { Tesda } from './screens/Tesda';
import { Test } from './screens/Test';
import { TimeCard } from './screens/TimeCard';
import { Title } from './screens/Title';
import { Work } from './screens/Work';
import { Workspace } from './screens/Workspace';
import { You } from './screens/You';
import { Backup } from './sheets/Backup';
import { BadgeSheet } from './sheets/Badge';
import { Log } from './sheets/Log';
import { Menu } from './sheets/Menu';
import { Paper } from './sheets/Paper';
import { Slip } from './sheets/Slip';
import { TicketSheet } from './sheets/TicketSheet';
import { WrapUp } from './sheets/WrapUp';

/** Screens that keep the bar with the four places. */
const WITH_TABS: Screen[] = ['home', 'learn', 'lab', 'you', 'course', 'shop'];

export function Game() {
  const app = useApp();
  useEffect(init, []);
  useBack();

  const { shift, sheet, screen, param, progress } = app;
  // Learned something today? Then the reminder for today is off, and the next ones are planned.
  const here = !!progress.days[today()];
  useEffect(() => {
    const wake = () => void (document.hidden || plan(getState().progress));
    wake();
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, [here]);

  const active = activeTicket(shift);
  const about = sheet && 'id' in sheet ? shift?.tickets.find((t) => t.id === sheet.id) : null;
  const tip = sheet?.kind === 'ticket' ? coach(app) : null;
  const tabs = WITH_TABS.includes(screen);
  const clock = shift?.clock ?? app.day?.run.clock;
  useEffect(() => {
    const full = screen === 'console' || (screen === 'game' && param !== 'crimp' && param !== 'words' && !param?.includes(':'));
    const night = ['home', 'shift', 'you', 'work', 'careers'].includes(screen) && document.documentElement.dataset.sky === 'dark';
    setBars(full || night, full || tabs);
  }, [screen, param, tabs, clock]);

  return (
    <div className={`app s-${screen}${tabs ? ' tabbed' : ''}`}>
      <Stage />
      <div className={`ui${sheet?.kind === 'slip' ? ' gone' : ''}`} inert={!!sheet}>
        {screen === 'title' && <Title />}
        {screen === 'careers' && <Careers />}
        {screen === 'home' && (app.pack ? <TimeCard /> : <Home />)}
        {screen === 'learn' && <Learn />}
        {screen === 'course' && <Course />}
        {screen === 'lesson' && <Lesson key={param} />}
        {screen === 'test' && <Test key={param} />}
        {screen === 'cards' && <Cards />}
        {screen === 'glossary' && <Glossary />}
        {screen === 'lab' && (app.pack ? <CareerLab /> : <Lab />)}
        {screen === 'console' && <Console key={param} />}
        {screen === 'build' && <Build />}
        {screen === 'game' && <Play key={param} />}
        {screen === 'you' && <You />}
        {screen === 'ready' && <Ready />}
        {screen === 'stickers' && <Stickers />}
        {screen === 'shop' && <Shop />}
        {screen === 'shift' && shift && (active ? <Workspace shift={shift} ticket={active} /> : <Queue shift={shift} />)}
        {screen === 'review' && app.summary && <Review summary={app.summary} />}
        {screen === 'contract' && <Contract />}
        {screen === 'runbook' && <Runbook />}
        {screen === 'tesda' && <Tesda />}
        {screen === 'cheats' && <Cheats />}
        {screen === 'work' && <Work />}
        {screen === 'job' && <JobScreen />}
        {screen === 'dayend' && app.dayEnd && <DayEnd sum={app.dayEnd} />}
        {screen === 'offer' && <Offer />}
        {screen === 'interview' && <Interview />}
      </div>
      {tabs && <Tabs />}

      {sheet?.kind === 'ticket' && about && shift && <TicketSheet shift={shift} ticket={about} />}
      {sheet?.kind === 'slip' && about && shift && <Slip shift={shift} ticket={about} />}
      {sheet?.kind === 'wrap' && active && <WrapUp ticket={active} />}
      {sheet?.kind === 'log' && active && <Log ticket={active} />}
      {sheet?.kind === 'menu' && <Menu />}
      {sheet?.kind === 'badge' && <BadgeSheet />}
      {sheet?.kind === 'backup' && <Backup />}
      {sheet?.kind === 'paper' && <Paper id={sheet.id} />}
      {tip && (
        <div className="over-sheet">
          <Tip text={tip} />
        </div>
      )}

      <Guide />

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
