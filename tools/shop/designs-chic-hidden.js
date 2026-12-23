// Draft, not used by the shop yet. Needs Playwright and @fontsource/jost (set FONTS to its folder).
// Call prepare([ids]) first, then pass each design its mask: draw({ ink, mask: masks[id] }).
// "heat pump chic" carried only by the thickness of the lines, as on an engraved banknote.
const {designs:D}=require('./designs-chic');
const TAU=Math.PI*2,f=n=>+n.toFixed(2),line=p=>'M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L');
const smooth=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t));
function strip(pts,ws){const L=[],R=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,w=ws[i]/2;L.push([p[0]-dy/m*w,p[1]+dx/m*w]);R.push([p[0]+dy/m*w,p[1]-dx/m*w])});return line(L.concat(R.reverse()))+'Z'}
// mask(x,y) gives 0..1 inside the lettering. lo/hi: share of the pitch that is inked outside/inside it.
const rosace=(o={})=>({w:1000,h:1000,mask:{font:o.font||"800 270px Jost",rows:o.rows||[['HEAT',500,318],['PUMP',500,500],['CHIC',500,682]],w:o.tw||640,cap:o.cap||176,...o.m},draw(c){
  const {n=132,sweep=1.75,r0=58,r1=490,lo=.34,hi=.6}=o;let d='';
  for(let i=0;i<n;i++){const s=[0,.13][i%2],pts=[],ws=[];
    for(let k=0;k<=420;k++){const t=s+(1-s)*k/420,r=r0+(r1-r0)*t,a=i*TAU/n+sweep*Math.pow(t,1.35);const x=500+r*Math.cos(a),y=500+r*Math.sin(a);
      const slope=sweep*1.35*Math.pow(t,.35)/(r1-r0),pitch=TAU*r/n/Math.hypot(1,r*slope)*(1+(1-smooth(clamp((t-.1)/.08))));
      const env=Math.min(1,(1-t)/.1+.25);pts.push([x,y]);ws.push(Math.max(1.6,pitch*(lo+(hi-lo)*c.mask(x,y))*env));}
    d+=strip(pts,ws)}
  return `<path d="${d}" fill="${c.ink}"/>`}});
const chaleur=(o={})=>({w:1000,h:1240,mask:{font:o.font||"800 270px Jost",rows:o.rows||[['HEAT',500,330],['PUMP',500,640],['CHIC',500,950]],w:o.tw||760,cap:o.cap||250,fill:.76,...o.m},draw(c){
  const {n=58,lo=.34,hi=.62,flow=1}=o;let d='';const X=(u,t)=>{const g=Math.pow(smooth(clamp((t-.1)/.9)),1.2);return 100+u*800+g*92*Math.sin(t*9.4+u*2.6)};
  for(let i=0;i<n;i++){const u=i/(n-1),pts=[],ws=[];
    for(let k=0;k<=480;k++){const t=k/480,x=X(u,t),y=1232-t*1224,pitch=(X(u+.004,t)-X(u-.004,t))/.008/(n-1);
      const mx=flow?100+u*800:x;pts.push([x,y]);ws.push(Math.max(2,pitch*(lo+(hi-lo)*c.mask(mx,y))*(1-.25*t)));}
    d+=strip(pts,ws)}
  return `<path d="${d}" fill="${c.ink}"/>`}});
const GAP=1.5,STEP=TAU/(12+3*GAP); // wide gaps, or the end of CHIC runs into HEAT and it reads CHEAT
const ring={ring:{text:'HEAT PUMP CHIC ',r:305,step:STEP,gap:GAP,start:-1.5*STEP},cellW:98,cap:200,blur:4};
Object.assign(D,{'rosace-r':rosace({n:120,r0:92,m:ring,lo:.37,hi:.52}),'rosace-r2':rosace({n:120,r0:92,m:ring,lo:.38,hi:.5}),'rosace-l':rosace({n:120,rows:[['HEAT',500,275],['PUMP',500,500],['CHIC',500,725]],tw:700,cap:205,lo:.36,hi:.56}),
 'chaleur-b':chaleur({n:66,lo:.37,hi:.53,rows:[['HEAT',500,345],['PUMP',500,655],['CHIC',500,965]]}),'chaleur-b2':chaleur({n:66,lo:.38,hi:.51,rows:[['HEAT',500,345],['PUMP',500,655],['CHIC',500,965]]})});
