# LAYN · Eight-colour hero preview

Run `pnpm install --frozen-lockfile`, `pnpm run build` and `pnpm run start --hostname 127.0.0.1 --port 3218` here. Open [the local preview](http://127.0.0.1:3218). Run `pnpm test` from a second shell with Chrome installed.

The hero opens on Emerald and keeps the selected look until the visitor chooses another. Tap a swatch or arrow for a 460 ms sweep with a 42 ms frame-step limit. Drag the fabric to position the fold and release to settle. The intro, fabric and outfit changes play by default even with browser reduced motion. Reload for the stitched opening. The hero uses eight concept portraits, eight individual embroidered fabric backdrops and swatches sampled from each textile. Full-resolution originals for the six new colours are in fabrics/. The hero preloads WebP copies.

The [reference hero brief](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/prompts.md#6-hero-a-hanging-silk) describes idle movement and pointer response. [Sections 4 and 8](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/pseudocode.md) describe lighting and a shared reveal boundary. The original source is private. This WebGL2 implementation uses a projected grid, travelling waves, local pointer pressure and a raised crest. Gold type is drawn to a texture at the responsive HTML line positions. Both portraits are masked at the seam. CSS clipping and a gentle drape animation provide a fallback. Selection stays under the shopper's control.

Navigation opens preview panels. Saved looks and bag items last until reload. AED 850 is sample pricing. The prototype does not take orders or payments.

Chrome tests cover ambient motion, stable selection, dragging, eight viewport sizes, all eight selections, rapid switching, keyboard activation, reduced motion, WebGL fallback and demo bag opening. See [the midpoint](proof/rolling-fold.jpg) and the hero- screenshots. Older split screenshots document the retired comparison prototype.
