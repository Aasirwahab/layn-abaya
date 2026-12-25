# Abayas in motion | Visual review

## Emerald hero | Current candidate

![Emerald abaya with a woven gold headline and integrated shopping controls](assets/concepts/emerald-hero.png)

This AI-generated desktop study follows the supplied ARUVI screenshot. The central figure sits between two blocks of stitched lettering. The hanging cloth, cuff and lower border share a metallic thread detail. The lower corners separate styling links from product selection. LAYN, Layla, AED 850 and the eight colours are examples only.

**Research.** [The Abaya Lab’s Waliya](https://shop.theabayalab.com/products/the-waliya-embroidered-cuff-abaya-with-curved-front-detail) pairs scalloped cuff embroidery with a curved front. Its [Aisha](https://shop.theabayalab.com/products/the-aisha-sage-green-abaya) shows an embroidered green open-front silhouette. [UNESCO’s description of Al Talli](https://ich.unesco.org/en/RL/al-talli-traditional-embroidery-skills-in-the-united-arab-emirates-01712) informed the contrasting thread detail. The illustration uses invented gold trim. Do not label the product authentic Talli without verified provenance.

**Refinements.** Lighten the thick relief of the headline so the threads follow the folds more closely. Leave more room beneath the header and around the shoe. Keep “The art of the flowing abaya.” in natural reading order as a single heading. On selection, reveal the matching garment and cloth together while the controls stay fixed. Require size and length before adding a variant.

**Responsive adaptation pending.** At tablet widths keep the heading together above the model and place the product row beneath. On phones show Menu, LAYN and Bag, then the full figure, product name, price, labelled swatches and action. Move styling links below the action. Allow swatches to wrap or scroll with visible controls. In short landscape use the figure beside the product controls and allow vertical scrolling. Drop the decorative strip first. Preserve the entire moving hem. No device tests have been run.

## Earlier directions

## Dubai Noir

![Desktop and phone with champagne lettering and a black embroidered abaya](assets/concepts/dubai-noir.png)

Keep the centred composition on wide screens only when both sides of the title clear the entire moving silhouette. Use one accessible heading. Test a medium-weight italic serif for display and a plain sans for controls. Initial colours are charcoal #171516, champagne #F5E3CB and pearl #FAF8F3. Put the catalogue on pearl so black cuts remain easy to compare.

![Portrait tablet, compact laptop and short landscape layouts](assets/concepts/noir-responsive.png)

## Desert Breeze

![Daylight Dubai courtyard, desktop and mobile](assets/concepts/desert-breeze.png)

Strongest separation between fabric and setting. Choose this direction if the shopper needs to compare subtle black-on-black details in bright conditions. Loosen title spacing and keep the skyline secondary. Leave more room behind the moving hem on phones.

## Midnight Luxury

![Emerald evening collection, desktop and mobile](assets/concepts/midnight-luxury.png)

Best suited to the evening edit if the collection includes a corresponding piece. Keep the split layout and repeat only embroidery present on the product. Give the trailing fabric more space at left. Use the main store’s navigation and type system when incorporating this section.

## Requirements for every future asset and component

Design around available space, including browser controls, zoom and split-screen windows. These examples are review sizes in CSS pixels. They are not fixed breakpoints or evidence of device testing.

| Review size | Layout and check |
|---|---|
| 320×568 and 360×640 | Compact header, stacked heading, full figure, shop action and controls. Allow natural scroll before reducing text or clipping the garment. |
| 390×844 and 430×932 | Dedicated portrait composition. Keep the hem inside the frame throughout the walk. Clear the bottom safe area. |
| 844×390 and 932×430 | Short landscape layout with copy beside the full figure. Keep controls reachable below the action and respect side insets. |
| 600×960, 768×1024 and 820×1180 | Portrait tablet or narrow window. Centre the heading above the model. Collapse the navigation when it wraps. |
| 1024×768 and 1366×768 | Compact two-column layout. Hold the title together on one side. Check the longest bag label and zoom. |
| 1440×900 and 1920×1080 | Split the headline only with clear space around the moving body. Keep navigation, price and actions stable through the transition. |
| 2560×1080 and 3840×2160 | Cap the central composition. Extend the fabric background independently. Avoid stretching the model or scaling text indefinitely. |

The boards show approximate proportions. Restore Previous, Next and the current look indicator in compact views where the image omitted them. Keep Saved in the menu when its icon is hidden. Add the selected style, verified price and View style action when real products are available. Rebuild every label and button as live interface elements.

### Beyond the first screen

- Collection openings and rail — switch from a row to one active piece with visible neighbours as space shrinks. Provide buttons for every drag and keep vertical scrolling free.
- Looks and details — move the side panel below the garment on narrow screens. Retain the selected piece and return position after rotation.
- Catalogue and filters — fit columns to readable names and prices. Collapse filters into a sheet when the sidebar crowds products. Keep selections on resize.
- Films and evening — use stills for reduced motion and data saving. Never require hovering to reveal a product. Pause offscreen media.
- Fit, bag and menu — allow independent scrolling in sheets, keep focused fields above the keyboard and restore focus on close. Check enlarged text, Arabic reading order and long labels.
- Test keyboard and touch, 44px control targets, 200% text zoom and reflow at 320 CSS pixels. Include iOS Safari, Android Chrome and desktop Safari, Firefox, Chrome and Edge in the eventual test report.

### First production test after selection

Prepare one garment in wide and portrait compositions with clean background plates and no embedded text. Review the first, widest and final frames of the walk at each size. Validate a compact landscape crop. Test the curved fold change from video-study.md only after the still compositions pass. Keep campaign art separate from product photography. Expand the remaining range after the motion proof.
