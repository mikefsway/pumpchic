// Draft, not used by the shop yet: the wordless designs signed with one small mark.
// The wordless designs with one small signature. px: lettering size, the same on every garment.
const {designs:D}=require('./designs-chic');
const caps=(x,y,s,k,a='middle',ls=.34)=>`<text x="${x+(a==='middle'?s*ls/2:a==='end'?s*ls:0)}" y="${y}" font-family="Jost" font-weight="500" font-size="${s}" letter-spacing="${s*ls}" text-anchor="${a}" fill="${k}">HEAT PUMP CHIC</text>`;
const ital=(x,y,s,k,a='middle')=>`<text x="${x}" y="${y}" font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="${s}" text-anchor="${a}" fill="${k}">heat pump chic</text>`;
const add=(id,base,h,mark)=>D[id]={w:1000,h,draw:c=>D[base].draw(c)+mark(c.ink)};
add('ros-caps','rosace',1100,k=>caps(500,1088,30,k));
add('ros-ital','rosace',1110,k=>ital(500,1084,50,k));
D['ros-curve']={w:1000,h:1000,draw:c=>`<g transform="translate(40 0) scale(.92)">${D.rosace.draw(c)}</g><path id="rc" d="M20 460A480 480 0 0 0 980 460" fill="none"/><text font-family="Jost" font-weight="500" font-size="29" letter-spacing="10" fill="${c.ink}" text-anchor="middle"><textPath href="#rc" startOffset="50%">HEAT PUMP CHIC</textPath></text>`};
add('cha-caps','chaleur',1330,k=>caps(500,1318,30,k));
add('cha-ital','chaleur',1345,k=>ital(500,1312,50,k));
add('cha-side','chaleur',1320,k=>caps(909,1300,24,k,'end',.3));
add('maison-s','maison',1340,k=>caps(500,1328,30,'#7d2a2b'));
D['35-s']={w:1000,h:850,draw:c=>D['trente-cinq'].draw(c)+caps(470,835,48,c.ink)};
const big=(x,y,t,k)=>`<text x="${x}" y="${y}" font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="245" text-anchor="middle" fill="${k}">${t}</text>`;
D['words-s']={w:1000,h:610,draw:c=>big(462,240,'glorious',c.ink)+big(572,460,'warmth',c.ink)+caps(517,585,36,c.ink)};
