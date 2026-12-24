import { useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { dueCards } from '../../game/cards';
import { stage } from '../../game/stage';
import { type Answer, finishCards, go, haptic, useApp } from '../../game/store';
import { type Card, cardById, school } from '../../school';
import { Coins, Key } from '../bits';
import { Icon } from '../icons';
import { Ask } from '../school/Ask';
import { Cable, Tray } from './Lesson';

const ROUND = 12;

/** A quick round of old questions. The ones you missed come first, the ones you know come rarely. */
export function Cards() {
  const { progress } = useApp();
  const [round, setRound] = useState(0);
  const hand = useMemo(() => {
    const due = dueCards(progress.cards, (id) => !!cardById(id));
    // Nothing due: take the shakiest ones anyway, somebody wants to practise.
    const rest = Object.entries(progress.cards)
      .filter(([id]) => cardById(id) && !due.includes(id))
      .sort(([, a], [, b]) => a.box - b.box || a.due - b.due)
      .map(([id]) => id);
    return [...due, ...rest].slice(0, ROUND).map((id) => cardById(id) as Card);
    // The hand stays the same until the round is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [verdict, setVerdict] = useState<{ right: boolean; why: string; solution?: string } | null>(null);
  const [coins, setCoins] = useState<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const card = hand[at];

  useEffect(() => {
    stage.world?.classroom.write('Cards', 'Old friends');
  }, []);
  useEffect(() => {
    sheet.current?.scrollTo({ top: 0 });
  }, [at, coins]);

  if (!card || coins !== null) {
    const waiting = dueCards(progress.cards, (id) => !!cardById(id)).length;
    return (
      <main className="player">
        <div className="player-room" aria-hidden="true" />
        <div ref={sheet} className="player-sheet">
          <div className="finish">
            {coins === null ? (
              <>
                <h2>No cards yet</h2>
                <p>Every question you meet in a lesson becomes a card. Finish one lesson and come back.</p>
                <Key look="go" wide onClick={() => (sound.key(), go('lesson', school().lessons[0]!.id))}>
                  Open the first lesson
                </Key>
              </>
            ) : (
              <>
                <h2>
                  {answers.filter((a) => a.right).length} of {answers.length} known
                </h2>
                <p>{waiting ? `${waiting} more are waiting.` : 'That was all for today. The next ones come when you are about to forget them.'}</p>
                <Coins n={coins} plus />
                <Key
                  look={waiting ? 'go' : 'plain'}
                  wide
                  onClick={() => {
                    sound.key();
                    setAt(0);
                    setAnswers([]);
                    setCoins(null);
                    setRound(round + 1);
                  }}
                >
                  Another round
                </Key>
              </>
            )}
            <Key wide onClick={() => (sound.key(), go('learn'))}>
              Done
            </Key>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="player more-room">
      <header className="player-top">
        <button type="button" className="round" aria-label="Leave the cards" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="close" />
        </button>
        <Cable k={at / hand.length} />
      </header>
      <div className="player-room" aria-hidden="true" />
      <div ref={sheet} className={`player-sheet${verdict ? ' answered' : ''}`}>
        <div key={card.id} className="step">
          <Ask
            question={card.question}
            done={!!verdict}
            onAnswer={(right, why, solution) => {
              if (right) sound.good();
              else sound.bad();
              haptic(right ? 18 : [40, 50, 40]);
              stage.world?.teach(right ? 'hop' : 'shake');
              setVerdict({ right, why, solution });
            }}
          />
        </div>
      </div>
      {verdict && (
        <Tray
          {...verdict}
          last={at === hand.length - 1}
          onNext={() => {
            const all = [...answers, { card: card.id, right: verdict.right }];
            setAnswers(all);
            setVerdict(null);
            if (at === hand.length - 1) setCoins(finishCards(all));
            else setAt(at + 1);
          }}
        />
      )}
    </main>
  );
}
