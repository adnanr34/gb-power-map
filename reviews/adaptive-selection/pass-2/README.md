# Adaptive Selection · Concept C recovery

**Accepted for device validation only. Human accuracy is unverified.** The owner accepted the second-pass design after Codex recommended physical-device validation. No integration or release decision followed. The earlier [gap inventory](https://github.com/adnanr34/gb-power-map/blob/d3cae0d137b3dbca5318ad9f6b5ccb3ed2bfda71/reviews/adaptive-selection/pass-2/README.md) predates recovery.

[All files and run links](FILES.md) · [Checksums](SHA256SUMS) · [Protocol and handover](HANDOVER.md) · [Evidence policy](../../README.md) · [Roadmap](https://github.com/adnanr34/gb-power-map/blob/0e6a9d040dddecfe9914c0f1b22d59edc8f5338b/ROADMAP.md#L456-L460)

## Scope and provenance

Codex built two isolated iterations for v0.20.0 items 41 and 64. The brief was to make sources, lines and cities easier to select without losing the miniature map, controls, accessibility, layers, scenarios, replay or 2D fallback. Success requires at least 90% intended-card accuracy independently on mobile and desktop and explicit owner review.

Both patches are independent changes against [rc.4, PR 19, 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b](https://github.com/adnanr34/gb-power-map/tree/0e6a9d040dddecfe9914c0f1b22d59edc8f5338b), confirmed from the surviving isolated checkout. Neither prototype had a candidate commit. The archive commit is df802c7a4331377a46e2dd63c00bf4519f21b42a. Do not stack the patches or use newer main as the original base. Main was at 39a2c4607f393bc68936930977b769bec6a4fe08 (PR 20, rc.5) when checked for this recovery.

The owner authorised saving safe evidence and documentation on docs/review-evidence only. No new trials, builds or patch applications took place in recovery. The source of the decisions below is the owner's explicit approvals in the originating session. No private conversation is included. Original prompts, package notes and reports are historical records. This handover supersedes their instructions about attachments and next steps.

## Pass one · initial prototype

[Review gallery](pass-1/Selection-review.html) · [Original package](pass-1/Adaptive-selection.zip) · [Patch](pass-1/original/adaptive.patch) · [Instructions](pass-1/original/README.md) · [Results](pass-1/original/results.txt) · [Handover](pass-1/original/next.md)

Fuel icons scaled with output, coloured targets, default-on pins with a Settings switch, hover, touch grouping and keyboard access were introduced in the isolated copy. Early tuning put nearer objects ahead of high-output neighbours. A touch compatibility click could activate a newly opened row. The surviving [failure](pass-1/runs/lit/lit.txt) and [recheck](pass-1/runs/lite/liteauditlog.txt) accompany the click guard in the patch. The overview chooser opened frequently, some pins collided with labels and one group held 19 objects. Codex recommended another isolated pass and holding integration. The owner approved that refinement.

The [initial run](pass-1/runs/initial/beforelog.txt) had the welcome screen up and no useful probes. The [early probe run](pass-1/runs/auditlog/auditlog.txt) and [screenshot timeout](pass-1/runs/audit/audit.txt) are retained separately. The final aggregate uses [renderlog](pass-1/runs/render/renderlog.txt), not a sum of retries. [3D input coordinates](pass-1/runs/gestureauditlog/gestureauditlog.txt) are smoke checks only.

## Pass two · refinement

[Review gallery](pass-2/Selection-pass-2.html) · [Original package](pass-2/Adaptive-pass-2.zip) · [Patch](pass-2/original/adaptive.patch) · [Instructions](pass-2/original/README.md) · [Results](pass-2/original/results.txt) · [Handover](pass-2/original/next.md)

The revision reserves 3D label rectangles, adjusts spacing and grouping, and starts with four choices before offering the rest. The first tighter distance rule produced more wrong mobile opens. The final rule admits competitors within the larger of nearest distance plus margin (6 touch, 2.5 mouse) and a minimum radius (12 touch, 6 mouse), inside the 24/14 px search. A numbered marker can include the whole group. The [render run](pass-2/runs/render/second.txt) used the preliminary mobile rule. Do not score its screenshots or substitute its totals for the final named run. The [first named log](pass-2/runs/named/named.txt) contains the final mobile rows and a stale desktop overview sampled as close, followed by a click timeout. The [corrected desktop log](pass-2/runs/desktopfinal/desktopfinal.txt) replaces those desktop rows after waiting for camera distance and frames. No attempt has been silently added to either denominator. Scripts are surviving versions, some edited after runs. Intermediate patch snapshots and exact script versions for every retry are unavailable.

The largest mobile overview group fell to 13. Zero 3D marker/label rectangle collisions were logged in the four settled views. This does not establish legibility during movement, under controls or on the 2D canvas. [Final fallback checks](pass-2/runs/lite/finallite.txt) include expansion and keyboard interaction. [Synthetic replay](pass-2/runs/replay2/replay2.txt) changed aggregate gas pin sizes in 2D. The close mobile 3D view had no gas anchors. Full-day, real-network, screen reader, physical-device and independent human tests remain open.

## What was scored

**75.6% mobile and 86.5% desktop are reported historical figures only.** No source rows, target list, builds, original procedure, denominators, scoring rules, device state or uncertainty estimates for those numbers were recovered. The roadmap's v0.17.1 mobile 63% is separate. Neither the new canvas baseline nor the named tasks can reconstruct the missing study.

| Chromium probes | Trials | Original picker correct | Immediate correct | Chooser | Answer in first four including direct |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pass one mobile | 629 | 259 | 213 | 414 | 622 |
| Pass two mobile | 629 | 259 | 278 | 348 | 622 |
| Pass one desktop | 1,423 | 840 | 949 | 463 | 1,412 |
| Pass two desktop | 1,423 | 840 | 996 | 417 | 1,412 |

Repeated projected probes are dependent. These are descriptive counts with no recorded uncertainty method or valid human confidence interval. The unchanged picker ran on the same coordinates in the candidate frame. Pins-off pictures show that scene with the overlay hidden. They are not independent production captures. [Scorer](pass-2/original/measure.js) outputs five counts per object type in table order, then group count. Candidate availability never counts as completed selection.

The [camera harness](pass-1/original/check.py) uses Chromium with SwiftShader, reduced motion, touch at 390×844 and mouse at 1366×850, external feeds blocked, and the saved snapshot. Distance 105 targets (-1,14), distance 32 targets (-1,11), both with polar argument 0.75. Each enabled site origin, city ground point and first visible line-part middle sample is projected. Offsets (0,0), (0.8,0.4), (-0.5,0.7), (0.35,-0.8), (-0.7,-0.4) are scaled by 12 or 5 CSS px respectively. Only centres and offsets on canvas c count. City-label clicks, covered points, disabled sites and full-path discovery are excluded. The scripts contain the actual projection and identity comparisons. Individual projected coordinates, per-probe outcomes and durable target IDs were not exported. No dated frozen plan, randomisation, prespecified stopping rule, participant register, full browser version record or complete attempt-level CSV exists. No missing rows were manufactured. Run folders separate retained outputs, with shared server requests in [map-server.txt](map-server.txt). The original galleries pair screenshots by view. The [file inventory](FILES.md) links individual frames, including intermediate images.

## Named tasks and covered line

[Task script](pass-2/original/tasks.py) · [Desktop rerun](pass-2/original/desktop.py) · [Mobile log](pass-2/runs/named/named.txt) · [Desktop log](pass-2/runs/desktopfinal/desktopfinal.txt)

Ten scripted checks per platform targeted Drax, Coalburn battery, Manchester, Birmingham, Ferrybridge to Drax and Feckenham to Walham at overview, then Heysham 1 & 2, Preston, Manchester and Heysham to Penwortham close up. The script knew names and anchor positions, alternated horizontal offsets starting negative and used (+3 mobile, +1.5 desktop) vertical offsets. It could choose the matching name and expand the list. Success checked a visible card and the selected object's name. Mobile reached 9/10 and desktop 10/10. These are automation paths with foreknowledge. Treat all these targets and both probe views as exposed to tuning. In particular replace Coalburn and Birmingham in the proposed fresh plan and check all other overlap before freezing tasks.

For the last mobile task the script cleared selection, requested the close view and aimed 6 px right and 3 px down from the line anchor. It logged **[88.45625168059435, 449.43392078782665, '']**. The top element had an empty ID. The script skipped input because it was outside the exposed canvas. This unresolved case stayed in the ten-task denominator. The exact covering element, panel identity, open state, bounds, timing and task-specific screenshot were not recorded. The [mobile close frame](pass-2/runs/render/audit-390-32.jpg) is context from a different run. No claim about which panel blocked the point is justified. Desktop opened the line via chooser. The separate 2D site-priority concern remains unverified for that case.

## Recovery and next decision

Download the galleries from GitHub to view embedded images or use the linked JPEGs. Each original ZIP contains its own prototype and review directory, including the local Three.js dependencies. The [base file hashes](BASE-SHA256.txt) cover source, locked dependencies manifest, embedded snapshot source and map assets at rc.4. [SHA256SUMS](SHA256SUMS) covers the archived artifacts, including the two packages. Instrumented HTML builds, transient browser profiles and unrelated environment logs are excluded. No GitHub attachment is needed.

For a separately authorised reproduction, follow the corresponding original instructions in a disposable exact-base checkout, with a writable sibling review directory copied from that pass's original folder. Keep outputs outside this archive. Use the same relative layout and port 8765. The harness relies on Python Playwright and system Chromium. The ZIP supports inspection independently of the rebuild. Run scripts are historical evidence, not permission to execute. The current archive does not certify exact replayability.

Codex recommended retaining pass two for device validation and holding integration. The owner accepted **that scope only**. The next decision is whether to authorise a separately planned, fresh baseline and physical-device validation study. Keep v0.20.0 and v1.0 readiness open. Preserve Claude's Phases 5 and 6 and the pause on Cinematic Journey.
