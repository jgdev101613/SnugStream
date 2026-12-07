/**
 * Profile avatar image.
 */
import { dice } from '../../lib/avatars';

export const Av=({p,cls=''})=><img src={dice(p?.style,p?.seed||p?.name)} alt="" draggable={false} className={'object-cover bg-violet-200 flex-none '+cls}/>;
