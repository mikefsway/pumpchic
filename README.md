# pump:chic

The pump:chic website (pumpchic.com): test drive a heat pump. Plain static HTML, served by GitHub Pages.

- Each page is a folder with an `index.html` (`shirts/index.html` is `/shirts/`). Edit the HTML directly.
- Shared styles and fonts are in `assets/`. Images are in `assets/img/`.
- The interactive tools (home energy assistant, visualiser, sound simulator, house tour, calculators and checks) are KarbonKit widgets. Each one is a `<div data-karbonkit data-config-id="...">`; change a widget's settings in the KarbonKit dashboard (widgets named "pumpchic.com – ...").
- The contact forms on `/ebac/` and `/warmglo/` open the visitor's email app, because a static site has no server to post to.
- The Ebac heat pump on `/ebac/` is a 3D model in `assets/models/` with its own AR page at `ar/ebac/`. The QR code in the picture points at that page on www.pumpchic.com.

## Pointing pumpchic.com here

1. Repository Settings, Pages, Custom domain: enter `www.pumpchic.com` and save.
2. At the domain registrar: set `www` to a CNAME for `mikefsway.github.io`, and the bare domain to A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Back in Settings, Pages: tick "Enforce HTTPS" once the certificate is ready.
