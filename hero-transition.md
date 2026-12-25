# How the hero changes outfits

The clearest evidence in the [supplied recording](<D:/Movies new/Video/Video Compressor _ Reduce Video File Size Online(4).mp4>) is at **08.40**. Pause there. The old orange blouse and teal drape are still visible on the left of the figure. On the right, the pink outfit, gold border and green shoulder trim have appeared. The boundary crosses the face, torso and hem and continues through the backdrop.

## Three transitions in the 30 fps recording

| Reel time | What the frames show |
|---|---|
| 05.30–05.55 | Magenta Shot Silk is visible. The orange swatch becomes outlined and Sindoor Zari Silk is readable by 05.46, while the old photograph remains. |
| 05.63–05.96 | Orange enters on the right. At 05.76 the loose-haired woman in magenta remains visible. By 05.80 a different portrait with tied-back hair, new hand placement and an orange checked saree fills the centre. The last magenta area clears near 05.96. |
| 06.59–07.15 | Teal enters at the right, reaches the model between 06.63 and 06.67, then slows on the left. A braid and orange blouse replace the previous styling. At 06.79 the old label is still visible. By 06.95 it reads Monsoon Teal Silk. The sweep finishes by 07.15. |
| 08.06–08.33 | Kanchi Rani Silk and the pink swatch are selected while the teal portrait is still visible. Pink checks start at the right and pass through the headline. |
| 08.40–08.60 | Both outfits are simultaneously visible across one figure. By 08.43 the new portrait dominates. By 08.60 the pink background fills the screen. |

The recording shows four distinct styled portraits. It cannot establish whether the same person was photographed for every style. The three sweeps take roughly 0.35–0.6 seconds on the edited reel. The product information sometimes leads and sometimes follows the centre crossing. These are observations of the video, not exact website timings.

## Why the illusion works

[ARUVI’s technical notes, section 8](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/pseudocode.md#8-one-fold-two-silks) describe two prepared fabric surfaces, a raised crest and the same dividing line applied to two model photographs. The [hero design notes](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/how-we-made.md#hero) describe lettering integrated into the moving fabric. The implementation is private.

- The cloth has depth. Lines gather and bend near the ridge. Light on one edge and shadow on the other communicate a fold.
- Each portrait stays centred. Only the portion visible on either side changes. The two women do not travel across the screen.
- The headline wording stays constant. Letter colour and local shape follow the fabric. The navigation and shopping controls stay readable above it.
- The recording shows changes between styled stills. A walking film would be an additional effect for the abaya project.

## First abaya proof after approval

Use two contrasting complete looks before commissioning all eight. Proposed pair — Layla in emerald with scalloped gold cuffs and Noor in black with a straight cuff and narrow trim. These are concept names and design examples.

1. Prepare each full-length portrait, matching sheila, background weave, repeating motif, embroidered lower band, lettering finish, swatch and linked product record. Keep the face, eyes, shoulder height, hands and shoe baseline as closely aligned as possible. Match lens, pose and lighting. Compare the silhouettes overlaid at half opacity before animation.
2. Keep both portraits still during the sweep. If a walking film is playing, use a matched rest frame for the handoff. Give the new hem its own settling motion after the reveal. Do not distort faces, hands or garment proportions with the fabric effect.
3. Start with a 450 ms right-to-left sweep for Next. Reverse for Previous. Use one shared curved boundary in screen coordinates. At a quarter progress, the incoming texture occupies the right side. Near halfway, the same edge crosses the face, front trim and hem. Near the end, only a narrow strip of outgoing cloth remains. Apply texture displacement to the textile and decorative lettering alone.
4. Show pending swatch feedback immediately. Keep purchase actions unavailable during a mixed frame. Commit the selected swatch, accessible product name, price, link and bag target together once settled. On a cancelled drag return to the previous look without changing the bag target.
5. For touch, let a horizontal swipe move the boundary directly. Release toward the nearer endpoint. Preserve vertical scroll. Keep arrow buttons and keyboard selection available. With reduced motion swap cleanly in one step.
6. Recalculate the shared edge within each actual hero area on desktop, tablet and phone. Keep product controls outside the moving surface. Check the closest phone crop for doubled eyes, broken fingers and cut-off embroidery. Test quarter, half and three-quarter positions in both directions, including slow dragging.

**Pass condition:** if paused halfway, the incoming garment and its backdrop line up along the same boundary. There is one coherent silhouette, no floating duplicate and no way to purchase the wrong look.
