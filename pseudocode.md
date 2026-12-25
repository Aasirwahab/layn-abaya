# Motion and interaction notes

Proposed timings are art direction for review. This document contains no executable implementation.

## Signature shot · 3.6 seconds

| Time | Visible action | Reject the take if |
|---|---|---|
| 0–0.45s | Full silhouette at rest. Light separates the sleeve from the body. | A dark background hides the front opening. |
| 0.45–1.25s | One measured step. The wrist leads, then the loose cuff follows. | The torso floats or the scarf moves independently of its fastening. |
| 1.25–2.15s | A side breeze catches the trailing lower panel. The heavier front drops closer to the foot. | A flat wave travels across the entire body or coverage changes unexpectedly. |
| 2.15–3.1s | The back fold passes the resting line once and falls under its own weight. | The hem clips through a shoe, stretches or snaps back. |
| 3.1–3.6s | A quiet finish with the front and hem visible. Replay becomes available. | The shot reverses to fake a loop. |

Match camera distance and final foot position across cuts. Try a straight closed abaya, an open layer over an opaque inner dress, and a wide batwing cut. In the last take, a small forearm lift reveals the sleeve volume. Keep a steady camera and consistent breeze so the shopper can compare. Never distort a model photograph to simulate cloth.

## Behaviour by state

1. **Entry.** Render text, still and links first. If reduced motion, data saving or blocked playback applies, retain the still. Otherwise play the featured take once when mostly visible. Offer Pause from the start and Replay at the end. Never cycle products automatically.
2. **Activity.** Observe visibility and tab state. Pause hidden work. Resume only if previously playing, still visible and not deliberately paused. User pause takes priority over scrolling back into view.
3. **Resource order.** Prioritize the first poster. Prepare the next requested poster before a film. Fetch detailed views on intent. Release distant video resources. Keep one active film across the page.
4. **Quality.** If frame times repeatedly exceed the display budget, first remove decorative lighting, then simplify the rail to stills. Preserve text, controls and image sharpness. Recheck with actual hardware.
5. **Opening seam.** Trace the paired lines over about 450 ms once. Skip on deep link, repeat visit or reduced motion. Never hide the heading.
6. **Navigation.** The section nearest the header determines the active link. While a menu is open, keep its selection stable. On close, restore focus or move to the requested heading.
7. **Look switch.** Prepare both looks. Use the same curved edge for the model and background as specified in [hero-transition.md](hero-transition.md). Start with a 450 ms sweep. Commit product details, selection and actions together on completion. Reserve a 220 ms dissolve for lower-powered devices and an instant switch for reduced motion. Load failure leaves the former product available with Retry.
8. **Gesture intent.** Wait for clear horizontal movement before changing a look. A vertical or ambiguous gesture belongs to normal page scrolling. Cancel safely on interruption. Previous and Next cover every drag action.
9. **Collection openings.** One active panel at a time. Gather sample folds toward the edges over about 400 ms, keeping the top edge fixed. Keep the label outside the moving crop. In still mode swap the selected view instantly.
10. **Look details.** Remember the active outfit, last control and selected detail. Replace only the detail view. Changing outfit clears the previous crop and optional selections.
11. **Seam study.** One ordered set of three crops per style. A short line leads the eye to the next selected detail. Disable previous at the beginning and next at the end. Never redirect the scroll wheel.
12. **Catalogue.** Combine alternatives within a filter with OR and different filters with AND. Test size and length against the same sellable variant. Exclude unavailable combinations from counts. Preserve filters through product navigation.
13. **Rail.** Each hanger pivots at its hook. One pointer pass creates a small impulse up to roughly three degrees, one weaker return, then rest within about a second. Adjacent pieces move less. Phone and reduced-motion views use still controls. On selection, stop browsing impulses and follow the chosen hook into the product view. Use the 750 ms selection sequence in video-study.md.
14. **Product panel.** Opening remembers the trigger. Keep keyboard focus inside a modal. Escape and Close restore the trigger. If the selected size invalidates a length, clear the length and explain why.
15. **Films.** A user opens one film. Pause the hero, show the poster and controls, then play if allowed. Closing, switching or leaving stops the prior clip. On failure show its written description and product link.
16. **Evening.** Select a named finish. Show a real grazing-light detail then its full view. Never invent sparkle on a plain garment. The same labels work without animation.
17. **Fit.** Start unrestricted. Narrow by front, then cut, then known length. Convert units using 2.54 cm per inch for display. Never round into another stock length. Offer a near match only with its difference stated. Update the visible sample and count on each choice, then mark length on a separate diagram as described in video-study.md.
18. **Bag.** Match lines by exact variant and selected extras. Increment identical lines, keep different lengths separate. Validate availability before adding. Sum integer minor units, format in AED and announce the change. Saved styles carry no assumed size.
19. **Recovery.** If a scene loses its media, retain the heading, description and shop path. If motion preference changes mid-session, stop ongoing decorative work immediately. User-requested video remains controllable.
