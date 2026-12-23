// Renders designs.js to transparent PNGs: a print file and a small preview of each.
// Needs Playwright with Chromium, Pillow for the last step, and the fonts:
//   npm i @fontsource/{bodoni-moda,jost}
// Usage: FONTS=path/to/node_modules/@fontsource node build-art.js [design ...]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { designs } = require('./designs');
const OUT = path.join(__dirname, '../../assets/shop/art');
const FONTS = process.env.FONTS || path.join(__dirname, 'node_modules/@fontsource');
const PRINT_WIDTH = 3000;
const faces = [['Bodoni Moda', 'bodoni-moda', 500, 'italic'], ['Bodoni Moda', 'bodoni-moda', 500, 'normal'], ['Jost', 'jost', 500, 'normal']];
const css = faces.map(([n, d, w, s]) => `@font-face{font-family:'${n}';font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(`${FONTS}/${d}/files/${d}-latin-${w}-${s}.woff2`).toString('base64')})}`).join('');

(async () => {
  const only = process.argv.slice(2), b = await chromium.launch();
  await Promise.all(Object.entries(designs).filter(([id]) => !only.length || only.includes(id)).map(async ([id, d]) => {
    const page = await b.newPage({ viewport: { width: 1000, height: d.h }, deviceScaleFactor: PRINT_WIDTH / 1000 });
    for (const [name, ink] of d.inks ? Object.entries(d.inks).map(([k, v]) => [`${id}-${k}`, v]) : [[id, '#000']]) {
      await page.setContent(`<style>${css}body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.w} ${d.h}" width="1000" height="${d.h}">${d.draw(ink)}</svg>`);
      await page.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load())); await document.fonts.ready; });
      await page.screenshot({ path: `${OUT}/${name}.png`, omitBackground: true });
    }
    await page.close();
  }));
  await b.close();
  // Previews for the shop, and lighter print files.
  require('child_process').execFileSync('python3', [path.join(__dirname, 'shrink-art.py'), OUT], { stdio: 'inherit' });
})();
