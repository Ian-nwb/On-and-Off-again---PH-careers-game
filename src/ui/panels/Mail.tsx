'use client';

import { useState } from 'react';
import type { MailPart, Ticket } from '../../game/engine/types';
import { act, haptic } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key } from '../bits';

/** Tap what looks wrong. Holding a link shows where it goes, like on a real phone. */
export function Mail({ ticket }: { ticket: Ticket }) {
  const mail = ticket.world.mail!;
  const [last, setLast] = useState<MailPart | null>(null);
  const found = mail.parts.filter((p) => p.bad && mail.flagged.includes(p.id)).length;
  const total = mail.parts.filter((p) => p.bad).length;

  const inspect = (p: MailPart) => {
    haptic(8);
    if (!p.bad || mail.blind) sound.key();
    act({ t: 'mail', part: p.id });
    setLast(p);
  };
  const part = (id: string, className: string) => {
    const p = mail.parts.find((x) => x.id === id)!;
    const seen = mail.flagged.includes(id);
    return (
      <button type="button" className={`mail-part ${className}${seen ? (mail.blind ? ' seen' : p.bad ? ' bad' : ' fine') : ''}`} onClick={() => inspect(p)}>
        {p.text}
      </button>
    );
  };

  return (
    <div className="mail">
      <p className="quiet">
        {mail.blind ? 'Tap a line to see what is behind it. Odd is not the same as fake.' : `Tap everything that looks wrong. ${found} of ${total} found.`}
      </p>
      <div className="mail-paper">
        <div className="mail-head">
          <span>From</span>
          {part('from', 'from')}
          <span>To</span>
          {part('to', 'to')}
          <span>Subject</span>
          {part('subject', 'subject')}
        </div>
        {part('greeting', 'greeting')}
        {part('body', 'body')}
        {part('link', 'link')}
        {part('sign', 'sign')}
      </div>
      {last && (
        <p className={`note ${last.bad && !mail.blind ? 'bad' : ''}`} role="status">
          {last.reveal}.
        </p>
      )}
      <div className="row">
        {mail.reported ? (
          <p className="note ok">Reported as phishing.</p>
        ) : (
          <Key
            look="go"
            icon="alert"
            cost={1}
            onClick={() => {
              sound.stamp();
              act({ t: 'mail-report' });
            }}
          >
            Report phishing
          </Key>
        )}
      </div>
    </div>
  );
}
