# What Powers the UK? · Mobile visual review

27 December 2026 · Codex · Adaptive Selection 41 and 64 · Owner authorised isolated review only. [Plan](PLAN.md) · [Method](METHOD.md) · [Evidence index](FILES.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

**Keep Concept C and the replay correction in the prototype. Hold release acceptance.** Ask for one isolated change next. A numbered pin should open the same places by touch or keyboard, in one scrollable list with a clear sign that it continues. Keep the surrounding map still and make cancellation obvious. Preserve access to nearby unmarked objects when tapping the map itself. No refinement has been made.

## What the eye sees

At 390 × 844, compare [clean](390A-clear.jpg) and [refined](390B-clear.jpg) after Start exploring. The coastline, atmospheric depth, warm controls and room around the labels survive. The persistent controls occupy about 14.5% of the screen. Yet 22 of 23 markers have counts and 18 say six. My eye reads the numbers before it follows the cables. A flame can lead to a city, a line or a closed plant. It looks more specific than the choice it offers. The [wider network](390B-M.jpg) makes routes visibly selectable, though a white diamond has less obvious meaning than a turbine. Keep the miniature and its fuel symbols. Avoid adding another permanent control.

At [regional distance](390B-D69.jpg), the line diamond and its four sit on the solar farm beside Leicester. At [close range](390B-D30.jpg), the yellow sun and two align with the panels and the individual houses and cables become the main attraction again. That is the strongest balance of guidance and character. The [Preston tap](390B-P.jpg) also shows when a menu earns its place. The clean version opened Preston. Concept C offered two clearly different names, and one more tap opened [Heysham to Penwortham](390B-Pcard.jpg).

## The main obstacle

At 844 × 390 in 2D, tap the Hartlepool six at about (466, 142), using the exact centre in [the log](fallback/844B.json). Compare [touch](fallback/844B-touch.jpg) with [Space](fallback/844B-space.jpg). Touch offers 11, keyboard six. In keyboard/standalone.patch, drawPins caps membership at six. pinChoices adds proximity matches when pressed, while keyboard activation uses the group. The header promises five rows but the fixed footer leaves only about two visible. Next skips the unseen names. Lynemouth takes the pin, Next twice, then the row.

At 320 × 568 compare [first page](retry/320B-G3.jpg), [swipe](retry/320B-scroll.jpg) and [Next](retry/320B-next.jpg). The fifth option appears on scroll. Next jumps to six. In explore.css the header and page actions are sticky inside 52% of the viewport height. Generous rows are a strength. Keep them. The first, middle and last members opened the intended visible cards in all 12 scripted group probes across four layouts. Automation knew the names and could scroll to them. This says little about discovery.

## Control and card checks

* Search for Drax, zoom in, pan and gas off/on worked at 390 in fallback. The [closed Cottam card](retry/390B-chosen5.jpg) distinguishes closed status from capacity and follows active alternatives. A [14 MW wind source](detail/390B-lowhover.jpg) remained visible and its hover matched the clicked card. The zero or missing-output style stayed visible but subdued on Lincolnshire solar at distance 69 and Hams Hall battery at 30 (15px, 70% opacity). The code treats missing and zero alike. Turning pins off removed the markers. The station took precedence over a nearby line at the Ratcliffe probe on both builds.
* At all four phone layouts in fallback, Tab reached a group, Left moved, typing Drax and Enter opened its card, Escape returned to Drax, Space reopened it, and Tab after dismissal reached Zoom in. Escape also cancelled the chooser. A visitor still has to discover typing. In [2D](fallback/390B-L.jpg) Middlesbrough crowds a small marker and Sheffield loses its label compared with [clean](fallback/390A-L.jpg). Persistent controls leave roughly 78% at 320, 82% in landscape and 85% at 390. These are layout measurements, not a measure of visual calm.
* In 2D the noon Midlands solar card was visible in four of four corrected layouts and zero of four clean layouts. The compact slider stayed separate and all four exits preserved 11:55. Replay ↑ at 390 and 448 and Escape in landscape returned to the slider. Tapping Close at 320 left focus on the map. The [320 card](detail/390B-card320.jpg) begins at y=275 and covers the site at y=284. Its range input is only 74px wide. The card is readable, but the visitor loses the link to the miniature. fitSelection recentres the site even when the centre itself is covered. Fine scrubbing over a real day remains untested.

In 3D, [clean replay](390A-Rcard.jpg) puts a ring around the farm and leaves the visitor without an information card. [Compact replay](390B-Rcard.jpg) shows both at 390px, although London is clipped. [320px](390B-rotate320.jpg) retains the name but cuts off most of the ring. [Landscape](390B-rotate844.jpg) preserves the subject and a wide slider but squeezes Brighton between panels. Leave the original replay score intact.

## Decisions and limits

[PR 21](https://github.com/adnanr34/gb-power-map/pull/21) merged Claude's owner-approved zoom work. [Main](https://github.com/adnanr34/gb-power-map/commit/8602cb25116b9507984babcd43265638d6cc200c) and [live](https://adnanr34.github.io/gb-power-map/) match SHA-256 138d99e71ff678be754b066c5f3397d60a767f6d58323e65a260f8843b4ec3ec. Issues 2, 3, 4, 6 open, no open PRs. This comparison uses rc.4. No rc.6 compatibility or release audit.

[One guided phone pilot](../mobile-pilot/README.md) remains 11/14 to 13/14 first, 13/14 eventual on both. Keep the replay abandonment and separate physical confirmation. No new human starts or new overall accuracy estimate. One person and fixed diagnostic cases cannot support a population interval. Desktop deferred. Wider testing outstanding and optional under current TEAM.md. No recruitment. Screen readers, hardware speed, larger text, real-day touch precision and all-zoom collision coverage remain open.

For v0.20.0 resolve the inconsistent menu before considering acceptance, then separately check narrow replay framing and compatibility with current production. For v1.0 hold readiness pending usable mobile and desktop selection, accessibility and scheduled release checks. No integration, publication or remote evidence write. Claude owns Phases 5 and 6. Cinematic Journey remains paused.
