# Delivery plan and review gates

## Sequence

| Stage | Deliverable | Evidence for moving on |
|---|---|---|
| 1 · Current | Written concept, reference map, prompts, interaction notes, copy and asset estimates | Owner reviews brand direction, collection structure, motion and sales model. Stop here for now. |
| 2 · Layout study | After approval, low-detail phone and desktop layouts for hero, shop, product and fit | Show direct shop path, legibility, hem clearance and space for translation. |
| 3 · Motion proof | One approved garment, two orientations, still fallback | Review actual motion at normal speed and paused. Check shoulder, cuff, foot and hem. |
| 4 · Shopping prototype | Header, catalogue, product, fit, saved items and demo bag | One style can be found, configured, saved, added, edited and removed with keyboard or touch. |
| 5 · Editorial enhancements | Collection openings, outfits, seam study, rail, films and evening | Each has its own purpose, uses verified assets and works without animation. |
| 6 · Release review | Content, performance, device and accessibility report | Resolve inventory, fulfilment, payment or enquiry integration and policies separately before going live. |

## Technical decisions for later

Use Next.js App Router with TypeScript and pnpm only. Keep this planning folder intact and use a child project such as storefront if no app exists. Use the [official Next.js CLI reference](https://nextjs.org/docs/app/api-reference/cli/create-next-app) when setting up. Pin the chosen pnpm version and commit only pnpm-lock.yaml. Use pnpm for development, dependency changes, tests and production builds.

Render catalogue text, headings, prices, first poster and product links on the server. Keep interactive controls, drawers and playback in small client components. Start with native HTML video, CSS transitions and normal scroll. Consider heavier graphics only if an approved effect requires them and passes the device tests. Avoid a mandatory canvas or a full-page animation engine.

Suggested destinations are / for the story, /abayas for the shareable filtered collection, /abayas/[slug] for each product and /fit for the measuring guide. Reuse those views inside the homepage. Deep links and browser Back should work independently of overlays. Keep demo bag and saved state in memory during navigation and disclose that refreshing resets them.

## Verification checklist for a future build

- Test 320×568, 390×844, 430×932, 768×1024, 1366×768 and 1920×1080, plus landscape, 200% zoom and long translated labels. Check the full garment, safe areas and wrapping. Allow vertical growth.
- Tab through the entire shop. Confirm a visible focus indicator, logical order, Escape, focus return, accessible names, status announcements and no hover-only controls. Aim for 44px touch targets.
- Check contrast at the lightest and darkest frames. Target 4.5:1 for ordinary text and 3:1 for large text. Use a solid text area if necessary.
- Test reduced motion before entry and during playback. Keep manual controls independent of hover and focus. See [W3C pause guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) and [pause and restart technique](https://www.w3.org/WAI/WCAG22/Techniques/general/G4).
- On a throttled phone, verify the first poster and shopping links arrive before heavy media. Test a missing poster, stale response, rejected playback, tab switch and interrupted swipe. Check offscreen work stops.
- Proposed performance targets are LCP at most 2.5 seconds, INP at most 200 ms and CLS at most 0.1. Record lab conditions and distinguish estimates from real visitor data. These are goals, not measured results.
- Test three fast look changes. The last choice must win. Open the same product from hero, rail and film and compare the title, SKU, media and price.
- Add one variant twice, then a second length. Expect two lines and three units. Remove one unit and recompute subtotal. Check that included items remain free of duplicate charges.
- Verify empty catalogue, unavailable combinations, missing size, uncertain length, reset, saved removal and deep-link return. Check both left-to-right and right-to-left layouts before localized release.
- Run lint, type checking, interaction tests and production build through pnpm. Record actual results and attach desktop and phone evidence. No implementation checks apply to this planning package.

## Owner inputs before production

Confirm the name and logo rights, intended countries and languages, first styles, real measurements, included pieces, pricing, approved photography, sales destination and service policies. An enquiry shop needs verified contact details. A transactional store also needs inventory, fulfilment and payment integration. Do not infer either from the reference demo.
