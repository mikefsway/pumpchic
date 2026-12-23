// Draws a picture of a mug with each design on it, for the shop: assets/shop/mugs/<design>.webp.
// (Teemill's own mug picture shows the side unrolled flat, which looks odd.)
// Run it after changing a design, or its size or White ink in config.js.
// Needs Playwright with Chromium, Pillow and three:  npm i three
// Usage: THREE=path/to/node_modules/three node build-mugs.js
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const SHOP = path.join(__dirname, '../../assets/shop'), OUT = path.join(SHOP, 'mugs');
const THREE_DIR = process.env.THREE || path.join(__dirname, 'node_modules/three');
global.window = {}; require(path.join(SHOP, 'config.js'));
const mug = JSON.parse(fs.readFileSync(path.join(SHOP, 'catalogue.json'))).garments.find(g => g.type === 'Mug');
const areaRatio = (mug.area.w * mug.size[0]) / (mug.area.h * mug.size[1]);

const scene = async ({ areaRatio, designs }) => {
  const T = await import('three'), { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  // Millimetres: an ordinary 11oz mug.
  const R = 41, H = 95, PRINT_H = 79, PRINT_W = PRINT_H * areaRatio, W = 1440, HH = 1516;
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.setSize(W, HH); gl.toneMapping = T.NoToneMapping; document.body.append(gl.domElement);
  const sc = new T.Scene(); sc.environment = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .06).texture; sc.environmentIntensity = .62;
  const key = new T.DirectionalLight('#fff', 1.25); key.position.set(-160, 190, 260); sc.add(key);
  const china = new T.MeshPhysicalMaterial({ color: '#f7f6f4', roughness: .32, clearcoat: .5, clearcoatRoughness: .2, side: T.DoubleSide });
  const v = (x, y) => new T.Vector2(x, y), arc = (cx, cy, r, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => v(cx + r * Math.cos(a + (b - a) * i / n), cy + r * Math.sin(a + (b - a) * i / n)));
  const P = Math.PI, side = [v(0, 1.5), v(33, 1.5), v(34, 0), ...arc(R - 5, 5, 5, -P / 2, 0), ...arc(R - 1.7, H - 1.7, 1.7, 0, P), v(R - 3.4, 9), ...arc(R - 9.4, 9, 6, 0, -P / 2).slice(1), v(0, 3)];
  sc.add(new T.Mesh(new T.LatheGeometry(side, 256), china));
  // The handle, then the design, are placed by angle. The camera looks along z at the middle of the design.
  const off = (.77 - .5) * PRINT_W / R; // how far the design sits round from the point opposite the handle
  const curve = new T.CatmullRomCurve3([[37, 77], [47, 79.5], [60, 77], [69, 66], [70, 50], [65, 34], [54, 23.5], [45, 19.5], [37, 19]].map(([x, y]) => new T.Vector3(x, y, 0)));
  const n = 160, m = 40, pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), nx = -t.y, ny = t.x, ends = 1 + .35 * Math.pow(Math.abs(i / n - .5) * 2, 6);
    for (let k = 0; k <= m; k++) { const a = k / m * 2 * P, u = Math.cos(a) * 4 * ends, w = Math.sin(a) * 7 * ends; pos.push(p.x + nx * u, p.y + ny * u, w); }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const handle = new T.Mesh(hg, china); handle.rotation.y = P / 2 - off; sc.add(handle);
  // Soft shadow on the table.
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  const gr = c.createRadialGradient(256, 256, 0, 256, 256, 256); [[0, .5], [.62, .42], [.74, .2], [.87, .05], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(40,36,34,${a})`)); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
  const shadow = new T.Mesh(new T.PlaneGeometry(118, 118), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); shadow.rotation.x = -P / 2; shadow.position.set(5, -.2, 2); sc.add(shadow);
  const cam = new T.PerspectiveCamera(15, W / HH, 10, 2000); cam.position.set(9, 150, 560); cam.lookAt(9, 45, 0);
  const out = {};
  for (const d of designs) {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = d.src; });
    const w = Math.min(d.scale * .45, d.ratio / areaRatio * .8), wide = w * PRINT_W, tall = wide / d.ratio; // as in place(), shop.js
    const a = document.createElement('canvas'); a.width = 2000; a.height = Math.round(2000 / d.ratio); const x = a.getContext('2d');
    x.drawImage(img, 0, 0, a.width, a.height); if (d.ink) { x.globalCompositeOperation = 'source-in'; x.fillStyle = d.ink; x.fillRect(0, 0, a.width, a.height); }
    const tex = new T.CanvasTexture(a); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16;
    const print = new T.Mesh(new T.CylinderGeometry(R + .06, R + .06, tall, 128, 1, true, -wide / R / 2, wide / R), new T.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: .32, clearcoat: .5, clearcoatRoughness: .2 }));
    print.position.y = H / 2; sc.add(print); gl.render(sc, cam); out[d.id] = gl.domElement.toDataURL('image/png'); sc.remove(print);
  }
  return out;
};

(async () => {
  const types = { '.js': 'text/javascript', '.png': 'image/png' };
  const server = http.createServer((q, s) => {
    if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end('<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>'); }
    const f = q.url.startsWith('/three/') ? path.join(THREE_DIR, q.url.slice(7)) : path.join(SHOP, q.url);
    if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
    s.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(s);
  }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await b.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const designs = window.PUMPCHIC_SHOP.designs.map(d => { const ink = d.on.White; return { id: d.id, ratio: d.ratio, scale: d.scale, ink: ink[0] === '#' ? ink : null, src: `/art/${d.id}${ink[0] === '#' ? '' : '-' + ink}.png` }; });
  const shots = await page.evaluate(scene, { areaRatio, designs });
  await b.close(); server.close(); fs.mkdirSync(OUT, { recursive: true });
  for (const [id, url] of Object.entries(shots)) fs.writeFileSync(`${OUT}/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
  require('child_process').execFileSync('python3', ['-c', `
import glob, os, sys
from PIL import Image
for f in glob.glob(sys.argv[1] + "/*.png"):
    Image.open(f).resize((720, 758), Image.LANCZOS).save(f[:-4] + ".webp", quality=88, method=6); os.remove(f)`, OUT], { stdio: 'inherit' });
})().catch(e => { console.error(e); process.exit(1); });
