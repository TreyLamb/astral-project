// Station picker on My Crafts (Trey, 2026-12-27): pick a hideout station that crafts, see each recipe the way the game
// lists it (the item made, then what it takes) in one column, and star items as you scroll. "This will be the MAIN way
// i can star items." Stars from here are marked 'craft' so "Wipe all craft stars" clears just these (eftStars.js).
import { useMemo, useState } from 'react';

import { useEft } from '../eftContext';
import { Panel, StarItem, WipeButton } from '../EftBits';
import { itemIcon } from '../eftApi';
import { wipeStars } from '../eftStars';

function Line({ itemId, name, count, tool, items }) {
  const shown = (itemId && items[itemId]?.name) || name;
  return (
    <li>
      <StarItem itemId={itemId} name={shown} from="craft" inline />
      <img src={itemIcon(itemId)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
      <span className="eft-sp-count">{tool ? 'tool' : `${count || 1}×`}</span>
      <span>{shown}</span>
    </li>
  );
}

export default function StationPicker({ craftIndex }) {
  const { items, stars, update } = useEft();
  const [menu, setMenu] = useState(false);
  const [key, setKey] = useState(null);
  const stations = craftIndex.stations;
  const at = stations.findIndex((s) => s.key === key);
  const station = at >= 0 ? stations[at] : null;
  const crafts = useMemo(() => (station ? [...station.crafts].sort((a, b) => a.level - b.level) : []), [station]);
  const craftStars = Object.values(stars || {}).filter((s) => s.from === 'craft').length;
  const pick = (k) => { setKey(k); setMenu(false); };

  return (
    <Panel
      title={station ? `Star by station: ${station.name}` : 'Star by station'}
      actions={(
        <>
          <button type="button" className={`eft-btn eft-btn-sm${menu ? ' eft-is-on' : ''}`} onClick={() => setMenu((v) => !v)}>
            {station ? 'Change station' : 'Pick a station'}
          </button>
          {station ? (
            <button type="button" className="eft-btn eft-btn-sm" onClick={() => pick(stations[(at + 1) % stations.length].key)}>
              Next station
            </button>
          ) : null}
          <WipeButton label={`Wipe all craft stars (${craftStars})`} done="Craft stars wiped"
            onWipe={() => update('stars', (prev) => wipeStars(prev, 'craft'))} />
        </>
      )}
    >
      {menu || !station ? (
        <div className="eft-sp-stations">
          {stations.map((s) => (
            <button key={s.key} type="button" className={`eft-btn${s.key === key ? ' eft-is-on' : ''}`} onClick={() => pick(s.key)}>
              {s.name} ({s.crafts.length})
            </button>
          ))}
        </div>
      ) : null}
      {station ? (
        <div className="eft-sp-column">
          {crafts.map((c) => (
            <div key={c.id} className="eft-sp-craft">
              <ul className="eft-sp-needs" style={{ margin: 0 }}>
                {c.outputs.map((o) => (
                  <li key={`o${o.itemId}`} className="eft-sp-craft-head">
                    <StarItem itemId={o.itemId} name={(o.itemId && items[o.itemId]?.name) || o.name} from="craft" inline />
                    <img src={itemIcon(o.itemId)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                    <strong>{o.count > 1 ? `${o.count}× ` : ''}{(o.itemId && items[o.itemId]?.name) || o.name}</strong>
                    <span className="eft-sp-level">level {c.level}</span>
                  </li>
                ))}
              </ul>
              <ul className="eft-sp-needs">
                {c.inputs.map((i) => <Line key={`i${i.itemId || i.name}`} {...i} items={items} />)}
                {c.tools.map((t) => <Line key={`t${t.itemId || t.name}`} {...t} tool items={items} />)}
              </ul>
            </div>
          ))}
        </div>
      ) : <div className="eft-empty">Pick a station to see its crafts.</div>}
    </Panel>
  );
}
