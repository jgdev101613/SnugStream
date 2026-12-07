/**
 * Muted preview clip starting at a random timestamp (cards and hero).
 */
import { url } from '../../lib/api';

export const Teaser=({m,onPlay,muted=true})=><video ref={el=>{if(el)el.muted=muted}} className="absolute inset-0 h-full w-full object-cover" src={url(m)} muted autoPlay loop playsInline onPlaying={onPlay} onLoadedMetadata={e=>e.target.currentTime=e.target.duration*(.12+Math.random()*.6)}/>;
