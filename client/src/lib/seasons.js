/** Which seasonal theme is active? (admin setting + current month). Dry: Dec–May, Rainy: Jun–Nov, Christmas: Sep–Dec. */
export const seasonOf=(t,d=new Date())=>{t=t||{};const mo=d.getMonth(),mode=t.mode||'auto',x=t.xmas||'auto';return{season:mode==='off'?'':mode==='auto'?(mo>=11||mo<=4?'dry':'rainy'):mode,xmas:x==='on'||(x==='auto'&&mo>=8)}};
