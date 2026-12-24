import { useMemo, useRef } from 'react';
import { sound } from '../../audio/sound';
import { go, useApp } from '../../game/store';
import { PORTS, RUSH, dealPair } from '../../games/data';
import { GAMES } from '../../games';
import type { Deck } from '../../careers/types';
import { glossary } from '../../school/words';
import { Icon } from '../icons';
import { ALL_PLUGS, Plug, plugName } from '../school/Plug';
import { Crimp } from '../games/Crimp';
import { Phish } from '../games/Phish';
import { type Card, Sprint } from '../games/Sprint';
import { TenKey, TypeIt } from '../games/Typist';

const any = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
/** The right one and some others, in random order. */
function options(right: string, pool: readonly string[], n: number): { options: string[]; right: number } {
  const others = new Set<string>();
  const rest = pool.filter((x) => x !== right);
  while (others.size < Math.min(n - 1, new Set(rest).size)) others.add(any(rest));
  const list = [...others];
  const at = Math.floor(Math.random() * (list.length + 1));
  list.splice(at, 0, right);
  return { options: list, right: at };
}
/** Never the same thing twice in a row, and not again until most others had their turn. */
function useDeck<T>(all: readonly T[]) {
  const bag = useRef<T[]>([]);
  return (from: readonly T[] = all): T => {
    let left = from.filter((x) => !bag.current.includes(x));
    if (!left.length) {
      bag.current = bag.current.slice(-1);
      left = from.filter((x) => !bag.current.includes(x));
    }
    const x = any(left.length ? left : from);
    bag.current = [...bag.current, x].slice(-Math.max(1, Math.floor(all.length * 0.8)));
    return x;
  };
}

/** Words whose explanation does not give them away. */
const wordsOf = () => glossary().filter((w) => w.word.length < 22 && w.meaning.length < 150 && !w.meaning.toLowerCase().includes(w.word.toLowerCase().replace(/s$/, '').split(/[ (]/)[0]!));

export function Play() {
  const { param, pack } = useApp();
  const deck = pack && param?.startsWith(`${pack.id}:`) ? pack.decks.find((d) => `${pack.id}:${d.id}` === param) : undefined;
  if (deck) return <DeckGame id={param!} deck={deck} />;
  return <House />;
}

/** One minute with the cards of a career. */
function DeckGame({ id, deck }: { id: string; deck: Deck }) {
  const card = useDeck(deck.cards);
  const pool = useMemo(() => deck.cards.map((c) => c.right), [deck]);
  const deal = (): Card => {
    const c = card();
    const show = <p className={`meaning${deck.mono ? ' mono' : ''}`}>{c.show}</p>;
    if (deck.fixed) return { title: c.show, show, options: deck.fixed, right: deck.fixed.indexOf(c.right), why: c.why };
    return { title: c.show, show, ...options(c.right, c.others ?? pool, c.others ? c.others.length + 1 : 4), why: c.why };
  };
  return (
    <main className="play g-deck">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back to the lab" onClick={() => (sound.key(), go('lab'))}>
          <Icon name="close" />
        </button>
        <h1>{deck.name}</h1>
      </header>
      <div className="play-room">
        <Sprint id={id} ask={deck.ask} deal={deal} fixed={!!deck.fixed} wide={!deck.fixed} />
      </div>
    </main>
  );
}

function House() {
  const { param } = useApp();
  const WORDS = useMemo(wordsOf, []);
  const info = GAMES.find((g) => g.id === param);
  const port = useDeck(PORTS);
  const word = useDeck(WORDS);
  const plug = useDeck(ALL_PLUGS);
  const rush = useDeck(RUSH);
  if (!info) return null;

  const deal: Record<string, (round: number) => Card> = {
    ports: (round) => {
      const p = port(round < 6 ? PORTS.slice(0, 8) : PORTS);
      const [name, n, what] = p;
      const back = round > 2 && Math.random() < 0.4;
      const pool = back ? PORTS.map((x) => x[0]) : PORTS.map((x) => String(x[1]));
      return {
        title: `${name}: ${n}`,
        show: back ? <b className="big mono">{n}</b> : <><b className="big">{name}</b><p>{what}</p></>,
        ...options(back ? name : String(n), pool, 4),
        why: `${name} uses port ${n}. ${what}.`,
      };
    },
    subnet: (round) => {
      const p = dealPair(round);
      return {
        title: `${p.a} and ${p.b}, /${p.bits}`,
        show: (
          <div className="pair mono">
            <b>{p.a}</b>
            <i>/{p.bits}</i>
            <b>{p.b}</b>
          </div>
        ),
        options: ['Same network', 'Different'],
        right: p.same ? 0 : 1,
        why: p.why,
      };
    },
    words: () => {
      const w = word();
      return { title: w.word, show: <p className="meaning">{w.meaning}</p>, ...options(w.word, WORDS.map((x) => x.word), 4), why: `${w.word}: ${w.meaning}` };
    },
    plugs: () => {
      const p = plug();
      return { title: plugName(p), show: <Plug id={p} width={220} />, ...options(plugName(p), ALL_PLUGS.map(plugName), 4), why: `That is ${plugName(p)}.` };
    },
    rush: () => {
      const t = rush();
      return { title: t.text, show: <p className="meaning">{t.text}</p>, options: ['P1', 'P2', 'P3', 'P4', 'P5'], right: t.priority - 1, why: `P${t.priority}. ${t.why}` };
    },
  };
  const ASK: Record<string, string> = { ports: 'Which one belongs to it?', subnet: 'Can they talk without a router?', words: 'What is this called?', plugs: 'What is this?', rush: 'How important is it?' };

  return (
    <main className={`play g-${info.id}`}>
      <header className="page-top">
        <button type="button" className="round" aria-label="Back to the lab" onClick={() => (sound.key(), go('lab'))}>
          <Icon name="close" />
        </button>
        <h1>{info.name}</h1>
      </header>
      <div className="play-room">
        {info.id === 'phish' && <Phish />}
        {info.id === 'crimp' && <Crimp />}
        {info.id === 'tenkey' && <TenKey />}
        {info.id === 'typing' && <TypeIt />}
        {deal[info.id] && <Sprint id={info.id} ask={ASK[info.id]!} deal={deal[info.id]!} fixed={info.id === 'rush' || info.id === 'subnet'} />}
      </div>
    </main>
  );
}
