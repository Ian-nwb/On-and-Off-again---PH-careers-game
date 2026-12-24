import type { Pack } from '../careers/types';
import { takeRoad } from '../game/work';
import { Icon } from './icons';

/** Two roads to the same place. One is enough, and nobody is stuck with the first choice. */
export function Crossroad({ pack }: { pack: Pack }) {
  if (!pack.roads) return null;
  const { title, line, list } = pack.roads;
  return (
    <div className="crossroad">
      <b>{title}</b>
      <p>{line}</p>
      <div role="radiogroup" aria-label={title}>
        {list.map((r) => (
          <button key={r.id} type="button" role="radio" aria-checked={r.id === pack.road} onClick={() => r.id !== pack.road && void takeRoad(r.id)}>
            <i aria-hidden="true">{r.id === pack.road && <Icon name="check" size={16} />}</i>
            <b>{r.name}</b>
            <small>{r.line}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
