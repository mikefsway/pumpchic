// Shop settings. This is the file to edit.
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
  //   ratio: width / height of the artwork.   scale, top: size and drop within the print area.
  //   accents: ink colours that must stand out, so clashing garment colours are left out.
  //            A pair means [on pale garments, on dark garments].
  //   show: the garment and colours it is first shown on.
  designs: [
    { id: 'fan-club', name: 'Fan Club', line: 'For the heat pump’s most devoted followers.', ratio: 1, accents: ['#ff4d4d'], show: ['RNA7', 'Black'] },
    { id: 'side-return', name: 'The Side Return', line: 'A holiday poster for the narrow bit beside the house.', ratio: 0.8, scale: 0.9, single: true, show: ['RNA4', 'Navy Blue'] },
    { id: 'thirty-five', name: '35° is the new 70°', line: 'Low flow temperatures are in this season.', ratio: 0.971, accents: ['#ff4d4d'], show: ['RNB14', 'White'] },
    { id: 'compressor', name: 'Compressor', line: 'The Low Flow World Tour. Mostly sold out.', ratio: 0.813, accents: ['#ff4d4d'], show: ['RNA1', 'Black'] },
    { id: 'its-flue', name: 'It’s Flue', line: 'How to let your boiler down gently.', ratio: 1.22, accents: ['#ff5fa2'], show: ['RNB18', 'Navy Blue'] },
    { id: 'three-for-one', name: 'Three for One', line: 'One unit of electricity in, about three of heat out.', ratio: 0.885, accents: ['#ff4d4d'], show: ['RNT1', 'Natural'] },
    { id: 'little-pump', name: 'Small but Warm', line: 'It has a hat. It is very pleased to see you.', ratio: 0.971, show: ['RNC1', 'Mustard'] },
    { id: 'the-loop', name: 'The Loop', line: 'The refrigeration cycle, with good service on all lines.', ratio: 1, accents: ['#ff4d4d', ['#2292bd', '#7cc6de']], show: ['RNA26', 'White'] },
    { id: 'hum', name: 'Hum', line: 'It’s quieter than you think.', ratio: 2.5, scale: 0.92, top: 0.06, accents: ['#ff4d4d'], show: ['RNB27', 'White'] },
    { id: 'defrost', name: 'Defrost Cycle', line: 'Back to full output in a few minutes.', ratio: 1.163, accents: [['#2292bd', '#7cc6de']], show: ['RNK25', 'White'] },
  ],

  // The clothes on the washing line at the top: design, garment, colour.
  line: [['side-return', 'RNA4', 'Navy Blue'], ['thirty-five', 'RNB14', 'White'], ['fan-club', 'RNA7', 'Black'], ['little-pump', 'RNC1', 'Mustard'], ['compressor', 'RNA1', 'Black'], ['three-for-one', 'RNT1', 'Natural']],
};
