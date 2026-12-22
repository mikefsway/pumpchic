// Proposed replacement for designs.js. Not used by the shop yet.
// The chic set, as code. Each draws an SVG 1000 units wide from the colours it is given:
// { ink, accent, ground }. No jokes, no captions.
const TAU = Math.PI * 2, f = n => +n.toFixed(2);
const polar = (cx, cy, r, a) => [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];
const line = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
const smooth = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));

// A filled ribbon along a path, with its width given at each point: a pen stroke, not a uniform line.
function ribbon(pts, width) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = width(i / (pts.length - 1), dx / m, dy / m) / 2;
    L.push([p[0] - dy / m * w, p[1] + dx / m * w]); R.push([p[0] + dy / m * w, p[1] - dx / m * w]);
  });
  return line(L.concat(R.reverse())) + 'Z';
}
// Fan lines that swell and thin as they sweep out from the hub.
function rosace(cx, cy, r0, r1, n, sweep, w, fill) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const pts = Array.from({ length: 60 }, (_, k) => { const t = k / 59; return polar(cx, cy, r0 + (r1 - r0) * t, i * TAU / n + sweep * Math.pow(t, 1.35)); });
    d += ribbon(pts, t => w * (.35 + 1.15 * Math.sin(Math.PI * Math.pow(t, 1.25))));
  }
  return `<path d="${d}" fill="${fill}"/>`;
}

