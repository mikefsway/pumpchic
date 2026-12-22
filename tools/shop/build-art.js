// Renders designs.js to transparent PNGs: a print file and a small preview per ink.
// Needs Playwright with Chromium, Pillow for the palette step, and the fonts:
//   npm i @fontsource/{bowlby-one,anton,pirata-one,barlow-condensed,limelight,yellowtail,bodoni-moda,fredoka,overpass,bagel-fat-one,josefin-sans}
// Usage: FONTS=path/to/node_modules/@fontsource node build-art.js [design ...]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { designs, INK, CREAM } = require('./designs');
const OUT = path.join(__dirname, '../../assets/shop/art');
const FONTS = process.env.FONTS || path.join(__dirname, 'node_modules/@fontsource');
const PRINT_WIDTH = 3000;
const faces = [['Bowlby One', 'bowlby-one', 400], ['Anton', 'anton', 400], ['Pirata One', 'pirata-one', 400], ['Barlow Condensed', 'barlow-condensed', 600],
  ['Limelight', 'limelight', 400], ['Yellowtail', 'yellowtail', 400], ['Bodoni Moda', 'bodoni-moda', 500, 'italic'], ['Bodoni Moda', 'bodoni-moda', 800, 'italic'],
  ['Fredoka', 'fredoka', 600], ['Overpass', 'overpass', 600], ['Overpass', 'overpass', 800], ['Bagel Fat One', 'bagel-fat-one', 400], ['Josefin Sans', 'josefin-sans', 600]];
const css = faces.map(([n, d, w, s = 'normal']) => `@font-face{font-family:'${n}';font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(`${FONTS}/${d}/files/${d}-latin-${w}-${s}.woff2`).toString('base64')})}`).join('');

(async () => {
  const only = process.argv.slice(2), b = await chromium.launch();
  await Promise.all(Object.entries(designs).filter(([id]) => !only.length || only.includes(id)).map(async ([id, d]) => {
    const page = await b.newPage({ viewport: { width: 1000, height: d.h }, deviceScaleFactor: PRINT_WIDTH / 1000 });
    for (const [name, ink] of d.single ? [['any', INK]] : [['light', CREAM], ['dark', INK]]) {
      await page.setContent(`<style>${css}body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.w} ${d.h}" width="1000" height="${d.h}">${d.draw(ink)}</svg>`);
      await page.evaluate(async fs => { await Promise.all(fs.map(([n, , w, s]) => document.fonts.load(`${s || 'normal'} ${w} 40px "${n}"`))); await document.fonts.ready; }, faces);
      await page.screenshot({ path: `${OUT}/${id}-${name}.png`, omitBackground: true });
    }
    await page.close();
  }));
  await b.close();
  // Previews for the shop grid, and lighter print files where the art is flat colour.
  require('child_process').execFileSync('python3', [path.join(__dirname, 'shrink-art.py'), OUT], { stdio: 'inherit' });
})();
