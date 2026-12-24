'use client';

import { useState } from 'react';
import { FAMILIES, INCIDENTS } from '../../game/content/generated';
import { KB, KB_ORDER } from '../../game/content/kb';
import { TICKETS, ticketById } from '../../game/content/tickets';
import type { SkillId } from '../../game/engine/types';
import { go, startShift, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, Stars } from '../bits';
import { Icon } from '../icons';
import { ArticleView } from '../panels/Kb';

/** Named the way job ads name them. */
const SKILLS: Record<SkillId, { name: string; ad: string }> = {
  accounts: { name: 'Active Directory and Entra ID', ad: 'Unlocks, resets, groups, sign-in logs' },
  windows: { name: 'Windows 11 support', ad: 'Task Manager, services, drivers, BitLocker' },
  network: { name: 'TCP/IP, DNS, DHCP, VPN', ad: 'ipconfig, nslookup, wrong addresses, outages' },
  m365: { name: 'Microsoft 365', ad: 'Outlook and Teams' },
  hardware: { name: 'Hardware and printers', ad: 'Ports, cables, spoolers, batteries' },
  security: { name: 'Security awareness', ad: 'Caller checks, phishing, stolen accounts' },
  tickets: { name: 'Ticketing and SLAs', ad: 'Priorities, notes, deadlines' },
  people: { name: 'Customer service', ad: 'Staying kind when it is loud' },
};

interface Case {
  /** Key in the case book. */
  id: string;
  title: string;
  about: string;
  practise?: string;
}

const WRITTEN: Case[] = Object.values(TICKETS).map((t) => ({ id: t.id, title: t.debrief.title, about: t.subject, practise: t.id }));
const CHAPTERS: { name: string; cases: Case[] }[] = [
  { name: 'The first week', cases: [...new Map(WRITTEN.map((c) => [c.title, c])).values()] },
  ...FAMILIES.map((f) => ({ name: f.name, cases: f.causes.map((c) => ({ id: `${f.id}/${c.id}`, title: c.debrief.title, about: f.name })) })),
  { name: 'Fridays', cases: Object.values(INCIDENTS).map((x) => ({ id: x.id, title: x.title, about: 'Major incident' })) },
];
const ALL = CHAPTERS.flatMap((c) => c.cases);

type Tab = 'skills' | 'cases' | 'articles';
const HEADINGS: Record<Tab, string> = { skills: 'Your skills', cases: 'Case book', articles: 'Runbook' };

export function Runbook() {
  const { progress } = useApp();
  const [tab, setTab] = useState<Tab>('skills');
  const [open, setOpen] = useState<string | null>(null);
  const [skill, setSkill] = useState<SkillId | null>(null);

  // Incidents are stored with their floor or cable, and any of them counts.
  const best = (id: string) =>
    progress.tickets[id] ??
    Object.entries(progress.tickets)
      .filter(([k]) => id in INCIDENTS && k.startsWith(`${id}/`))
      .map(([, v]) => v)
      .sort((a, b) => b.points - a.points)[0];
  const seen = ALL.filter((c) => best(c.id)).length;

  const practise = (id: string) => startShift(`practice:${id}`, 'One ticket', ticketById(id).subject);
  const drill = (family: string, name: string) => startShift(`practice:${family}:${Math.floor(Math.random() * 1e6)}`, 'One ticket', `${name}. Find out why.`);
  const back = () => {
    sound.key();
    if (open) setOpen(null);
    else go('home');
  };

  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={back}>
          <Icon name="back" />
        </button>
        <h1>{open ? 'Runbook' : HEADINGS[tab]}</h1>
        {!open && tab === 'cases' && (
          <span className="mono">
            {seen} of {ALL.length}
          </span>
        )}
      </header>
      {!open && (
        <div className="tabs" role="tablist">
          {(['skills', 'cases', 'articles'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => (sound.key(), setTab(t))}>
              {t === 'skills' ? 'Skills' : t === 'cases' ? 'Cases' : 'Articles'}
            </button>
          ))}
        </div>
      )}
      <div className="page-body" key={`${tab}${open}`}>
        {open && <ArticleView id={open} />}
        {!open && tab === 'articles' && (
          <ul className="results">
            {KB_ORDER.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => (sound.key(), setOpen(id))}>
                  <b>{KB[id]!.title}</b>
                  <span>{KB[id]!.when}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {!open && tab === 'cases' && (
          <>
            <p className="lead">One card for every cause you have met. The same complaint can have five of them.</p>
            {CHAPTERS.map((ch) => (
              <section key={ch.name} className="chapter">
                <h2>{ch.name}</h2>
                <ul className="cases">
                  {ch.cases.map((c) => {
                    const b = best(c.id);
                    return (
                      <li key={c.id} className={b ? 'met' : ''}>
                        <b>{b ? c.title : 'Not met yet'}</b>
                        {b && <Stars value={b.stars} size={14} />}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </>
        )}

        {!open && tab === 'skills' && (
          <>
            <p className="lead">
              {seen === 0
                ? 'These are the things help desk job ads ask for. Every ticket you work fills one of the bars.'
                : 'The things help desk job ads ask for, and how your last shifts went. Tap one to practise a single ticket.'}
            </p>
            <ul className="skills">
              {(Object.keys(SKILLS) as SkillId[]).map((id) => {
                const s = progress.skills[id];
                const k = s && s.max ? Math.round((s.got / s.max) * 100) : 0;
                const met = Object.values(TICKETS).filter((t) => t.skills.includes(id) && progress.tickets[t.id]);
                const fresh = FAMILIES.filter((f) => f.skills.includes(id));
                return (
                  <li key={id}>
                    <button type="button" aria-expanded={skill === id} onClick={() => (sound.key(), setSkill(skill === id ? null : id))}>
                      <span>
                        <b>{SKILLS[id].name}</b>
                        <small>{SKILLS[id].ad}</small>
                      </span>
                      <b className="mono">{s ? `${k}%` : 'New'}</b>
                      <i className="bar" aria-hidden="true">
                        <i style={{ transform: `scaleX(${k / 100})` }} />
                      </i>
                    </button>
                    {skill === id && (
                      <div className="asks inset">
                        {fresh.map((f) => (
                          <Key key={f.id} look="soft" wide icon="play" onClick={() => drill(f.id, f.name)}>
                            {f.name}, a new cause every time
                          </Key>
                        ))}
                        {met.map((t) => (
                          <Key key={t.id} look="soft" wide onClick={() => practise(t.id)}>
                            {t.subject}, best {progress.tickets[t.id]!.points}
                          </Key>
                        ))}
                        {id === 'tickets' && <p className="quiet">Every ticket trains this one, from the priority to the note.</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
