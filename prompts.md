# Prompt sequence for the future build

## 0 · Master prompt

> First read concepts.md. Follow its responsive requirements across every scene and future asset request. Treat the four mockups as art direction. Use the selected direction only after review and keep the brand name configurable.

> Act as a fashion art director, motion designer and senior Next.js engineer. Design a mobile-first storefront for [House name], a women's abaya collection for Dubai. Read README.md, how-we-made.md, pseudocode.md, copy.md, assets.md and review.md in this folder. Review the linked ARUVI documentation and screenshots as a benchmark for craft. Create a distinct identity using the behaviour of a tailored abaya. Preserve the full silhouette, the weight of the fabric, the delay between step and hem, and the paired stitching at the cuff. Keep the photography modest, natural and specific to each piece. Read video-study.md for the revised transition and fit details.
>
> Start in planning mode. Return a scene-by-scene storyboard, phone and desktop wireframes, content gaps and a proposed first motion test. Wait for approval before generating images, creating media, installing packages or coding. The exploratory image is not approved art direction.
>
> Once implementation is requested, use Next.js App Router, TypeScript and pnpm exclusively. Use one shared catalogue and one bag across all sections. Use English and AED as provisional defaults. Prepare logical layouts for Arabic. Use normal vertical scrolling. Keep the store navigable even when every film fails. Make the full shop reachable from the first screen. No fabricated product claims, fake discounts, payment flows or invented heritage.
>
> The opening shot must answer “How does this abaya move when I walk?” Make the shoulders steady, the sleeves responsive to the wrists, and the lower folds follow the step before settling. Use approved footage or a still. Keep the face, hands, head covering and architecture undistorted. Let visitors compare cuts at their own pace. Carry the fine double seam through navigation, macro photography and the closing frame.
>
> Work in the stages below after approval. At each review, show desktop and phone results, explain remaining gaps and verify the stated check. Prioritize the garment and the shopping decision over visual effects.

## Follow-up prompts

Use one numbered brief at a time. Each is written for the eventual implementation phase.

### 1 · House and inventory
Centralize the house identity, language, currency, navigation, copy and product records. Separate style, colour, size and length. Derive scene content from product IDs. Check that changing one price updates every appearance, including the bag.

### 2 · Page structure
Render a coherent page with headings, anchor links and reserved image space before enhancing it. Keep the shop accessible directly by URL. Group decorative scenes separately from product information. Test with media blocked.

### 3 · Fabric and lighting
Prepare a still comparison of matte black, contrasting trim and a wider sleeve under the same side light using approved media. Preserve shadow detail. Compare the darkest fold against the backdrop on a dim phone. Avoid artificial metallic shine.

### 4 · First impression
Draw two short seams beneath the wordmark once as the first look appears. No overlay or wait. Verify a visitor can select Shop immediately and deep links open directly at their target.

### 5 · Navigation
Build a compact header with active section, Saved and Bag count. Link Fit guide directly. Open a keyboard-accessible menu on small screens. Restore focus after dismissal and leave anchor headings visible below the header.

### 6 · Signature walking comparison
Stage the approved three takes using the timing in pseudocode.md. Keep the baseline, lens and walking direction consistent. Switch via named buttons, arrows or horizontal swipe. Test rapid switching, failed footage and replay. Product text must stay synchronized. Separate the within-shot walk from the change between looks. Use the curved foreground fold in video-study.md and keep the heading stationary.

### 7 · Collection openings
Use only supported categories from copy.md. Start with one open. A click or keyboard selection gathers the hanging samples and reveals a full garment. A distinct Shop link applies the corresponding filter. Check return navigation retains the choice.

### 8 · Complete look
Show the full figure and separate items. Selecting a detail shows a genuine matching crop. Distinguish included items, optional products and styling only. Add selected pieces only after validating each variant. Verify a bundled sheila is never charged twice.

### 9 · Follow the seam
Move through a finite shoulder, cuff and hem sequence with captions. Keep an overview link visible. Test direct access to each view and confirm no scroll trapping, infinite ribbon or automatic movement.

### 10 · Shop
Build the accessible grid first. Add an optional curved featured row only if useful. Keep filters and sort in the URL, preserve scroll on return, provide clear filters and expose a meaningful empty state. Check a length and colour combination against real variants.

### 11 · Rail and product view
Offer a tactile hanger comparison using matched front and back views. Select by tap or keyboard and open the same product used by the grid. Keep Back and Close distinct. Confirm that closing returns to the original hanger. Follow the same hanger into the product view. Let the hook arrive before the hem settles. Restore its slot on close.

### 12 · Movement library
Use posters for walk, turn and sleeve studies. Load only a requested clip. Include visible controls, a text description and a route to the shown product. Verify closing stops playback and returns focus.

### 13 · Evening edit
Use light falling across actual threadwork. Offer named finishes with close and full views. Hide the scene if no occasion stock is available. Verify the details can be read without moving a pointer.

### 14 · Fit finder
Ask for front style, cut and a known garment length. Explain how the house measures. Allow unsure answers and show matching products without guessing a body size. Check zero results, editing one answer and resetting all three. Show a matching front detail, full silhouette and measurement diagram as the choices progress. Keep the garment proportions unchanged.

### 15 · Closing frame
Repeat the opening seam at larger scale. Include working links to the catalogue, fit help and verified customer services. Remove every placeholder destination. Test at enlarged text sizes.

### 16 · Shared shopping state
Reuse one product selector, saved list and bag. Show line variants and quantity, remove and subtotal. Mark the demo clearly. Exercise two lengths of one style from different scenes. They must stay separate.

### 17 · Mobile and motion preferences
Recompose each scene for a narrow phone and landscape. Let text expand. Test vertical scrolling over every drag surface. Replace movement with still states when reduced motion is requested. Keep all shopping actions available.

### 18 · Review
Follow review.md. Supply screenshots, keyboard results, measured performance, unresolved media gaps and exact pnpm checks run. Report failures honestly. Do not deploy or connect payments as part of the prototype.
