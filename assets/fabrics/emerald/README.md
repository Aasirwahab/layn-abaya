# Layla · Emerald fabric

![Emerald backdrop](backdrop.png)

## Static option

Use [backdrop.png](backdrop.png) behind [Layla](../../models/layla-emerald.png) with live text and controls. The 1672 × 941 image already includes gold embroidery. Anchor the border at the bottom and reserve the lowest 16% for its curve. Keep the model's face over the middle fold. See the [desktop composition](../../concepts/emerald-hero-layn.png).

## Animated option

Build the fabric from these layers in place of the static backdrop. The generated maps describe an original simulated weave and fold pattern. They are independent of the photographed appearance in the still.

| Asset | Use |
|---|---|
| [Twill colour](twill-color.png) | Repeat in both directions, sRGB. Start with one 768px tile per 420 CSS pixels. Use mipmaps to avoid shimmer. |
| [Twill normal](twill-normal.png) and [height](twill-height.png) | Same UVs as twill colour. Linear data, OpenGL normals. Keep fine relief subtle. |
| [Fold height](fold-height.png) and [normal](fold-normal.png) | Large-scale hanging folds, linear data. Centre displacement at 0.5. Avoid doubling the normal effect if lighting is computed from displaced geometry. |
| [Gold border](border.png) | Transparent 2172 × 724 strip. The braid occupies roughly y=240–466. For a continuous band, mirror at the centre lines of the first and last palm fans (x≈168 and 1998). Check at display size before shipping. |
| [Palm](palm.png) | Transparent gold appliqué. Use sparingly in open areas away from copy. |
| [Swatch](swatch.png) | Square selector master. Export a small thumbnail before shipping. Use an accessible Emerald label and a distinct selected ring. |
| [Weave study](weave.png) | Close-up reference only. The generated edges vary more than the interior. Use the periodic twill maps for repeats. |

Apply the same fold coordinates to the cloth, gold stitching and decorative headline treatment. Keep the portrait and controls undistorted. See [costume transition notes](../../../hero-transition.md). On phones reduce the number of motifs, preserve their proportions and keep actions clear of the band. For reduced motion use the still. Check gold text contrast over the brightest highlights.

The five material maps pass horizontal and vertical periodic boundary checks in [material.mjs](material.mjs). Rebuild with Node 24 using `node material.mjs`. The embroidered strip is a separate image and does not share those checks. Live lighting, device performance, border joins and transition quality still need a rendered test.
