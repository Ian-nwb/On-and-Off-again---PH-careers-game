'use client';

import { useState } from 'react';
import type { Ticket } from '../../game/engine/types';
import { stage } from '../../game/stage';
import { act, haptic, set, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { PC_PORTS, WALL_COLORS } from '../../world/bench-data';
import { Key } from '../bits';

const PC_CABLES: Record<string, string> = { monitor: 'Red cable, goes to the monitor', net: 'Blue cable, network', power: 'Dark cable, power' };

/** Controls for the hardware on the counter or on the wall. Everything also works without 3D. */
export function BenchPanel({ ticket }: { ticket: Ticket }) {
  const { bench: pick } = useApp();
  const bench = ticket.world.bench!;
  const [listed, setListed] = useState(false);
  const last = ticket.log.at(-1);
  const ledger =
    last?.who === 'sys' ? (
      <p className="ledger">{last.text}</p>
    ) : last?.who === 'other' && ticket.opened.includes('bench') && bench.kind === 'wall' ? (
      <p className="overheard">
        <b>{last.name}</b> {last.text}
      </p>
    ) : null;

  const choose = (cable: string) => {
    sound.key();
    set({ bench: { cable: pick.cable === cable ? null : cable, port: null } });
  };
  const done = () => {
    haptic(20);
    set({ bench: { cable: null, port: null } });
  };

  if (bench.kind === 'pc') {
    const port = pick.port ? PC_PORTS[pick.port] : null;
    const at = pick.cable ? PC_PORTS[bench.cables[pick.cable]!] : null;
    return (
      <div className="bench">
        {ledger}
        <p className="lead">
          {!pick.cable && 'This is the back of the PC. Drag to look around, tap a cable to take it.'}
          {pick.cable && !port && `${PC_CABLES[pick.cable]}. ${at ? `It sits in: ${at.name}. Tap a port to move it.` : 'It is not plugged into anything. Tap a port to plug it in.'}`}
          {pick.cable && port && `${PC_CABLES[pick.cable]}. Move it to: ${port.name}?`}
        </p>
        <div className="row">
          {['monitor', 'net', 'power'].map((c) => (
            <Key key={c} aria-pressed={pick.cable === c} onClick={() => choose(c)}>
              {c === 'monitor' ? 'Monitor cable' : c === 'net' ? 'Network cable' : 'Power cable'}
            </Key>
          ))}
        </div>
        {pick.cable && (
          <>
            {!listed && !port && stage.world && (
              <button type="button" className="crumb" onClick={() => (sound.key(), setListed(true))}>
                Choose the port from a list instead
              </button>
            )}
            <div className="ports" hidden={!listed && !!stage.world}>
              {Object.entries(PC_PORTS).map(([id, p]) => (
                <button key={id} type="button" aria-pressed={pick.port === id} onClick={() => (sound.key(), set({ bench: { ...pick, port: id } }))}>
                  {p.name}
                  {id.startsWith('gpu-dp') ? ` ${id.slice(-1)}` : id.startsWith('usb') ? ` ${id.slice(-1)}` : ''}
                </button>
              ))}
            </div>
            <Key
              look="go"
              wide
              cost={1}
              disabled={!port || pick.port === bench.cables[pick.cable]}
              onClick={() => {
                sound.enter();
                act({ t: 'bench', cable: pick.cable!, port: pick.port! });
                done();
              }}
            >
              Plug it in here
            </Key>
          </>
        )}
      </div>
    );
  }

  const cable = pick.cable ? bench.cables[pick.cable] : null;
  const loose = Object.values(bench.cables).some((c) => c.pulled);
  return (
    <div className="bench">
      {ledger}
      <p className="lead">
        {loose
          ? 'Now check with somebody up here that the network is back.'
          : cable
            ? `${WALL_COLORS[pick.cable!]!.name}. One end is in jack ${cable.a.slice(4)}. Follow it with your eyes: where does it end?`
            : `${bench.room ?? 'Meeting room 201'}. One of these cables does not belong. Drag to look around, tap a cable to follow it.`}
      </p>
      {!loose && (
        <>
          <div className="row">
            {Object.keys(bench.cables).map((c) => (
              <Key key={c} aria-pressed={pick.cable === c} onClick={() => choose(c)}>
                {WALL_COLORS[c]!.name}
              </Key>
            ))}
          </div>
          <Key
            look="warn"
            wide
            cost={1}
            disabled={!cable}
            onClick={() => {
              sound.enter();
              const hit = cable!.a.startsWith('jack') && cable!.b.startsWith('jack');
              act({ t: 'bench', cable: pick.cable! });
              if (hit) {
                sound.good();
                haptic([30, 40, 60]);
                setTimeout(() => stage.world?.shake(0.1), 200);
              } else sound.bad();
              done();
            }}
          >
            Unplug it
          </Key>
        </>
      )}
    </div>
  );
}
