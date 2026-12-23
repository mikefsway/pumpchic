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

  // ---- which garments and colours each design is offered in (config.js decides) ----
  const coloursFor = (d, g) => g.colours.filter(c => d.on[c.name]);
  const garmentsFor = d => garments.filter(g => coloursFor(d, g).length);
  // A varied but steady choice of colour when the whole grid switches garment.
  const defaultColour = (d, g) => {
    const list = coloursFor(d, g), wanted = d.show[0] === g.code && list.find(c => c.name === d.show[1]);
    return wanted || list[cfg.designs.indexOf(d) % list.length];
  };

  const blurb = (d, g) => d.line + (g.type === 'Mug' ? ' Printed on both sides.' : '');

  // ---- mock-ups ----
  // Teemill gives each print area as fractions of the garment photo.
  function place(d, g) {
    const [W, H] = g.size, a = g.area, areaRatio = (a.w * W) / (a.h * H);
    if (areaRatio > 1) { // the mug: its print area wraps round to the handle on both sides, so the design goes on twice
      const w = Math.min(d.scale * .45, d.ratio / areaRatio * .8), h = w * areaRatio / d.ratio;
      return { xs: [.23 - w / 2, .77 - w / 2], y: (1 - h) / 2, w };
    }
    const w = Math.min(d.scale, d.ratio / areaRatio);
    const h = w * areaRatio / d.ratio; // height, as a share of the print area
    return { xs: [(1 - w) / 2], y: Math.min(cfg.drop[g.code] || .02, 1 - h), w };
  }
  // One-ink designs are stored as a black shape and coloured here; the rest are finished pictures.
  const ink = (d, c) => (d.on[c.name][0] === '#' ? d.on[c.name] : null);
  const artFile = (d, c) => `${base}art/${d.id}${ink(d, c) ? '' : '-' + d.on[c.name]}`;
  function mock(d, g, c, eager) {
    const alt = esc(`${d.name} on a ${c.name.toLowerCase()} ${label(g).toLowerCase()}`), lazy = eager ? '' : ' loading="lazy"';
    // Teemill's mug picture is unrolled flat, so mugs have their own pictures (tools/shop/build-mugs.js).
    if (g.type === 'Mug') return `<span class="mock"><img src="${base}mugs/${d.id}.webp" width="720" height="758" alt="${alt}"${lazy}></span>`;
    const p = place(d, g), a = g.area, tint = ink(d, c), art = artFile(d, c) + '.webp';
    const at = `left:${(a.x + a.w * p.xs[0]) * 100}%;top:${(a.y + a.h * p.y) * 100}%;width:${a.w * p.w * 100}%;aspect-ratio:${d.ratio}`;
    return `<span class="mock"><img src="${base + c.img}" width="${g.size[0]}" height="${g.size[1]}" alt="${alt}"${lazy}>
      <span class="art" style="${at};${tint ? `background:${tint};-webkit-mask-image:url(${art});mask-image:url(${art})` : `background-image:url(${art})`}"></span></span>`;
  }

  // ---- controls ----
  const chips = (name, legend, items, value) => `<fieldset><legend>${legend}</legend><div class="chips">${items.map(i =>
    `<label><input type="radio" name="${name}" value="${esc(i.value)}"${i.value === value ? ' checked' : ''}${i.off ? ' disabled' : ''}><span>${esc(i.text)}</span></label>`).join('')}</div></fieldset>`;
  const swatches = (name, list, value) => `<fieldset><legend>Colour: ${esc(value)}</legend><div class="swatches">${list.map(c =>
    `<label title="${esc(c.name)}"><input type="radio" name="${name}" value="${esc(c.name)}" aria-label="${esc(c.name)}"${c.name === value ? ' checked' : ''}><span style="--c:${c.hex}"></span></label>`).join('')}</div></fieldset>`;
  const garmentChips = (name, list, value) => chips(name, 'Print it on', list.map(g => ({ value: g.code, text: label(g) })), value);
  // Redraws a set of controls without losing keyboard focus.
  function redraw(el, html) {
    const f = el.contains(document.activeElement) && document.activeElement;
    const key = f && f.name ? `[name="${f.name}"]${f.type === 'radio' ? ':checked' : ''}` : null;
    el.innerHTML = html;
    if (key && $(key, el)) $(key, el).focus();
  }

  // ---- buying ----
  const buyButton = g => (cfg.publicKey ? `<button class="btn" type="button" data-buy>Buy it, ${price(g)}</button><p class="buy-note" role="status">You’ll choose a size and pay on our Teemill store.</p>`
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
    for (const x of p.xs) ctx.drawImage(img, x * W, p.y * H, p.w * W, p.w * W * img.height / img.width);
    if (ink(d, c)) { ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = ink(d, c); ctx.fillRect(0, 0, W, H); }
  });

  const made = new Map(); // links already created on this visit, so a second click doesn't make a second product
  async function createProduct({ key, name, description, g, c, print }) {
    const unavailable = () => Object.assign(new Error('Teemill can’t make this in ' + c.name), { colour: c.name });
    if (made.has(key)) { if (made.get(key)) return made.get(key); throw unavailable(); }
    const res = await fetch(cfg.store + '/omnis/v3/product/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.publicKey },
      body: JSON.stringify({ image_url: await print(), item_code: g.code, name, description, colours: c.name, price: cfg.prices[g.type], cross_sell: false }),
    });
    if (!res.ok) throw new Error('Teemill answered ' + res.status);
    const product = await res.json(), url = new URL(product.url);
    // Teemill lists some colours it no longer makes, and swaps in white without saying so.
    if (!product.colours || !product.colours[c.name]) { made.set(key, null); throw unavailable(); }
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
      note.innerHTML = `We’ve opened it in our Teemill store. <a href="${esc(url)}" target="_blank" rel="noopener">Open it again</a>`;
    } catch (err) {
      console.error(err);
      if (tab) tab.close();
      note.classList.add('bad');
      note.textContent = err.colour ? `Sorry, we can’t get this in ${err.colour.toLowerCase()} at the moment. Could you try another one?`
        : 'Sorry, that didn’t work, and nothing’s been ordered. Please try again in a minute.';
    }
    btn.disabled = false; btn.textContent = text;
  }

  // ---- the new collection ----
  let wearing = 'mix';
  const kinds = [...new Set(garments.map(g => g.type))];
  $('#wear').innerHTML = `<div class="chips" role="radiogroup" aria-label="Show the designs on">${['mix', ...kinds].map(k =>
    `<label><input type="radio" name="wear" value="${esc(k)}"${k === 'mix' ? ' checked' : ''}><span>${k === 'mix' ? 'Our picks' : esc(k)}</span></label>`).join('')}</div>`;
  function drawGrid() {
    $('#new-grid').innerHTML = cfg.designs.map((d, i) => {
      const options = garmentsFor(d).filter(g => g.type === wearing);
      if (wearing !== 'mix' && !options.length) return '';
      const g = wearing === 'mix' ? garment(d.show[0]) : options[i % options.length], c = defaultColour(d, g);
      return `<button type="button" class="card" data-open="${d.id}/${g.code}/${esc(c.name)}"><span class="panel">${mock(d, g, c)}</span>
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
    redraw(opts, `<h2 id="p-name">${esc(d.name)}</h2><p>${esc(blurb(d, g))}</p><p class="now">${price(g)}</p>
      ${garmentChips('p-garment', garmentsFor(d), g.code)}${swatches('p-colour', coloursFor(d, g), c.name)}${buyButton(g)}`);
    history.replaceState(null, '', '#' + [d.id, g.code, c.name].map(encodeURIComponent).join('/'));
  }
  function openDesign(id, code, colour) {
    const d = design(id), g = garment(code);
    if (!d || !g || !coloursFor(d, g).length) return;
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
      <p class="buy-note">You’ll add it to your bag and pay on our Teemill store.</p><p class="spec">${esc(p.spec)}</p>`);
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
    buy(e.target, { key: [d.id, g.code, c.name].join('/'), name: `${d.name} ${label(g).toLowerCase()}`, description: blurb(d, g), g, c, print: () => designPrint(d, g, c) });
  });
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('.close')) dialog.close(); });
  dialog.addEventListener('close', () => { state = null; history.replaceState(null, '', location.pathname + location.search); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-open]'), b = e.target.closest('[data-original]');
    if (a) openDesign(...a.dataset.open.split('/'));
    if (b) openOriginal(+b.dataset.original);
  });

  // Links straight to a design, like /shop/#rosace/RNA7/Black
  const hash = location.hash.slice(1).split('/').map(decodeURIComponent);
  if (hash.length === 3) openDesign(...hash);
})().catch(err => {
  console.error(err);
  document.querySelectorAll('.shop-fallback').forEach(el => { el.hidden = false; });
});
