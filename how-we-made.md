# Design study | From woven silk to a tailored silhouette

## What the reference actually provides

Reviewed [ARUVI at 9a1a412](https://github.com/alagappan567/aruvi-saree/tree/9a1a412664ef329f8d24465e99f90a302e325b10), including [the prompt sequence](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/prompts.md), [motion notes](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/pseudocode.md), [design rationale](https://github.com/alagappan567/aruvi-saree/blob/9a1a412/how-we-made.md) and [all 16 reference frames](https://github.com/alagappan567/aruvi-saree/tree/9a1a412/screenshots). The author keeps the implementation private. Timing and motion below are original proposals inferred from the written descriptions and stills. No live performance was measured.

The later [recording study](video-study.md) adds observed desktop transitions. Use its revised choreography for the hero, rail and fit finder.

Three decisions carry the experience. The same fabric appears at several scales, from full garment to thread. A shopper can enter a product from almost any scene. The phone layouts recompose each scene around one central subject. Preserve all three.

A saree can plausibly extend beyond the screen as a continuous length of silk. An abaya has a neckline, shoulder seams, sleeves, a front opening or closure, and a hem. Those boundaries are how a shopper judges the cut. Make the story travel along those boundaries. Use Dubai's low coastal light and shaded walkways to separate dark folds. Skip skyline montages, borrowed ceremonial imagery and decorative religious motifs.

## Visual system

| Token | Proposed value | Application |
|---|---|---|
| Ink | #16191D | Primary text and evening backdrop |
| Chalk | #FAFAF7 | Studio floor and catalogue |
| Creek | #124E50 | Primary actions with chalk text |
| Pewter | #505A61 | Secondary text on chalk |
| Pearl | #C8CFCA | Fine lines on ink, never small text on white |

Use a generous humanist sans such as Figtree with a medium-weight display cut. Test Noto Sans Arabic with an Arabic editor before enabling a language switch. Suggested desktop/mobile sizes in px are 88/44 for the hero, 56/32 for scene headings, 18/16 for body, 16/16 for controls. Let Arabic set its own line height. Use sentence case, real text and a 12-column desktop grid with 5% outer space. On phones use four columns and 20px margins.

Two hero arrangements were considered. Centring a model inside split lettering matches the reference closely but crowds the sleeves and makes translated headings hard to fit. Prefer an offset model with a clear runway for the moving hem. Keep the name, price and action together.

~~~text
Wide                                  Phone
[House]   Shop   Fit   Films   Saved Bag   [Menu] [House] [Bag]
                                           Abayas in motion
Abayas in motion       head                ┌──────────────┐
                       shoulder            │ full figure  │
                       cuff                │ and trailing │
Style and price        folds     →         │ hem          │
[View style]           hem                 └──────────────┘
Shop all abayas         Prev  Next         Style     Prev Next
                                           Price  [View style]
                                           Shop all abayas
~~~

## Scene map

Frame numbers refer to the linked screenshots. Read in scroll order. Each row gives the visitor a distinct decision.

| Frame and reference | Proposed desktop composition and action | Phone and still alternative |
|---|---|---|
| 02 · falling logo cloth | Two parallel stitches finish beneath the house name in the header. The hero is already visible. No founding year or loading curtain. | Static mark at first paint. |
| 01 · floating navigation | Slim pinned header with Shop, Looks, Films, Fit guide, Saved and Bag. A paired underline indicates the current link. | Menu sheet with the same destinations. Keep Bag visible. |
| 01 · eight hanging silks | One full-length walking take at right. Three named cuts replace colour-only dots. Selecting one changes the film, product name, price and destination together. A foreground fold covers the change of look. | Portrait take, one visible style, previous and next buttons. A full-length still works alone. |
| 03 · six curtained arches | Six narrow studio openings show garment details. Select a label and the two hanging samples gather at the edges to reveal a full look. A separate link opens the filtered shop. | A centred panel with neighbours peeking in. Labels remain readable when closed. |
| 04 · line-up | Centre one complete outfit with adjacent looks smaller. Lay out the abaya, sheila and inner dress beside it only when photographed. Mark included and separately sold pieces. | One figure with a horizontal list underneath. No automatic extras. |
| 05 · detail zoom | Choose Cuff, Front or Hem to replace the side panel with a matched close-up. Keep the whole figure for orientation. | Inline detail with Back to full look. Never require holding a finger down. |
| 06 · endless silk | A dark three-frame study follows one seam from shoulder to cuff to hem. A thin line connects successive crops. End at the whole garment. | Three labelled stills in reading order with a direct product link. |
| 07 · arc of products | An optional shallow arc highlights three pieces above a stable sortable grid. Product names and prices stay horizontal. Filter by opening, cut, colour, length and price. | Skip the arc. Two columns where readable, otherwise one. Show result count and active filters. |
| 08 · swinging rail | Long garments hang from fixed hooks. Brief, damped motion reveals sleeve width. Use this view to compare fronts and backs. | One centred hanging garment with explicit neighbours and a list alternative. |
| 09 · rail detail | Selected hanger comes forward. A product panel offers Front, Back, Fit, size, length, contents, availability and bag action. | Full-height sheet with independent scroll and a visible close button. |
| 10 · strip of films | Compare a walk, a turn and an arm lift. Click a poster for a controllable silent film and its exact product. | One poster per view. No advancing while someone reads. |
| 11 · bridal lamps | Evening edit in a shaded courtyard. Select a named cuff finish. Side light picks up the stitch and the full outfit appears beside it. | Visible labelled detail buttons. No hidden targets, flame game or presumed bridal inventory. |
| 12 · working loom | A measuring tape beside a flat garment connects preferred opening, cut and measured length to existing products. Show a matching sample, silhouette and measurement diagram in sequence. | Three labelled fields with Back, Reset and a persistent summary. |
| 13 · finished weave | Reveal compatible styles with matching lengths. If none, show which preference to change. | A standard results list. Shopper still selects body size before adding. |
| 14 · large fabric footer | Repeat the paired cuff seam across an ink backdrop. Finish with the house name, fit help, shop and verified service links. | Static high-contrast links. No newsletter form until connected. |
| 15–16 · phone compositions and ribbon | Replace the permanent ticker with a contextual line such as “Length is measured from the shoulder.” Use only with confirmed measuring instructions. | Keep the bottom edge clear for device controls. Tap equivalents for all desktop interactions. |

## Editing rule

If the page feels long, fold the seam study into Look details, place the rail behind a Grid / Rail switch and integrate evening into the catalogue. Keep the walking comparison, direct shop path and measurement guide. Remove empty categories instead of repeating a product six times.
