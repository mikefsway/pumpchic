// "glorious warmth" worked into the abstract designs.
const {designs:D}=require('./designs-chic');
const T=(x,y,s,t,ink,o='')=>`<text x="${x}" y="${y}" font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="${s}" text-anchor="middle" fill="${ink}" ${o}>${t}</text>`;
const at=(id,c,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${D[id].draw(c)}</g>`;
Object.assign(D,{
 'rosace-under':{w:1000,h:1190,draw:c=>at('rosace',c,0,0,1)+T(500,1150,118,'glorious warmth',c.ink)},
 'rosace-ring':{w:1000,h:1000,draw:c=>at('rosace',c,130,130,.74)+`<path id="ring" d="M500 928A428 428 0 1 1 500.1 928" fill="none"/><text font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="92" fill="${c.ink}"><textPath href="#ring" textLength="2660" lengthAdjust="spacing">glorious warmth · glorious warmth · glorious warmth · </textPath></text>`},
 'rosace-split':{w:1000,h:1500,draw:c=>T(500,205,215,'glorious',c.ink)+at('rosace',c,60,300,.88)+T(500,1420,215,'warmth',c.ink)},
 'chaleur-foot':{w:1000,h:1440,draw:c=>at('chaleur',c,0,0,1)+T(500,1390,122,'glorious warmth',c.ink)},
 'chaleur-rise':{w:1000,h:1330,draw:c=>at('chaleur',c,110,0,.78)+T(500,1100,205,'glorious',c.ink)+T(500,1290,205,'warmth',c.ink)},
 'un-trois-foot':{w:1000,h:1690,draw:c=>at('un-trois',c,0,0,1)+T(500,1652,122,'glorious warmth',c.ink)},
 'un-trois-side':{w:1000,h:1000,draw:c=>at('un-trois',c,-70,0,.6667)+T(0,0,158,'glorious warmth',c.ink,'transform="translate(715 500) rotate(-90)" textLength="960"')},
 'murmure-words':{w:1000,h:430,draw:c=>T(505,150,126,'glorious warmth',c.ink)+at('murmure',c,90,200,.82)},
 'words':{w:1000,h:560,draw:c=>T(462,240,245,'glorious',c.ink)+T(572,460,245,'warmth',c.ink)},
});
