import { Suspense, lazy } from 'react';
import type { Show } from '../../school/types';
import { paint } from '../paint';
import { Plug, plugName } from './Plug';
import { Thing } from './Thing';

const Plot = lazy(() => import('../work/Plot').then((m) => ({ default: m.Plot })));
/** A page without any style looks like 1995. This one looks like last week. */
const PAPER = '<!doctype html><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;padding:14px;font:16px/1.45 system-ui,sans-serif;color:#1b1e3c}</style>';

/** Whatever stands next to the words: a console, a table, a stack of layers. */
export function Showcase({ show }: { show: Show }) {
  switch (show.k) {
    case 'term':
      return (
        <div className="s-term mono" tabIndex={0}>
          {show.lines.map((l, i) => (
            <pre key={i} className={/^(C:\\|PS )/.test(l) ? 'in' : ''}>
              {l || ' '}
            </pre>
          ))}
        </div>
      );
    case 'table':
      return (
        <div className="s-table">
          <table>
            <thead>
              <tr>
                {show.head.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {show.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'stack':
      return (
        <ol className="s-stack">
          {show.layers.map(([name, text]) => (
            <li key={name}>
              <b>{name}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      );
    case 'bars': {
      const max = Math.max(...show.bars.map((b) => b[1]));
      return (
        <ul className="s-bars">
          {show.bars.map(([name, value, text]) => (
            <li key={name}>
              <span>
                {name} <b>{text}</b>
              </span>
              <i style={{ transform: `scaleX(${Math.max(0.012, value / max)})` }} aria-hidden="true" />
            </li>
          ))}
        </ul>
      );
    }
    case 'tacc':
      return (
        <figure className="s-tacc">
          <figcaption>{show.name}</figcaption>
          {(['dr', 'cr'] as const).map((side) => (
            <section key={side}>
              <h4>{side === 'dr' ? 'Debit' : 'Credit'}</h4>
              <dl>
                {show[side].map(([what, sum]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{sum}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </figure>
      );
    case 'code':
      return (
        <figure className="s-code" style={{ '--long': Math.max(...show.text.split('\n').map((l) => l.length)) } as React.CSSProperties}>
          <figcaption className="mono">{show.file}</figcaption>
          <pre className="mono" tabIndex={0} dangerouslySetInnerHTML={{ __html: paint(show.text, show.file) }} />
          {show.view !== undefined && <iframe title="What comes out" sandbox="" srcDoc={PAPER + show.view} style={{ height: show.height ?? 150 }} />}
        </figure>
      );
    case 'chart':
      return (
        <Suspense fallback={<div className="s-chart" />}>
          <div className="s-chart">
            <Plot kind={show.kind} data={show} />
          </div>
        </Suspense>
      );
    case 'page':
      return (
        <figure className="s-page">
          <figcaption aria-hidden="true">
            <i />
            <i />
            <i />
          </figcaption>
          <iframe title="What the browser shows" sandbox="" srcDoc={PAPER + show.html} style={{ height: show.height }} />
        </figure>
      );
    case 'dialog':
      return (
        <div className="s-dialog">
          <header>
            {show.title}
            <span aria-hidden="true">×</span>
          </header>
          <p>{show.text}</p>
          <footer>
            {show.buttons.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </footer>
        </div>
      );
    case 'note':
      return (
        <dl className="s-note">
          <h4>{show.title}</h4>
          {show.lines.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      );
    case 'chat':
      return (
        <ol className="s-chat">
          {show.lines.map(([who, text], i) => (
            <li key={i} className={who === 'You' ? 'you' : ''}>
              <small>{who}</small>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      );
    case 'plugs':
      return (
        <ul className="s-things">
          {show.plugs.map((id) => (
            <li key={id}>
              <Plug id={id} width={96} />
              <span>{plugName(id)}</span>
            </li>
          ))}
        </ul>
      );
    case 'things':
      return (
        <ul className="s-things">
          {show.things.map(([id, text]) => (
            <li key={text}>
              <Thing id={id} size={44} />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      );
  }
}
