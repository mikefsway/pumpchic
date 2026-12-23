// Shop settings. This is the file to edit.
(() => {
// Inks.
const CREAM = '#f6e7d3', GOLD = '#c9a27a', BURGUNDY = '#7b1e2b', PLUM = '#5e1622', TERRACOTTA = '#c4482f', NAVY = '#1d2f4a';

window.PUMPCHIC_SHOP = {
  // Your Teemill "Public Safe Key" (Teemill: Settings > API Settings). Teemill designs this key
  // to be visible in a web page. Never put the private key here.
  // While this is empty the new designs show as "On sale soon" and can't be bought.
  publicKey: 'pxe8TU20F9nCoWdTR190WIFhHwRurlRDbLu3kWKa',

  // Your own store address, not teemill.com: Teemill only answers other websites from here.
  store: 'https://pumpchic.teemill.com',

  // Retail prices in pounds for the new designs, by garment. The original shirts keep the prices set in Teemill.
  prices: { 'Tee': 20, 'Boxy tee': 22, 'Hoodie': 42, 'Sweatshirt': 36, 'Long sleeve': 25, 'Vest': 20, 'Kids’ tee': 16, 'Tote bag': 14, 'Mug': 12 },

  // The new designs. Artwork is in assets/shop/art/ and drawn by tools/shop/designs.js.
  //   ratio: width / height of the artwork.   scale: its width as a share of the print area.
  //   on: the cloth colours it is offered in, and the ink used on each. A colour left out isn't offered.
  //       (Teemill lists Cherry for the women's tee, but makes it in white. Tested December 2026.)
  //       Maison has its own colours, so it takes 'dark' or 'light', the version of its signature.
  //   show: the garment and colour it is first shown on.
  designs: [
    { id: 'rosace', name: 'Rosace', line: 'A fan, drawn in fifty-four fine lines.', ratio: 1000 / 1100, scale: 0.88, show: ['RNB14', 'Black'],
      on: { 'Black': GOLD, 'Navy Blue': CREAM, 'Navy': CREAM, 'Denim Blue': CREAM, 'Rust': CREAM, 'Khaki': CREAM, 'White': BURGUNDY, 'Natural': BURGUNDY, 'Pink': BURGUNDY, 'Mauve': PLUM } },
    { id: 'chaleur', name: 'Chaleur', line: 'Radiator columns, loosening into warm air.', ratio: 1000 / 1330, scale: 0.8, show: ['RNB27', 'White'],
      on: { 'White': TERRACOTTA, 'Natural': TERRACOTTA, 'Pink': TERRACOTTA, 'Rust': CREAM, 'Navy Blue': CREAM, 'Navy': CREAM, 'Denim Blue': CREAM, 'Black': CREAM, 'Mustard': BURGUNDY, 'Sky Blue': NAVY } },
    { id: 'maison', name: 'Maison', line: 'A terracotta courtyard at the end of the afternoon.', ratio: 1000 / 1340, scale: 0.82, show: ['RNA1', 'White'],
      on: { 'White': 'dark', 'Natural': 'dark', 'Sky Blue': 'dark', 'Navy Blue': 'light', 'Navy': 'light', 'Denim Blue': 'light', 'Black': 'light' } },
    { id: 'glorious-warmth', name: 'Glorious Warmth', line: 'The feeling of coming home.', ratio: 1000 / 610, scale: 0.72, show: ['RNA4', 'Navy Blue'],
      on: { 'Navy Blue': CREAM, 'Navy': CREAM, 'Denim Blue': CREAM, 'Black': CREAM, 'Rust': CREAM, 'Pink': BURGUNDY, 'White': BURGUNDY, 'Natural': BURGUNDY, 'Mustard': BURGUNDY, 'Mauve': PLUM, 'Sand': PLUM } },
    { id: 'trente-cinq', name: '35°', line: 'A gentle flow temperature.', ratio: 1000 / 850, scale: 0.5, show: ['RNA7', 'Black'],
      on: { 'Black': CREAM, 'Pink': BURGUNDY, 'White': BURGUNDY, 'Natural': BURGUNDY, 'Navy Blue': CREAM, 'Navy': CREAM, 'Denim Blue': CREAM, 'Khaki': CREAM, 'Sky Blue': NAVY, 'Mauve': PLUM, 'Light Heather': NAVY, 'Athletic Grey': NAVY } },
    { id: 'pompe-a-chaleur', name: 'Pompe à Chaleur', line: 'Heat pump, in French.', ratio: 1000 / 190, scale: 0.8, show: ['RNB18', 'Mauve'],
      on: { 'Mauve': PLUM, 'Navy Blue': CREAM, 'Navy': CREAM, 'Denim Blue': CREAM, 'Black': CREAM, 'White': NAVY, 'Natural': NAVY, 'Pink': BURGUNDY, 'Sky Blue': NAVY, 'Light Heather': NAVY, 'Khaki': CREAM, 'Brown': CREAM, 'Sand': PLUM } },
  ],

  // How far down the print area the artwork starts, by garment. Some necklines sit lower than others.
  drop: { RNB14: 0.12, RNB22: 0.12, RNB18: 0.09, RNA4: 0.07, RNA1: 0.05, RNA26: 0.05, RNB3: 0.03, RNC1: 0.03 },
};
})();
