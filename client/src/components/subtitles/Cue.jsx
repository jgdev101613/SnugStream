/**
 * Renders the current subtitle line with the user's style (player + preview).
 */
import { subCss } from '../../lib/subtitles';

export const Cue=({text,c,u='vw'})=>{const{win,txt}=subCss(c,u);return<div className="absolute pointer-events-none text-center" style={{bottom:c.pos+'%',left:50+c.posX+'%',transform:'translateX(-50%)',width:'max-content',maxWidth:c.maxW+'%'}}><div style={win}><span style={txt}>{text}</span></div></div>};
