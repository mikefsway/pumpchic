# pump:chic

The pump:chic website (pumpchic.com): test drive a heat pump. Plain static HTML, served by GitHub Pages.

- Each page is a folder with an `index.html` (`shirts/index.html` is `/shirts/`). Edit the HTML directly.
- Shared styles and fonts are in `assets/`. Images are in `assets/img/`.
- The interactive tools (home energy assistant, visualiser, sound simulator, house tour, calculators and checks) are KarbonKit widgets. Each one is a `<div data-karbonkit data-config-id="...">`; change a widget's settings in the KarbonKit dashboard (widgets named "pumpchic.com – ...").
- The contact forms on `/ebac/` and `/warmglo/` open the visitor's email app, because a static site has no server to post to.
- The Ebac heat pump on `/ebac/` is a 3D model in `assets/models/` with its own AR page at `ar/ebac/`. The QR code in the picture points at that page on www.pumpchic.com.

## The shop

`/shop/` is drawn from Teemill's blank garment photos plus our artwork. Teemill takes payment, prints and delivers. (`/shirts/` forwards there.)

**Sales of the new designs** use the Teemill *Public Safe Key* (Teemill: Settings, API Settings) set as `publicKey` in `assets/shop/config.js`. It is meant to be visible in a web page. The private key must never go in this repository. Without the key the new designs show "On sale soon"; the original shirts can be bought either way.

- **Prices, designs and colours:** edit `assets/shop/config.js`. Each design lists the cloth colours it is offered in and the ink used on each.
- **Garments and cloth colours on sale:** the `GARMENTS` list in `tools/shop/sync-teemill.py`, taken from Teemill's Studio Catalogue. Update it when Teemill issues a new one, because Teemill's own data still includes colours it no longer makes and it prints those on white. The shop also checks the colour before sending anyone to buy.
- **New designs:** the browser sends the print file to Teemill's [custom product endpoint](https://teemill.com/api-docs/create-custom-product/), which replies with a page where the buyer picks a size and checks out.
- **Original shirts:** these link to their pages on pumpchic.teemill.com with the colour and size already chosen. Sizes are checked against live stock.
- **After adding or repricing a shirt in Teemill:** run `python3 tools/shop/sync-teemill.py` (needs Pillow) and commit the result.
- **To change the artwork:** edit `tools/shop/designs.js` (most designs are one ink, saved as a black shape that the shop colours), then follow the notes at the top of `tools/shop/build-art.js`. Fonts used are all open licence.
- Calls go to `pumpchic.teemill.com`, not `teemill.com`, because Teemill only lets other websites call it from the store's own address. That was checked from `https://www.pumpchic.com`; buying won't work from a local copy or a github.io preview.

## Pointing pumpchic.com here

1. Repository Settings, Pages, Custom domain: enter `www.pumpchic.com` and save.
2. At the domain registrar: set `www` to a CNAME for `mikefsway.github.io`, and the bare domain to A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Back in Settings, Pages: tick "Enforce HTTPS" once the certificate is ready.