const G=(x,y,t,k,s=245)=>`<text x="${x}" y="${y}" font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="${s}" text-anchor="middle" fill="${k}">${t}</text>`;
const J=(x,y,s,t,k,o)=>`<text x="${x}" y="${y}" font-family="Jost" font-weight="500" font-size="${s}" fill="${k}" ${o}>${t}</text>`;
const pair=k=>G(462,240,'glorious',k)+G(572,460,'warmth',k);
Object.assign(D,{
 // a rule under the words that is really very small lettering, like the microprint on a banknote
 'words-rule':{w:1000,h:570,draw:c=>pair(c.ink)+J(262,532,19,Array(4).fill('HEAT PUMP CHIC').join(' · '),c.ink,'textLength="640" lengthAdjust="spacing"')},
 // the maker's name, as on a perfume label
 'words-label':{w:1000,h:610,draw:c=>pair(c.ink)+J(517,575,30,'HEAT PUMP CHIC',c.ink,'text-anchor="middle" letter-spacing="13"')},
 // the dot of the i becomes a small fan
 'words-fan':{w:1000,h:570,draw:c=>pair(c.ink).replace('glorious','glor\u0131ous')+`<g transform="translate(${c.dx||590} ${c.dy||62}) scale(.066) translate(-500 -500)">${D['rosace-dot'].draw(c)}</g>`+J(262,532,19,Array(4).fill('HEAT PUMP CHIC').join(' · '),c.ink,'textLength="640" lengthAdjust="spacing"')},
 'rosace-dot':{w:1000,h:1000,draw:c=>{let d='';for(let i=0;i<12;i++){const p=[],w=[];for(let k=0;k<=40;k++){const t=k/40,r=110+390*t,a=i*TAU/12+1.1*Math.pow(t,1.3);p.push([500+r*Math.cos(a),500+r*Math.sin(a)]);w.push(40+95*Math.sin(Math.PI*Math.pow(t,1.1)))}d+=strip(p,w)}return `<path d="${d}" fill="${c.ink}"/>`}},
});
const fs=require('fs'),{chromium}=require('playwright');const F=process.env.FONTS||__dirname+'/node_modules/@fontsource';
const face=w=>`@font-face{font-family:Jost;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/jost/files/jost-latin-${w}-normal.woff2`).toString('base64')})}`;
// Draw the lettering, stretched to the size asked for and softened, and return a lookup.
async function masks(p,ids){const out={};for(const id of ids){const d=D[id];if(!d.mask)continue;const b64=await p.evaluate(async({m,w,h})=>{await document.fonts.load(m.font);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.font=m.font;x.filter=`blur(${m.blur||5}px)`;x.fillStyle='#000';const H=x.measureText('H').actualBoundingBoxAscent;
 // each letter gets its own cell, so the columns line up whatever the letter's natural width
 const glyph=(ch,cellW)=>{const b=x.measureText(ch),gw=b.actualBoundingBoxRight+b.actualBoundingBoxLeft,sy=m.cap/H,sx=ch==='I'?sy:Math.max(sy*.72,Math.min(sy*1.35,cellW/gw));x.scale(sx,sy);x.fillText(ch,-gw/2+b.actualBoundingBoxLeft,H/2)};
 if(m.ring){const {text,r,step,start,gap}=m.ring;let a=start;for(const ch of text){if(ch!==' '){x.save();x.translate(w/2,h/2);x.rotate(a);x.translate(0,-r);glyph(ch,m.cellW);x.restore();a+=step}else a+=step*gap}}
 else for(const [t,cx,cy] of m.rows){const cell=m.w/t.length;[...t].forEach((ch,i)=>{x.save();x.translate(cx-m.w/2+cell*(i+.5),cy);glyph(ch,cell*(m.fill||.8));x.restore()})}
 const a=x.getImageData(0,0,w,h).data;let s='';for(let i=3;i<a.length;i+=4)s+=String.fromCharCode(a[i]);return btoa(s)},{m:d.mask,w:d.w,h:d.h});const B=Buffer.from(b64,'base64');out[id]=(X,Y)=>{X=Math.round(X);Y=Math.round(Y);return X<0||Y<0||X>=d.w||Y>=d.h?0:B[Y*d.w+X]/255}}return out}
exports.prepare=async ids=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(`<style>${face(800)}</style>x`);const m=await masks(p,ids);await b.close();return m};
