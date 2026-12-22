// The pump:chic print designs, as code. Each draws an SVG for one of two inks:
// 'light' prints on dark garments, 'dark' prints on pale ones.
// Run `node build-art.js` to turn them into the PNGs in assets/shop/art/.
const CORAL = '#ff4d4d', TEAL = '#0a5572', SKY = '#7cc6de', BUTTER = '#ffc94d', PINK = '#ff5fa2';
// The pale blue disappears on white cotton, so pale garments get a deeper one.
const blue = ink => (ink === INK ? '#2292bd' : SKY);
const CREAM = '#fff6e9', INK = '#141212';
const f = n => +n.toFixed(2);
const polar = (cx, cy, r, a) => [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];
const TAU = Math.PI * 2;

// A sound or heat wave: a smooth sine path.
function wave(x0, x1, y, amp, len, phase = 0) {
  let d = '';
  for (let x = x0; x <= x1; x += 4) d += (d ? 'L' : 'M') + f(x) + ' ' + f(y + amp * Math.sin((x - x0) / len * TAU + phase));
  return d;
}

// Swept fan blades, the motif the collection shares.
function blades(cx, cy, r0, r1, n, sweep, fill) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, w = TAU / n * .62;
    const [ax, ay] = polar(cx, cy, r0, a), [bx, by] = polar(cx, cy, r1, a + sweep);
    const [cx2, cy2] = polar(cx, cy, r1, a + sweep + w), [dx, dy] = polar(cx, cy, r0, a + w);
    const [m1x, m1y] = polar(cx, cy, (r0 + r1) / 2, a + sweep * .18), [m2x, m2y] = polar(cx, cy, (r0 + r1) / 2, a + sweep * .18 + w * 1.1);
    out += `<path fill="${fill}" d="M${ax} ${ay}Q${m1x} ${m1y} ${bx} ${by}A${r1} ${r1} 0 0 1 ${cx2} ${cy2}Q${m2x} ${m2y} ${dx} ${dy}Z"/>`;
  }
  return out;
}

