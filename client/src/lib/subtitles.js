/**
 * Subtitle styling: defaults, presets, option list (SPEC/TABS), CSS builder and VTT parser. Add a subtitle option = add it to DEF, SPEC and TABS, then use it in subCss.
 */
export const DEF={size:28,color:'#ffffff',opacity:1,font:'Poppins',weight:600,italic:false,underline:false,upper:false,lineH:1.35,spacing:0,wordSp:0,align:'center',edge:'shadow',edgeColor:'#000000',edgeSize:2,shX:0,shY:2,shBlur:4,stroke:0,strokeColor:'#000000',bg:'#000000',bgOp:.55,blur:0,radius:8,padX:12,padY:4,lineBg:true,winBg:'#000000',winOp:0,winPad:8,maxW:80,pos:8,posX:0,delay:0};

export const PRE={Default:{},Classic:{bgOp:0,edge:'outline',edgeSize:2,weight:500,font:'Arial'},Cinema:{color:'#ffe14d',bgOp:0,edge:'shadow',shBlur:6,shY:3,weight:600,font:'Georgia',italic:true},Anime:{bgOp:0,edge:'outline',edgeSize:3,weight:800,size:32,font:'Trebuchet MS'},'Big print':{size:42,bgOp:.8,weight:700,radius:12,padX:18,padY:8},Minimal:{size:22,bgOp:0,edge:'shadow',weight:500,shBlur:8},Retro:{font:'Courier New',color:'#7CFF8A',bgOp:.85,radius:2,weight:700,edge:'none'},'Window box':{bgOp:0,winOp:.7,winPad:14,radius:14,edge:'none',maxW:70}};

export const FONTS=['Poppins','system-ui','Arial','Georgia','Times New Roman','Verdana','Trebuchet MS','Courier New','Impact','Comic Sans MS'];

export const SPEC={size:['Size','r',12,80,1],weight:['Weight','r',300,900,100],color:['Colour','c'],opacity:['Opacity','r',.2,1,.05],font:['Font','s',FONTS],italic:['Italic','t'],underline:['Underline','t'],upper:['UPPERCASE','t'],lineH:['Line height','r',1,2.4,.05],spacing:['Letter spacing','r',-1,8,.5],wordSp:['Word spacing','r',0,20,1],align:['Align','s',['left','center','right']],
 edge:['Style','s',['none','shadow','outline','raised','depressed','glow']],edgeColor:['Colour','c'],edgeSize:['Edge size','r',1,8,.5],shX:['Shadow X','r',-10,10,1],shY:['Shadow Y','r',-10,10,1],shBlur:['Shadow blur','r',0,24,1],stroke:['Text stroke','r',0,6,.5],strokeColor:['Stroke colour','c'],
 bg:['Colour','c'],bgOp:['Opacity','r',0,1,.05],blur:['Blur','r',0,20,1],radius:['Radius','r',0,30,1],padX:['Padding X','r',0,40,1],padY:['Padding Y','r',0,24,1],lineBg:['Box per line','t'],
 winBg:['Window colour','c'],winOp:['Window opacity','r',0,1,.05],winPad:['Window padding','r',0,40,1],maxW:['Max width %','r',30,100,1],pos:['From bottom %','r',0,40,1],posX:['Horizontal %','r',-40,40,1],delay:['Delay (s)','r',-15,15,.1]};

export const TABS={Presets:[],Text:['size','weight','color','opacity','font','italic','underline','upper','lineH','spacing','wordSp','align'],Edge:['edge','edgeColor','edgeSize','shX','shY','shBlur','stroke','strokeColor'],Box:['bg','bgOp','blur','radius','padX','padY','lineBg'],Window:['winBg','winOp','winPad','maxW'],Position:['pos','posX','delay']};

export const hexa=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};

/** Turns the saved subtitle style into CSS. u = "vw" in the player, "cqw" in the settings preview (same proportions). */
export const subCss=(c,u)=>{const e=c.edgeColor,s=c.edgeSize,D=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]],E={none:'none',shadow:`${c.shX}px ${c.shY}px ${c.shBlur}px ${e}`,outline:D.map(([x,y])=>`${x*s}px ${y*s}px 0 ${e}`).join(','),raised:`${s}px ${s}px 0 ${e},${s*2}px ${s*2}px ${c.shBlur}px ${e}`,depressed:`${-s}px ${-s}px 0 ${e},${s}px ${s}px 0 #fff5`,glow:`0 0 ${s*3}px ${e},0 0 ${s*7}px ${e}`},fs=`${c.size/16}${u}`;
 return{win:{background:hexa(c.winBg,c.winOp),padding:c.winPad,borderRadius:c.radius+4},txt:{fontSize:u==='vw'?`max(13px,${fs})`:fs,color:c.color,opacity:c.opacity,fontFamily:c.font,fontWeight:c.weight,fontStyle:c.italic?'italic':'normal',textDecoration:c.underline?'underline':'none',textTransform:c.upper?'uppercase':'none',lineHeight:c.lineH,letterSpacing:c.spacing+'px',wordSpacing:c.wordSp+'px',textAlign:c.align,textShadow:E[c.edge],WebkitTextStroke:c.stroke?`${c.stroke}px ${c.strokeColor}`:undefined,paintOrder:'stroke fill',background:hexa(c.bg,c.bgOp),backdropFilter:c.blur?`blur(${c.blur}px)`:undefined,padding:`${c.padY}px ${c.padX}px`,borderRadius:c.radius,whiteSpace:'pre-line',display:c.lineBg?'inline':'inline-block',boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone'}}};

export const SAMPLES=[['One line','Everything is going to be fine.'],['Two lines','I never thought it would end like this,\nbut here we are.'],['Long','We have been waiting for this moment for years, and nobody is going to take it away from us now.']];

export const ts=t=>t.trim().split(':').reduce((a,v)=>a*60+parseFloat(v),0);

export const parseVtt=x=>x.replace(/\r/g,'').split(/\n\n+/).map(b=>{const l=b.split('\n'),i=l.findIndex(z=>z.includes('-->'));if(i<0)return null;const[a,c]=l[i].split('-->');return{s:ts(a),e:ts(c.trim().split(' ')[0]),t:l.slice(i+1).join('\n').replace(/<[^>]+>/g,'')}}).filter(Boolean);
