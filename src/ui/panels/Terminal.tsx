'use client';

import { useEffect, useRef, useState } from 'react';
import { DOMAIN, PEOPLE } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import type { Ticket } from '../../game/engine/types';
import { act, useApp } from '../../game/store';

const HOSTS = ['8.8.8.8', '10.20.0.40', `hub.${DOMAIN}`];

/** What can follow a command. Tapping builds the line, so nobody has to type on glass. */
function next(line: string, sam: string, gw: string | null): string[] {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return ['ipconfig', 'ping', 'nslookup', 'tracert', 'systeminfo', 'tasklist', 'net', 'w32tm', 'gpupdate', 'arp', 'date', 'sfc', 'shutdown', 'help'];
  if (words.length === 1) {
    switch (words[0]) {
      case 'ipconfig':
        return ['/all', '/release', '/renew', '/flushdns'];
      case 'ping':
      case 'tracert':
        return [...(gw ? [gw] : ['10.20.1.1']), ...HOSTS, ...(words[0] === 'ping' ? ['gerald'] : [])];
      case 'nslookup':
        return [`hub.${DOMAIN}`, `files01.${DOMAIN}`, 'example.com'];
      case 'net':
        return [`user ${sam} /domain`, 'use', 'stop spooler', 'start spooler'];
      case 'w32tm':
        return ['/resync'];
      case 'gpupdate':
        return ['/force'];
      case 'sfc':
        return ['/scannow'];
      case 'arp':
        return ['-a'];
      case 'shutdown':
        return ['/r', '/s'];
    }
  }
  return [];
}

export function Terminal({ ticket }: { ticket: Ticket }) {
  const app = useApp();
  const [line, setLine] = useState('');
  const [past, setPast] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lines = app.term[ticket.id] ?? [];
  const history = lines.filter((l) => l.kind === 'in').map((l) => l.text);
  const dev = ticket.world.dev;
  const def = ticketById(ticket.id);
  const first = PEOPLE[def.who].first;
  const sam = PEOPLE[def.target ?? def.who].sam;

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [lines.length]);

  const run = (text: string) => {
    if (!text.trim()) return;
    act({ t: 'cmd', line: text.trim() });
    setLine('');
    setPast(-1);
  };

  const options = next(line, sam, dev.nic.gw);
  return (
    <div className="terminal">
      <p className="term-head">
        <b className="mono">{dev.host}</b>
        {dev.reach === 'remote' ? (ticket.opened.includes('remote') ? 'Remote shell' : 'Remote shell, 2 min to connect') : dev.reach === 'voice' ? `${first} types for you, 1 min extra each` : 'Not reachable'}
      </p>
      <div className="screen mono" tabIndex={0} role="log" aria-label="Command output" onClick={() => window.getSelection()?.isCollapsed && matchMedia('(hover: hover)').matches && input.current?.focus()}>
        {lines.length === 0 && (
          <pre>{dev.reach === 'none' ? dev.reachNote : 'Microsoft Windows\n(c) Microsoft Corporation. All rights reserved.\n'}</pre>
        )}
        {lines.map((l, i) => (
          <pre key={i} className={l.kind}>
            {l.kind === 'in' ? `C:\\>${l.text}` : l.text || ' '}
          </pre>
        ))}
        <div ref={end} />
      </div>
      <form
        className="prompt mono"
        onSubmit={(e) => {
          e.preventDefault();
          run(line);
        }}
      >
        <label htmlFor="cmd">C:\&gt;</label>
        <input
          id="cmd"
          ref={input}
          value={line}
          onChange={(e) => setLine(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            const n = Math.max(-1, Math.min(history.length - 1, past + (e.key === 'ArrowUp' ? 1 : -1)));
            setPast(n);
            setLine(n < 0 ? '' : history[history.length - 1 - n]!);
          }}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          disabled={dev.reach === 'none'}
          placeholder="type or tap"
        />
        {line && (
          <button type="button" className="wipe" onClick={() => setLine('')} aria-label="Clear the line">
            clear
          </button>
        )}
        <button type="submit" className="run" disabled={!line.trim()}>
          Run
        </button>
      </form>
      <div className="chips-row" aria-label="Command suggestions">
        {options.map((o) => (
          <button key={o} type="button" className="cmd-chip mono" disabled={dev.reach === 'none'} onClick={() => setLine(line.trim() ? `${line.trim()} ${o}` : o)}>
            {o}
          </button>
        ))}
        {options.length === 0 && <span className="quiet">Ready. Press Run.</span>}
      </div>
    </div>
  );
}
