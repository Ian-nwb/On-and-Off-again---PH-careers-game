'use client';

import { useState } from 'react';
import type { AppId, Ticket } from '../../game/engine/types';
import { act, haptic } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon, type IconName } from '../icons';
import { Key } from '../bits';

const APPS: { id: AppId; icon: IconName }[] = [
  { id: 'taskmgr', icon: 'taskmgr' },
  { id: 'services', icon: 'services' },
  { id: 'devmgr', icon: 'devmgr' },
  { id: 'network', icon: 'network' },
  { id: 'storage', icon: 'storage' },
  { id: 'printers', icon: 'printers' },
  { id: 'outlook', icon: 'outlook' },
  { id: 'teams', icon: 'teams' },
  { id: 'updates', icon: 'updates' },
  { id: 'portal', icon: 'bag' },
  { id: 'power', icon: 'power' },
];

/** A remote session: a small Windows with only the parts the desk uses. */
export function Remote({ ticket }: { ticket: Ticket }) {
  const [open, setOpen] = useState<AppId | null>(null);
  const { dev, apps } = ticket.world;

  if (!ticket.opened.includes('remote')) {
    return (
      <div className="connect">
        <Icon name="remote" size={56} />
        <h3 className="mono">{dev.host}</h3>
        <p>{dev.model}</p>
        {dev.reach === 'remote' ? (
          <Key
            look="go"
            cost={2}
            onClick={() => {
              sound.whoosh();
              act({ t: 'tool', tool: 'remote' });
            }}
          >
            Connect
          </Key>
        ) : (
          <p className="note">You cannot connect. {dev.reachNote}</p>
        )}
      </div>
    );
  }

  const app = open ? apps[open] : null;
  return (
    <div className="remote">
      <div className="win-bar">
        {app ? (
          <button type="button" onClick={() => (sound.key(), setOpen(null))} aria-label="Back to the desktop">
            <Icon name="back" size={18} />
          </button>
        ) : (
          <Icon name="remote" size={18} />
        )}
        <b>{app ? app.name : `${dev.host}, remote session`}</b>
      </div>
      {!app && (
        <div className="desktop">
          {APPS.map((a) => (
            <button key={a.id} type="button" className="app-icon" onClick={() => (sound.key(), setOpen(a.id))}>
              <span>
                <Icon name={a.icon} size={26} />
              </span>
              {apps[a.id].name}
            </button>
          ))}
        </div>
      )}
      {app && (
        <div className="win-body">
          {app.rows.map((r) => (
            <div key={r.id} className={`win-row ${r.tone ?? ''}`}>
              <div>
                <b>{r.label}</b>
                {r.value && <span>{r.value}</span>}
              </div>
              {!!r.actions?.length && (
                <div className="row">
                  {r.actions.map((x) => (
                    <Key
                      key={x.do}
                      look={x.danger ? 'warn' : 'plain'}
                      cost={x.cost}
                      onClick={() => {
                        sound.key();
                        haptic(8);
                        act({ t: 'app', app: app.id, row: r.id, do: x.do });
                      }}
                    >
                      {x.label}
                    </Key>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
