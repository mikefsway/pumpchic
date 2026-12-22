// The shop: draws every garment from Teemill's blank photos plus our artwork, and hands
// the finished choice to Teemill, which takes payment, prints and delivers.
(async function () {
  'use strict';
  const cfg = window.PUMPCHIC_SHOP;
  const base = new URL('.', document.currentScript.src).href;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const { garments, originals } = await fetch(base + 'catalogue.json').then(r => r.json());
  const garment = code => garments.find(g => g.code === code);
  const design = id => cfg.designs.find(d => d.id === id);
  const price = g => '£' + cfg.prices[g.type];
  const label = g => (g.cut ? g.cut + ' ' + g.type.toLowerCase() : g.type);

  // ---- colour: which ink to print, and which garments a design would vanish on ----
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const luminance = h => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
  const pale = c => luminance(c.hex) > .19;
  const lab = h => {
    const [r, g, b] = rgb(h).map(lin), f = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  const distance = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  const coloursFor = (d, g) => {
    const ok = g.colours.filter(c => c.name !== 'Pastel Tie Dye' && (d.accents || []).every(a => distance(Array.isArray(a) ? a[pale(c) ? 0 : 1] : a, c.hex) > 42));
    return ok.length ? ok : g.colours;
  };
  // A varied but steady choice of colour when the whole grid switches garment.
  const defaultColour = (d, g) => {
    const list = coloursFor(d, g), wanted = d.show[0] === g.code && list.find(c => c.name === d.show[1]);
    return wanted || list[cfg.designs.indexOf(d) % list.length];
  };

  // ---- mock-ups ----
  // Teemill gives each print area as fractions of the garment photo.
  function place(d, g) {
    const [W, H] = g.size, a = g.area, areaRatio = (a.w * W) / (a.h * H);
    const w = Math.min(1, d.ratio / areaRatio) * (d.scale || 1);
    return { areaRatio, x: (1 - w) / 2, y: areaRatio > 1 ? (1 - w * areaRatio / d.ratio) / 2 : (d.top || 0), w };
  }
  const artFile = (d, c) => `${base}art/${d.id}-${d.single ? 'any' : pale(c) ? 'dark' : 'light'}`;
  function mock(d, g, c, eager) {
    const p = place(d, g), a = g.area, lazy = eager ? '' : ' loading="lazy"';
    return `<span class="mock${luminance(c.hex) > .8 ? ' pale' : ''}" style="display:block">
      <img src="${base + c.img}" width="${g.size[0]}" height="${g.size[1]}" alt="${esc(`${d.name} on a ${c.name.toLowerCase()} ${label(g).toLowerCase()}`)}"${lazy}>
      <img class="art" src="${artFile(d, c)}.webp" alt=""${lazy} style="left:${(a.x + a.w * p.x) * 100}%;top:${(a.y + a.h * p.y) * 100}%;width:${a.w * p.w * 100}%"></span>`;
  }

  // ---- controls ----
  const chips = (name, legend, items, value) => `<fieldset><legend>${legend}</legend><div class="chips">${items.map(i =>
    `<label><input type="radio" name="${name}" value="${esc(i.value)}"${i.value === value ? ' checked' : ''}${i.off ? ' disabled' : ''}><span>${esc(i.text)}</span></label>`).join('')}</div></fieldset>`;
  const swatches = (name, list, value) => `<fieldset><legend>Colour: ${esc(value)}</legend><div class="swatches">${list.map(c =>
    `<label title="${esc(c.name)}"><input type="radio" name="${name}" value="${esc(c.name)}" aria-label="${esc(c.name)}"${c.name === value ? ' checked' : ''}><span style="--c:${c.hex}"></span></label>`).join('')}</div></fieldset>`;
  const garmentChips = (name, value) => chips(name, 'Print it on', garments.map(g => ({ value: g.code, text: label(g) })), value);
  // Redraws a set of controls without losing keyboard focus.
  function redraw(el, html) {
    const f = el.contains(document.activeElement) && document.activeElement;
    const key = f && f.name ? `[name="${f.name}"]${f.type === 'radio' ? ':checked' : ''}` : null;
    el.innerHTML = html;
    if (key && $(key, el)) $(key, el).focus();
  }

  // ---- buying ----
  const buyButton = g => (cfg.publicKey ? `<button class="btn" type="button" data-buy>Buy it, ${price(g)}</button><p class="buy-note" role="status">Choose your size and check out on our Teemill store.</p>`
    : '<button class="btn" type="button" data-buy aria-disabled="true">On sale soon</button><p class="buy-note" role="status"></p>');

  const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Artwork did not load')); i.src = src; });
  // The print file: a transparent picture the exact shape of the garment's print area.
  async function printFile(g, draw) {
    const areaRatio = (g.area.w * g.size[0]) / (g.area.h * g.size[1]), cv = document.createElement('canvas');
    cv.width = 3000; cv.height = Math.round(3000 / areaRatio);
    await draw(cv.getContext('2d'), cv.width, cv.height);
    return cv.toDataURL('image/png');
  }
  const designPrint = (d, g, c) => printFile(g, async (ctx, W, H) => {
    const p = place(d, g), img = await loadImage(artFile(d, c) + '.png');
    ctx.drawImage(img, p.x * W, p.y * H, p.w * W, p.w * W * img.height / img.width);
  });

  const made = new Map(); // links already created on this visit, so a second click doesn't make a second product
  async function createProduct({ key, name, description, g, c, print }) {
    if (made.has(key)) return made.get(key);
    const res = await fetch(cfg.store + '/omnis/v3/product/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.publicKey },
      body: JSON.stringify({ image_url: await print(), item_code: g.code, name, description, colours: c.name, price: cfg.prices[g.type], cross_sell: false }),
    });
    if (!res.ok) throw new Error('Teemill answered ' + res.status);
    const url = new URL((await res.json()).url);
    if (url.protocol !== 'https:' || !/(^|\.)teemill\.com$/.test(url.hostname)) throw new Error('Unexpected product link');
    made.set(key, url.href);
    return url.href;
  }
  async function buy(btn, order) {
    if (!cfg.publicKey || btn.disabled) return;
    const note = btn.nextElementSibling, text = btn.textContent;
    // Opened now, while this still counts as the visitor's click, or the browser blocks it.
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.document.body.textContent = 'Getting your ' + label(order.g).toLowerCase() + ' ready…';
    btn.disabled = true; btn.textContent = 'Getting it ready…'; note.classList.remove('bad');
    try {
      const url = await createProduct(order);
      if (tab) { tab.opener = null; tab.location.href = url; } else location.href = url;
      note.innerHTML = `Opened in our Teemill store. <a href="${esc(url)}" target="_blank" rel="noopener">Open it again</a>`;
    } catch (err) {
      console.error(err);
      if (tab) tab.close();
      note.classList.add('bad');
      note.textContent = 'Sorry, that didn’t go through and nothing has been ordered. Please try again in a moment.';
    }
    btn.disabled = false; btn.textContent = text;
  }

  // ---- washing line ----
  const rope = t => 7 + 4 * 13 * t * (1 - t); // sag of the rope, in % of the stage height
  $('#line').insertAdjacentHTML('beforeend', `<svg class="rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7Q50 33 100 7"/></svg>` +
    cfg.line.map(([id, code, colour], i) => {
      const d = design(id), g = garment(code), c = g.colours.find(x => x.name === colour) || g.colours[0];
      // Phones show the first three, so those get their own spacing (--m).
      const x = (i + .5) / cfg.line.length, m = [.17, .5, .83][i] || .5;
      return `<button type="button" class="peg" data-item="${code}" data-open="${id}/${code}/${esc(c.name)}" style="--x:${x * 100}%;--y:${rope(x)}%;--mx:${m * 100}%;--my:${rope(m)}%"><span class="swing" style="animation-delay:${-i * 1.3}s"><i></i><i></i>${mock(d, g, c, true)}</span></button>`;
    }).join(''));

  // ---- the new collection ----
  let wearing = 'mix';
  const kinds = [...new Set(garments.map(g => g.type))];
  $('#wear').innerHTML = `<div class="chips" role="radiogroup" aria-label="Show the designs on">${['mix', ...kinds].map(k =>
    `<label><input type="radio" name="wear" value="${esc(k)}"${k === 'mix' ? ' checked' : ''}><span>${k === 'mix' ? 'A bit of everything' : esc(k)}</span></label>`).join('')}</div>`;
  function drawGrid() {
    $('#new-grid').innerHTML = cfg.designs.map((d, i) => {
      const options = garments.filter(g => g.type === wearing);
      const g = wearing === 'mix' ? garment(d.show[0]) : options[i % options.length], c = defaultColour(d, g);
      const big = i === 0 || i === 6; // two wide panels keep ten designs on a full three-column grid
      return `<button type="button" class="card${big ? ' big' : ''}" data-open="${d.id}/${g.code}/${esc(c.name)}"${big ? ` style="--panel:${i ? '#7cc6de' : '#ffc94d'}"` : ''}><span class="panel">${mock(d, g, c)}</span>
        <span class="meta"><span class="name">${esc(d.name)}</span><span class="price">${price(g)}</span></span><span class="line">${esc(d.line)}</span></button>`;
    }).join('');
  }
  drawGrid();
  $('#wear').addEventListener('change', e => { wearing = e.target.value; drawGrid(); });

  // ---- the originals ----
  $('#old-grid').innerHTML = originals.map((o, i) => {
    const p = o.products[0], prices = o.products.map(x => x.price), img = p.photo || p.colours[0].img;
    return `<button type="button" class="card" data-original="${i}"><span class="photo${p.photo ? '' : ' flat'}"><img src="${base + img}" alt="" loading="lazy"></span>
      <span class="meta"><span class="name">${esc(o.name)}</span><span class="price">£${Math.min(...prices)}</span></span></button>`;
  }).join('');

  // ---- product window ----
  const dialog = $('#product'), stage = $('.stage', dialog), opts = $('.opts', dialog);
  let state = null;
  function show() {
    if (!dialog.open) { dialog.showModal(); dialog.scrollTop = 0; }
  }
  function drawDesign() {
    const { d, g, c } = state;
    stage.innerHTML = mock(d, g, c, true);
    redraw(opts, `<h2 id="p-name">${esc(d.name)}</h2><p>${esc(d.line)}</p><p class="now">${price(g)}</p>
      ${garmentChips('p-garment', g.code)}${swatches('p-colour', coloursFor(d, g), c.name)}${buyButton(g)}`);
    history.replaceState(null, '', '#' + [d.id, g.code, c.name].map(encodeURIComponent).join('/'));
  }
  function openDesign(id, code, colour) {
    const d = design(id), g = garment(code);
    if (!d || !g) return;
    state = { d, g, c: coloursFor(d, g).find(c => c.name === colour) || defaultColour(d, g) };
    drawDesign(); show();
  }

  const stock = {}; // live from Teemill, by product
  function drawOriginal() {
    const { o, p, c } = state, levels = stock[p.slug] && stock[p.slug][c.name] && stock[p.slug][c.name].sizes;
    const sizes = c.sizes.map(s => ({ value: s, text: s.replace(/^X{3,}/, x => x.length + 'X'), off: !!levels && !levels[s] }));
    if (state.size && !sizes.some(s => s.value === state.size && !s.off)) state.size = null;
    // The same link format Teemill uses, which opens its page with colour and size already chosen.
    const url = new URL(`/product/${p.slug}/`, cfg.store);
    url.searchParams.set('colour', c.name);
    if (state.size) url.searchParams.append('options[]', 'Size:' + state.size);
    stage.innerHTML = `<img src="${base + c.img}" alt="${esc(`${o.name} in ${c.name.toLowerCase()}`)}">`;
    redraw(opts, `<h2 id="p-name">${esc(o.name)}</h2><p class="now">£${p.price}</p>
      ${o.products.length > 1 ? chips('p-cut', 'Cut', o.products.map(x => ({ value: x.slug, text: x.cut })), p.slug) : ''}
      ${swatches('p-colour', p.colours, c.name)}${chips('p-size', 'Size', sizes, state.size)}
      <a class="btn" href="${esc(url.href)}" target="_blank" rel="noopener">${state.size ? `Buy size ${esc(sizes.find(s => s.value === state.size).text)}, £${p.price}` : `Buy it, £${p.price}`}</a>
      <p class="buy-note">Add it to your bag and check out on our Teemill store.</p><p class="spec">${esc(p.spec)}</p>`);
  }
  async function openOriginal(i) {
    const o = originals[i], p = o.products[0];
    state = { o, p, c: p.colours[0], size: null };
    drawOriginal(); show();
    await Promise.all(o.products.map(async x => {
      if (stock[x.slug]) return;
      // If this fails every size stays on offer, and Teemill has the final say at checkout.
      try { stock[x.slug] = await fetch(`${cfg.store}/omnis/v3/division/215129/products/${x.slug}/stock/`).then(r => (r.ok ? r.json() : null)); } catch (e) { /* offline or blocked */ }
    }));
    if (dialog.open && state.o === o) drawOriginal();
  }

  opts.addEventListener('change', e => {
    const v = e.target.value;
    if (state.d) {
      if (e.target.name === 'p-garment') {
        state.g = garment(v);
        const list = coloursFor(state.d, state.g);
        state.c = list.find(c => c.name === state.c.name) || defaultColour(state.d, state.g);
      } else state.c = state.g.colours.find(c => c.name === v);
      drawDesign();
    } else {
      if (e.target.name === 'p-cut') { state.p = state.o.products.find(p => p.slug === v); state.c = state.p.colours.find(c => c.name === state.c.name) || state.p.colours[0]; }
      if (e.target.name === 'p-colour') state.c = state.p.colours.find(c => c.name === v);
      if (e.target.name === 'p-size') state.size = v;
      drawOriginal();
    }
  });
  opts.addEventListener('click', e => {
    if (!e.target.matches('[data-buy]')) return;
    const { d, g, c } = state;
    buy(e.target, { key: [d.id, g.code, c.name].join('/'), name: `${d.name} ${label(g).toLowerCase()}`, description: d.line, g, c, print: () => designPrint(d, g, c) });
  });
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('.close')) dialog.close(); });
  dialog.addEventListener('close', () => { state = null; history.replaceState(null, '', location.pathname + location.search); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-open]'), b = e.target.closest('[data-original]');
    if (a) openDesign(...a.dataset.open.split('/'));
    if (b) openOriginal(+b.dataset.original);
  });

  // ---- make your own ----
  const CORAL = '#ff4d4d', fit = (ctx, font, text, max, size) => { ctx.font = font(size); const w = ctx.measureText(text).width; return w > max ? size * max / w : size; };
  const thisYear = new Date().getFullYear();
  const templates = {
    club: {
      name: 'Your fan club', ask: 'Who’s the fan club for?', start: 'Acacia Avenue', max: 20, hint: 'A street, a family, a boiler engineer. Up to 20 letters.',
      fonts: ['40px "Bowlby One"'], check: t => (t.trim() ? '' : 'Type a name to put on the badge.'),
      draw(ctx, S, ink, text) {
        const c = S / 2;
        ctx.strokeStyle = ink; ctx.lineWidth = S * .014;
        for (const r of [.49, .352]) { ctx.beginPath(); ctx.arc(c, c, S * r, 0, 7); ctx.stroke(); }
        ctx.fillStyle = CORAL;
        for (let i = 0; i < 11; i++) {
          const a = i * Math.PI * 2 / 11, w = Math.PI * 2 / 11 * .62, at = (r, q) => [c + S * r * Math.cos(q), c + S * r * Math.sin(q)];
          ctx.beginPath(); ctx.moveTo(...at(.092, a)); ctx.quadraticCurveTo(...at(.207, a + .19), ...at(.322, a + 1.05));
          ctx.arc(c, c, S * .322, a + 1.05, a + 1.05 + w); ctx.quadraticCurveTo(...at(.207, a + .19 + w * 1.1), ...at(.092, a + w)); ctx.fill();
        }
        ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(c, c, S * .074, 0, 7); ctx.fill();
        const phrase = `${text.trim().toUpperCase()} HEAT PUMP FAN CLUB • `, r = S * .39, round = 2 * Math.PI * r, font = s => `${s}px "Bowlby One"`;
        ctx.font = font(S * .088);
        const times = Math.max(1, Math.round(round / ctx.measureText(phrase).width)), full = phrase.repeat(times);
        let size = S * .088 * Math.min(1, round / ctx.measureText(full).width); ctx.font = font(size);
        const gap = (round - ctx.measureText(full).width) / full.length;
        let run = 0; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        for (const ch of full) {
          const w = ctx.measureText(ch).width + gap, a = (run + w / 2) / r; run += w;
          ctx.save(); ctx.translate(c, c); ctx.rotate(a); ctx.fillText(ch, 0, -r); ctx.restore();
        }
      },
    },
    free: {
      name: 'Boiler-free since', ask: 'What year did the boiler go?', start: String(thisYear), max: 4, hint: 'Four digits.', numeric: true,
      fonts: ['40px Anton', '40px Yellowtail'], check: t => (/^\d{4}$/.test(t) && +t >= 1900 && +t <= thisYear + 5 ? '' : `Type a year between 1900 and ${thisYear + 5}.`),
      draw(ctx, S, ink, text) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = CORAL;
        ctx.save(); ctx.translate(S * .5, S * .29); ctx.rotate(-.09); ctx.font = `${S * .25}px Yellowtail`; ctx.fillText('boiler-free', 0, 0); ctx.restore();
        ctx.fillStyle = ink; ctx.font = `${S * .085}px Anton`; ctx.fillText('SINCE', S * .5, S * .42);
        const font = s => `${s}px Anton`, size = fit(ctx, font, text, S * .96, S * .6);
        ctx.font = font(size); ctx.fillText(text, S * .5, S * .45 + size * .87);
      },
    },
    scop: {
      name: 'Show off your SCOP', ask: 'What’s your SCOP?', start: '4.2', max: 3, hint: 'Your heat pump’s seasonal efficiency, from 1.0 to 9.9.', numeric: true,
      fonts: ['italic 800 40px "Bodoni Moda"', '40px Anton'], check: t => (/^[1-9]\.\d$/.test(t) ? '' : 'Type a number like 3.8.'),
      draw(ctx, S, ink, text) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = ink;
        ctx.font = `${S * .115}px Anton`; ctx.fillText('MY SCOP IS', S * .5, S * .13);
        ctx.fillStyle = CORAL; const font = s => `italic 800 ${s}px "Bodoni Moda"`, size = fit(ctx, font, text, S * .94, S * .72);
        ctx.font = font(size); const y = S * .19 + size * .7; ctx.fillText(text, S * .47, y);
        ctx.fillStyle = ink; ctx.font = `${S * .115}px Anton`; ctx.fillText('WHAT’S YOURS?', S * .5, y + S * .18);
      },
    },
  };
  const mine = { t: 'club', text: templates.club.start, g: garment('RNB14'), c: null }, own = { id: 'own', accents: [CORAL], ratio: 1, show: ['RNB14', 'Navy Blue'] };
  mine.c = garment('RNB14').colours.find(c => c.name === 'Navy Blue');
  const ownStage = $('#own-stage'), form = $('#own');
  const drawOwn = (ctx, W, H) => {
    const p = place(own, mine.g), S = p.w * W;
    ctx.save(); ctx.translate(p.x * W, p.y * H); templates[mine.t].draw(ctx, S, pale(mine.c) ? '#141212' : '#fff6e9', mine.text); ctx.restore();
  };
  const problem = () => templates[mine.t].check(mine.text);
  function paintOwn() {
    const { g, c } = mine, a = g.area, bad = problem();
    ownStage.innerHTML = `<div class="mock"><img src="${base + c.img}" width="${g.size[0]}" height="${g.size[1]}" alt="Your design on a ${esc(c.name.toLowerCase())} ${esc(label(g).toLowerCase())}"><canvas width="900" height="${Math.round(900 * a.h * g.size[1] / (a.w * g.size[0]))}" style="left:${a.x * 100}%;top:${a.y * 100}%;width:${a.w * 100}%"></canvas></div>`;
    const cv = $('canvas', ownStage);
    drawOwn(cv.getContext('2d'), cv.width, cv.height);
    const hint = $('.hint', form); hint.textContent = bad || templates[mine.t].hint; hint.classList.toggle('bad', !!bad);
  }
  async function drawForm() {
    const t = templates[mine.t], list = coloursFor(own, mine.g);
    redraw(form, `${chips('own-t', 'Pick a design', Object.entries(templates).map(([value, x]) => ({ value, text: x.name })), mine.t)}
      <fieldset><label class="lab" for="own-text" style="display:block">${t.ask}</label><input type="text" id="own-text" name="own-text" maxlength="${t.max}" value="${esc(mine.text)}" autocomplete="off"${t.numeric ? ' inputmode="decimal"' : ''} aria-describedby="own-hint"><p class="hint" id="own-hint"></p></fieldset>
      ${garmentChips('own-g', mine.g.code)}${swatches('own-c', list, mine.c.name)}<div class="buy">${buyButton(mine.g)}</div>`);
    paintOwn();
    await Promise.all(t.fonts.map(f => document.fonts.load(f)));
    paintOwn();
  }
  form.addEventListener('input', e => { if (e.target.id === 'own-text') { mine.text = e.target.value; paintOwn(); } });
  form.addEventListener('change', e => {
    const v = e.target.value;
    if (e.target.name === 'own-t') { mine.t = v; mine.text = templates[v].start; }
    else if (e.target.name === 'own-g') { mine.g = garment(v); mine.c = coloursFor(own, mine.g).find(c => c.name === mine.c.name) || coloursFor(own, mine.g)[0]; }
    else if (e.target.name === 'own-c') mine.c = mine.g.colours.find(c => c.name === v);
    else return;
    drawForm();
  });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('click', e => {
    if (!e.target.matches('[data-buy]')) return;
    if (problem()) { $('#own-text').focus(); return; }
    const { t, text, g, c } = mine;
    buy(e.target, { key: ['own', t, text, g.code, c.name].join('/'), name: `${templates[t].name} ${label(g).toLowerCase()}`, description: 'Made in the pump:chic shop.', g, c, print: () => printFile(g, drawOwn) });
  });
  drawForm();

  // Links straight to a design, like /shop/#fan-club/RNA7/Black
  const hash = location.hash.slice(1).split('/').map(decodeURIComponent);
  if (hash.length === 3) openDesign(...hash);
})().catch(err => {
  console.error(err);
  document.querySelectorAll('.shop-fallback').forEach(el => { el.hidden = false; });
});
