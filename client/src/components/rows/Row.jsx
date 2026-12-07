/**
 * Titled row of cards.
 */
import { Card } from './Card';
import { Scroller } from './Scroller';

export function Row({t,items,onRemove,onClear}){if(!items.length)return null;return<section className="mt-2"><div className="flex items-baseline gap-4 px-4 md:px-12"><h3 className="text-lg font-semibold md:text-xl">{t}</h3>{onClear&&<button onClick={onClear} className="text-xs text-mut hover:text-brand">Clear all</button>}</div><Scroller>{items.map(m=><Card key={m.id} m={m} onRemove={onRemove}/>)}</Scroller></section>}