const designs = {
  // Heat pump, in French, set like a fashion title.
  'pompe': { w: 1000, h: 190, draw: ({ ink }) => `<text x="500" y="128" text-anchor="middle" font-family="Bodoni Moda" font-style="italic" font-weight="500" font-size="138" textLength="950" fill="${ink}">pompe à chaleur</text>` },

  // The flow temperature, treated like a perfume number.
  'trente-cinq': { w: 1000, h: 680, draw: ({ ink }) => `<text x="428" y="652" text-anchor="middle" font-family="Bodoni Moda" font-weight="500" font-size="800" letter-spacing="-40" fill="${ink}">35</text><circle cx="918" cy="130" r="66" fill="none" stroke="${ink}" stroke-width="15"/>` },

  'rosace': { w: 1000, h: 1000, draw: ({ ink }) => rosace(500, 500, 92, 490, 54, 1.75, 11, ink) },

  // Radiator columns at the foot, loosening into warm air as they rise.
  'chaleur': { w: 1000, h: 1240, draw({ ink }) {
    let d = ''; const n = 23;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), x = 100 + u * 800, pts = [];
      for (let k = 0; k <= 240; k++) {
        const t = k / 240, g = Math.pow(smooth(clamp((t - .1) / .9)), 1.2);
        pts.push([x + g * 92 * Math.sin(t * 9.4 + u * 2.6), 1232 - t * 1224]);
      }
      d += ribbon(pts, t => 19 - 12 * smooth(clamp((t - .08) / .92)));
    }
    return `<path d="${d}" fill="${ink}"/>`;
  } },

  // One unit in, three out.
  'un-trois': { w: 1000, h: 1500, draw: ({ ink, accent }) => [ink, accent, accent, accent].map((c, i) => {
    const y = 4 + i * 374; // four half discs, like stacked bowls
    return `<path d="M134 ${y}H866A366 366 0 0 1 134 ${y}Z" fill="${c}"/>`;
  }).join('') },

  // A sound dying away, as one pen stroke.
  'murmure': { w: 1000, h: 300, draw({ ink }) {
    const pts = []; let ph = -Math.PI / 2, x = 0; const N = 3000;
    for (let k = 0; k <= N; k++) {
      const t = k / N, a = 134 * Math.pow(1 - t, 1.5) * smooth(clamp(t / .075));
      ph += TAU * 10.5 / N; x += .46 * (1.15 - .3 * t);
      pts.push([x + a * .5 * Math.cos(ph) , 150 - a * Math.sin(ph)]);
    }
    const lo = Math.min(...pts.map(p => p[0])), hi = Math.max(...pts.map(p => p[0]));
    const fit = pts.map(p => [14 + (p[0] - lo) / (hi - lo) * 974, p[1]]);
    return `<path d="${ribbon(fit, (t, dx, dy) => (4.5 + 13 * Math.pow(clamp(dy), 1.4)) * (1 - .45 * t))}" fill="${ink}" fill-rule="nonzero"/>`;
  } },

  // A courtyard at the end of the afternoon.
  'maison': { w: 1000, h: 1250, draw({ pal = ['#e9a48f', '#c9573f', '#7d2a2b', '#f6e7d3', '#f2c9b4'] }) {
    const [mid, warm, deep, pale, blush] = pal;
    return `<defs><clipPath id="m"><path d="M0 1250V500A500 500 0 0 1 1000 500V1250Z"/></clipPath></defs><g clip-path="url(#m)">
      <rect width="1000" height="1250" fill="${blush}"/><circle cx="668" cy="338" r="150" fill="${pale}"/>
      <path d="M842 700C770 640 800 380 842 250C884 380 914 640 842 700Z" fill="${deep}"/><path d="M944 700C892 650 914 470 944 376C974 470 996 650 944 700Z" fill="${deep}"/>
      <rect x="380" y="640" width="620" height="380" fill="${mid}"/><rect y="430" width="380" height="590" fill="${warm}"/>
      <path d="M90 1020V716A95 95 0 0 1 280 716V1020Z" fill="${deep}"/>
      <rect y="1020" width="1000" height="230" fill="${pale}"/><path d="M500 1096H880L640 1250H180Z" fill="${mid}"/>
      <rect x="500" y="812" width="380" height="264" fill="${pale}"/><rect x="786" y="812" width="94" height="264" fill="${blush}"/>
      <circle cx="643" cy="944" r="104" fill="${deep}"/>${rosace(643, 944, 20, 96, 18, 1.3, 5.5, pale)}
      <rect x="528" y="1076" width="46" height="22" fill="${deep}"/><rect x="806" y="1076" width="46" height="22" fill="${deep}"/></g>`;
  } },

  // A silk scarf: fan rosettes tied together with looping copper pipe, where a scarf would have bridles.
  'carre': { w: 1000, h: 1000, draw({ ink, accent }) {
    // The pipe is laid piece by piece, so each crossing passes over the last.
    let pipe = ''; const N = 240, at = k => { const a = k / N * TAU; const [x, y] = polar(500, 500, 300, a), [p, q] = polar(0, 0, 74, -7 * a); return [x + p, y + q]; };
    for (let k = 0; k < N; k += 2) { const d = line([k - .5, k, k + 1, k + 2, k + 2.5].map(at)); pipe += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="27"/><path d="${line([k - 1, k, k + 1, k + 2, k + 2.5].map(at))}" fill="none" stroke="${accent}" stroke-width="15"/>`; }
    let rest = '';
    for (let i = 0; i < 4; i++) {
      let g = `${rosace(158, 158, 14, 66, 18, 1.4, 5.5, ink)}<circle cx="158" cy="158" r="76" fill="none" stroke="${ink}" stroke-width="5"/>`;
      for (let k = 0; k < 29; k++) g += `<circle cx="${f(66 + (k + .5) * 868 / 29)}" cy="37" r="7.5" fill="${accent}"/>`;
      rest += `<g transform="rotate(${i * 90} 500 500)">${g}</g>`;
    }
    return `<rect x="7" y="7" width="986" height="986" fill="none" stroke="${ink}" stroke-width="12"/><rect x="66" y="66" width="868" height="868" fill="none" stroke="${ink}" stroke-width="5"/>${rest}${pipe}
      <circle cx="500" cy="500" r="196" fill="none" stroke="${ink}" stroke-width="6"/>${rosace(500, 500, 38, 180, 34, 1.6, 8, ink)}`;
  } },
};
module.exports = { designs };