const designs = {
  'fan-club': { w: 1000, h: 1000, draw(ink) {
    const c = 500, r = 408;
    const ring = `M${c} ${c - r}A${r} ${r} 0 1 1 ${c - .1} ${c - r}`;
    return `<circle cx="500" cy="500" r="492" fill="none" stroke="${ink}" stroke-width="14"/>
      <circle cx="500" cy="500" r="352" fill="none" stroke="${ink}" stroke-width="14"/>
      ${blades(500, 500, 92, 322, 11, 1.05, CORAL)}
      <circle cx="500" cy="500" r="74" fill="${ink}"/>
      <path id="r" d="${ring}" fill="none"/>
      <text font-family="Bowlby One" font-size="92" fill="${ink}"><textPath href="#r" textLength="2540" lengthAdjust="spacing">HEAT PUMP FAN CLUB • HEAT PUMP FAN CLUB • </textPath></text>`;
  } },

  'thirty-five': { w: 1000, h: 1030, draw(ink) {
    return `<g transform="translate(0 34)"><g fill="${ink}" font-family="Bodoni Moda" font-style="italic" text-anchor="middle">
      <text x="486" y="430" font-size="520" font-weight="800" letter-spacing="-22" fill="${CORAL}">35°</text>
      <text x="500" y="590" font-size="112" font-weight="500">is the new</text>
      <text x="500" y="880" font-size="330" font-weight="500" letter-spacing="-10">70°</text></g>
      <path d="M262 792L742 762" stroke="${CORAL}" stroke-width="16" stroke-linecap="round"/>
      <text x="500" y="976" text-anchor="middle" font-family="Josefin Sans" font-weight="600" font-size="36" letter-spacing="9" fill="${ink}">THE LOW FLOW COLLECTION</text></g>`;
  } },

  'three-for-one': { w: 1000, h: 1130, draw(ink) {
    // One unit of electricity in, about three units of heat out.
    const R = 158, dot = (x, y, fill) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${fill}"/>`;
    return `${dot(158, 158, ink)}
      <path d="M392 158H560M496 94L560 158L496 222" fill="none" stroke="${ink}" stroke-width="26"/>
      ${dot(842, 158, CORAL)}${dot(842, 500, CORAL)}${dot(842, 842, CORAL)}
      <g font-family="Anton" fill="${ink}"><text x="-6" y="640" font-size="250">ONE IN.</text>
      <text x="-6" y="882" font-size="250">THREE</text>
      <text x="-6" y="1124" font-size="250">OUT.</text></g>
      <text x="1000" y="1116" text-anchor="end" font-family="Barlow Condensed" font-weight="600" font-size="46" fill="${ink}">pump:chic</text>`;
  } },

  'compressor': { w: 1000, h: 1230, draw(ink) {
    const stops = [['THE BACK GARDEN', 'SOLD OUT'], ['BESIDE THE BINS', 'SOLD OUT'], ['THE SIDE RETURN', 'SOLD OUT'], ['A FLAT ROOF', 'SOLD OUT'], ['BEHIND THE SHED', 'EXTRA DATE']];
    let rays = '';
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48, l = i % 2 ? 268 : 236;
      const [x1, y1] = polar(500, 560, 208, a), [x2, y2] = polar(500, 560, l, a);
      rays += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${CORAL}" stroke-width="9"/>`;
    }
    return `<text x="500" y="222" text-anchor="middle" font-family="Pirata One" font-size="262" fill="${ink}" textLength="960" lengthAdjust="spacingAndGlyphs">Compressor</text>
      ${rays}<circle cx="500" cy="560" r="192" fill="none" stroke="${ink}" stroke-width="12"/>
      ${blades(500, 560, 48, 176, 7, 1.15, ink)}<circle cx="500" cy="560" r="36" fill="${CORAL}"/>
      <path d="M0 560H205M795 560H1000" stroke="${ink}" stroke-width="6"/>
      <g font-family="Pirata One" font-size="74" fill="${ink}" text-anchor="middle"><text x="102" y="536">Low</text><text x="102" y="628">Flow</text><text x="898" y="536">World</text><text x="898" y="628">Tour</text></g>
      <g font-family="Barlow Condensed" font-weight="600" font-size="58" fill="${ink}">${stops.map((s, i) => `<text x="120" y="${914 + i * 72}">${s[0]}</text><text x="880" y="${914 + i * 72}" text-anchor="end" fill="${i === 4 ? CORAL : ink}">${s[1]}</text>`).join('')}</g>`;
  } },

  'its-flue': { w: 1000, h: 820, draw(ink) {
    return `<g font-family="Yellowtail" text-anchor="middle" transform="translate(500 410) rotate(-7) scale(.86) translate(-500 -420)">
      <text x="440" y="300" font-size="268" fill="${ink}">It’s not me,</text>
      <text x="520" y="620" font-size="400" fill="${PINK}">it’s flue.</text>
      <path d="M180 712C400 668 690 668 900 690C720 690 560 704 470 736" fill="none" stroke="${PINK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  } },

  'the-loop': { w: 1000, h: 1000, draw(ink) {
    // The refrigeration cycle as a transit map. Hot side coral, cold side blue.
    const paper = ink === INK ? '#ffffff' : INK;
    const stop = (x, y) => `<circle cx="${x}" cy="${y}" r="40" fill="${paper}" stroke="${ink}" stroke-width="19"/>`;
    const t = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
    return `<g fill="none" stroke-width="58">
      <path d="M500 166H790Q930 166 930 306V674Q930 814 790 814H500" stroke="${CORAL}"/>
      <path d="M500 814H210Q70 814 70 674V306Q70 166 210 166H500" stroke="${blue(ink)}"/></g>
      ${stop(500, 166)}${stop(930, 610)}${stop(500, 814)}${stop(70, 370)}
      <g font-family="Overpass" font-weight="800" font-size="84" fill="${ink}">
      ${t(500, 84, 'Compressor')}${t(500, 936, 'Expansion valve')}${t(140, 384, 'Evaporator', 'start')}${t(860, 624, 'Condenser', 'end')}</g>
      <g font-family="Overpass" font-weight="600" font-size="46" fill="${ink}">
      ${t(140, 444, 'change for outside air', 'start')}${t(860, 684, 'change for warm radiators', 'end')}</g>`;
  } },

  'hum': { w: 1000, h: 400, draw(ink) {
    // "hmmmm", one line that gets quieter as it goes.
    let out = '', x = 26, a = 210, w = 122, sw = 44; const y = 290;
    out += `<path d="M${x} 26V${y}" stroke-width="${sw}"/>`;
    for (let i = 0; i < 40 && x + w < 990; i++) {
      out += `<path stroke-width="${f(sw)}" d="M${f(x)} ${y}V${f(y - a * .5)}C${f(x)} ${f(y - a)} ${f(x + w)} ${f(y - a)} ${f(x + w)} ${f(y - a * .5)}V${y}"/>`;
      x += w; a *= .85; w *= .885; sw *= .87;
    }
    return `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0"><stop offset="0" stop-color="${CORAL}"/><stop offset=".55" stop-color="${PINK}"/><stop offset="1" stop-color="${SKY}"/></linearGradient></defs>
      <g fill="none" stroke="url(#g)" stroke-linecap="round" stroke-linejoin="round">${out}</g>
      <text x="4" y="386" font-family="Josefin Sans" font-weight="600" font-size="58" fill="${ink}">quieter than you think</text>`;
  } },

  'side-return': { w: 1000, h: 1250, single: true, draw() {
    // A travel poster for the narrow bit down the side of the house. Carries its own
    // background, so one version suits every garment.
    let snow = '', seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) snow += `<circle cx="${f(40 + rnd() * 920)}" cy="${f(40 + rnd() * 760)}" r="${f(3 + rnd() * 6)}" fill="#fff" opacity="${f(.5 + rnd() * .5)}"/>`;
    let bricks = '';
    for (let r = 0; r < 13; r++) for (let c = 0; c < 6; c++) if ((r * 5 + c * 3) % 4 === 0) bricks += `<rect x="${600 + c * 62 + (r % 2) * 30}" y="${420 + r * 38}" width="46" height="14" fill="#a83237"/>`;
    const slats = Array.from({ length: 6 }, (_, i) => `<path d="M424 ${748 + i * 27}H466" stroke="#9fb6bf" stroke-width="8"/>`).join('');
    return `<defs><clipPath id="p"><rect width="1000" height="1250" rx="26"/></clipPath><clipPath id="s"><rect x="34" y="34" width="932" height="946" rx="8"/></clipPath>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3550"/><stop offset="1" stop-color="#2c86a3"/></linearGradient></defs>
      <g clip-path="url(#p)"><rect width="1000" height="1250" fill="${CREAM}"/><g clip-path="url(#s)">
      <rect width="1000" height="1000" fill="url(#sky)"/><circle cx="262" cy="232" r="96" fill="${CREAM}"/>
      <path d="M0 640L120 520L230 610L370 470L520 640V1000H0Z" fill="#1d6a86"/><path d="M120 520L160 553L120 566L88 552ZM370 470L418 524L370 548L322 516Z" fill="${CREAM}"/>
      <path d="M0 760Q160 640 330 730T640 740V1000H0Z" fill="#134f69"/>
      ${snow}<path d="M560 400L790 214L1000 384V1000H560Z" fill="${CORAL}"/><path d="M560 400H624V1000H560Z" fill="#c93a40"/>${bricks}
      <path d="M520 410L790 190L1010 370V318L790 138L484 392Z" fill="${CREAM}"/>
      <rect x="838" y="150" width="66" height="112" fill="#8f2a30"/><rect x="826" y="134" width="90" height="26" fill="${CREAM}"/>
      <rect x="700" y="452" width="190" height="196" fill="${BUTTER}"/><path d="M795 452V648M700 550H890" stroke="${CREAM}" stroke-width="13"/><rect x="684" y="642" width="222" height="24" fill="${CREAM}"/>
      <path d="M738 648q0-70 32-70t32 70z" fill="#8f2a30"/><circle cx="770" cy="562" r="21" fill="#8f2a30"/>
      <path d="M0 900Q260 858 560 890T1000 884V1000H0Z" fill="${CREAM}"/>
      <rect x="196" y="716" width="292" height="188" rx="14" fill="#eef3f4"/><path d="M412 716H474Q488 716 488 730V890Q488 904 474 904H412Z" fill="#c9d7dc"/>${slats}
      <circle cx="304" cy="810" r="79" fill="#143c4d"/>${blades(304, 810, 18, 70, 7, 1.1, '#7fb4c6')}<circle cx="304" cy="810" r="15" fill="#eef3f4"/>
      <path d="M190 716Q230 692 290 704T412 696T494 716Z" fill="#fff"/><rect x="222" y="902" width="44" height="16" fill="#143c4d"/><rect x="418" y="902" width="44" height="16" fill="#143c4d"/>
      ${[0, 1, 2].map(i => `<path d="${wave(52, 170, 770 + i * 42, 10, 60)}" fill="none" stroke="${CREAM}" stroke-width="9" stroke-linecap="round"/>`).join('')}
      </g>
      <text x="500" y="1088" text-anchor="middle" font-family="Limelight" font-size="112" fill="${TEAL}" textLength="900" lengthAdjust="spacingAndGlyphs">THE SIDE RETURN</text>
      <text x="500" y="1176" text-anchor="middle" font-family="Josefin Sans" font-weight="600" font-size="46" fill="${CORAL}">Bracing outside. Balmy within.</text></g>`;
  } },

  'little-pump': { w: 1000, h: 1030, draw(ink) {
    const face = '#143c4d';
    return `<g transform="translate(0 24)"><g stroke="${face}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round">
      <path d="M250 640V760M750 640V760" stroke="${ink}" stroke-width="34"/><path d="M214 766H280M720 766H786" stroke="${ink}" stroke-width="34"/>
      <path d="M96 420Q30 400 34 320M904 420Q972 392 962 300" fill="none" stroke="${ink}" stroke-width="34"/>
      <rect x="100" y="180" width="800" height="470" rx="86" fill="#ffffff"/>
      <circle cx="400" cy="415" r="196" fill="${SKY}"/></g>
      ${blades(400, 415, 60, 180, 9, .9, '#a9dcec')}
      <path d="M690 300H820M690 360H820M690 420H820M690 480H820M690 540H820" stroke="#c9d7dc" stroke-width="22" stroke-linecap="round"/>
      <g fill="${face}"><circle cx="330" cy="392" r="26"/><circle cx="470" cy="392" r="26"/></g><circle cx="339" cy="383" r="9" fill="#fff"/><circle cx="479" cy="383" r="9" fill="#fff"/>
      <path d="M348 450Q400 512 452 450Z" fill="${face}" stroke="${face}" stroke-width="14" stroke-linejoin="round"/>
      <ellipse cx="284" cy="446" rx="28" ry="18" fill="${PINK}"/><ellipse cx="516" cy="446" rx="28" ry="18" fill="${PINK}"/>
      <path d="M430 186Q392 40 520 30Q600 26 600 112Q600 186 660 186Z" fill="${CORAL}" stroke="${face}" stroke-width="22" stroke-linejoin="round"/><circle cx="508" cy="38" r="38" fill="#fff" stroke="${face}" stroke-width="20"/><rect x="386" y="158" width="312" height="60" rx="30" fill="#fff" stroke="${face}" stroke-width="20"/>
      <text x="500" y="970" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="168" fill="${ink}" textLength="980" lengthAdjust="spacingAndGlyphs">small but warm</text></g>`;
  } },

  'defrost': { w: 1000, h: 860, draw(ink) {
    const drips = [[60, 74], [172, 130], [262, 60], [398, 156], [520, 84], [640, 122], [742, 58], [866, 142], [944, 70]];
    let flake = '';
    for (let i = 0; i < 6; i++) flake += `<g transform="rotate(${i * 60} 500 116)"><path d="M500 116V14M500 52L472 28M500 52L528 28M500 82L482 66M500 82L518 66" fill="none" stroke="${blue(ink)}" stroke-width="16" stroke-linecap="round"/></g>`;
    return `${flake}
      <text x="500" y="346" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="112" fill="${ink}">sorry, I’m in my</text>
      <g fill="${blue(ink)}">${drips.map(([x, l]) => `<path d="M${x - 24} 566V${566 + l}a24 24 0 0 0 48 0V566Z"/>`).join('')}</g>
      <text x="500" y="620" text-anchor="middle" font-family="Bagel Fat One" font-size="300" fill="${blue(ink)}" textLength="996" lengthAdjust="spacingAndGlyphs">defrost</text>
      <text x="500" y="850" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="112" fill="${ink}">cycle</text>`;
  } },
};
module.exports = { designs, INK, CREAM };
