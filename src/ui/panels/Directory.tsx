'use client';

import { useState } from 'react';
import { PEOPLE, floorLabel } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import { dirCost } from '../../game/engine/engine';
import type { DirAction, PersonId, Ticket } from '../../game/engine/types';
import { GROUPS } from '../../game/engine/world';
import { act, haptic } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon } from '../icons';
import { Key } from '../bits';

/** The user account, the way an admin sees it. */
export function Directory({ ticket }: { ticket: Ticket }) {
  const def = ticketById(ticket.id);
  const [who, setWho] = useState<PersonId>(def.target ?? def.who);
  const [sure, setSure] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const a = ticket.world.people.find((x) => x.who === who) ?? ticket.world.people[0]!;
  const p = PEOPLE[a.who];

  const run = (action: DirAction, arg?: string) => {
    sound.key();
    haptic(8);
    setSure(null);
    setAdding(false);
    act({ t: 'dir', who: a.who, do: action, arg });
  };
  const DirKey = ({ action, arg, children, look }: { action: DirAction; arg?: string; children: string; look?: 'plain' | 'warn' }) => {
    const id = `${action}:${arg ?? ''}`;
    const risky = action === 'delete' || action === 'device-wipe';
    if (risky && sure === id) {
      return (
        <span className="confirm">
          <Key look="warn" onClick={() => run(action, arg)}>
            Yes, {children.toLowerCase()}
          </Key>
          <Key onClick={() => setSure(null)}>Keep it</Key>
        </span>
      );
    }
    return (
      <Key look={look} cost={dirCost(action)} onClick={() => (risky ? (sound.key(), setSure(id)) : run(action, arg))}>
        {children}
      </Key>
    );
  };

  return (
    <div className="directory">
      {ticket.world.people.length > 1 && (
        <div className="tabs" role="tablist">
          {ticket.world.people.map((x) => (
            <button key={x.who} type="button" role="tab" aria-selected={x.who === a.who} onClick={() => setWho(x.who)}>
              {PEOPLE[x.who].name}
            </button>
          ))}
        </div>
      )}
      <header className="person">
        <h3>{p.name}</h3>
        <p>
          {p.role}, {floorLabel(p.floor)}
        </p>
        <p className="mono">
          {p.sam} | {p.phone}
        </p>
        <div className="chips">
          <span className={`flag ${a.enabled ? 'ok' : 'bad'}`}>{a.deleted ? 'Deleted' : a.enabled ? 'Enabled' : 'Disabled'}</span>
          <span className={`flag ${a.locked ? 'bad' : 'ok'}`}>{a.locked ? 'Locked out' : 'Not locked'}</span>
          {a.mustChange && <span className="flag warn">Must change password</span>}
        </div>
      </header>

      <Section title="Password and account" open>
        <Row k="Password last set" v={a.pwdSet} />
        <Row k="Wrong attempts" v={String(a.badPwd)} />
        <div className="row">
          <DirKey action="unlock">Unlock account</DirKey>
          <DirKey action="reset">Reset password</DirKey>
          {a.enabled ? <DirKey action="disable">Disable</DirKey> : !a.deleted && <DirKey action="enable">Enable</DirKey>}
          {!a.deleted && (
            <DirKey action="delete" look="warn">
              Delete
            </DirKey>
          )}
        </div>
      </Section>

      {a.lockouts.length > 0 && (
        <Section title="Lockout events (4740)" open>
          {a.lockouts.map((l) => (
            <Row key={l.time} k={l.time} v={`Caller computer: ${l.caller}`} />
          ))}
          <div className="row">
            {[...new Set(a.lockouts.map((l) => l.caller))]
              .filter((c) => !c.includes('signed out'))
              .map((c) => (
                <DirKey key={c} action="signout-host" arg={c}>{`Sign out of ${c}`}</DirKey>
              ))}
          </div>
        </Section>
      )}

      <Section title={`Sign-ins, ${a.sessions} open ${a.sessions === 1 ? 'session' : 'sessions'}`} open={a.signins.some((x) => !x.place.startsWith('Office')) || a.sessions > 2}>
        {a.signins.map((x) => (
          <div key={x.time + x.app} className={`event ${x.ok ? 'ok' : 'bad'}`}>
            <b>{x.time}</b>
            <span>{x.place}</span>
            <span>
              {x.app}
              {x.note ? `. ${x.note}` : x.ok ? '' : '. Failed'}
            </span>
          </div>
        ))}
        <div className="row">
          <DirKey action="revoke">End all sessions</DirKey>
        </div>
      </Section>

      <Section title="Sign-in methods (MFA)" open={a.mfa.length !== 1}>
        {a.mfa.length === 0 && <p className="quiet">None. They will be asked to register at the next sign-in.</p>}
        {a.mfa.map((m) => (
          <div key={m.id} className="event">
            <b>{m.label}</b>
            <span>Added {m.added.replace(/^Today/, 'today')}</span>
            {a.mfa.length > 1 && (
              <DirKey action="mfa-remove" arg={m.id}>
                Remove
              </DirKey>
            )}
          </div>
        ))}
        <div className="row">
          <DirKey action="mfa-reset">Clear all methods</DirKey>
        </div>
      </Section>

      <Section title={`Groups, ${a.groups.length}`} open={ticket.world.people.length > 1}>
        <ul className="mono groups">
          {a.groups.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {adding ? (
          <div className="asks inset">
            {GROUPS.filter((g) => !a.groups.includes(g)).map((g) => (
              <Key key={g} look="soft" wide cost={1} onClick={() => run('group-add', g)}>
                {g}
              </Key>
            ))}
          </div>
        ) : (
          <div className="row">
            <Key onClick={() => (sound.key(), setAdding(true))}>Add to a group</Key>
          </div>
        )}
      </Section>

      <Section title="Devices" open={a.devices.some((d) => d.keys.length > 0)}>
        {a.devices.map((d) => (
          <div key={d.host} className="event">
            <b className="mono">{d.host}</b>
            <span>
              {d.model}. {d.encrypted ? 'Disk encrypted' : 'Not encrypted'}. {d.state === 'ok' ? `Seen ${d.seen.replace(/^Today/, 'today')}` : d.state === 'locked' ? 'Lock sent' : 'Wipe sent'}
            </span>
            {d.keys.map((k) => (
              <div key={k.id} className="bitkey">
                <span className="mono">
                  Key ID {k.id}
                  <small>Saved {k.saved}</small>
                </span>
                <DirKey action="key-read" arg={k.id}>
                  Read out
                </DirKey>
                <DirKey action="key-rotate" arg={k.id}>
                  Rotate
                </DirKey>
              </div>
            ))}
            <div className="row">
              <DirKey action="device-lock" arg={d.host}>
                Lock
              </DirKey>
              <DirKey action="device-wipe" arg={d.host} look="warn">
                Wipe
              </DirKey>
            </div>
          </div>
        ))}
      </Section>

      {a.rules.length > 0 && (
        <Section title="Mailbox rules" open>
          {a.rules.map((r) => (
            <div key={r.id} className="event">
              <b>{r.label}</b>
              <DirKey action="rule-remove" arg={r.id}>
                Remove rule
              </DirKey>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="kv">
    <span>{k}</span>
    <b>{v}</b>
  </div>
);

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="section" open={open}>
      <summary>
        {title}
        <Icon name="chevron" size={18} />
      </summary>
      {children}
    </details>
  );
}
