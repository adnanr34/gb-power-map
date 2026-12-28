# What Powers the UK? · v0.20.0-rc.10 · private candidate

[Plan](PLAN.md) · [File index](FILES.md) · [Next handover](HANDOVER.md)

On 28 December 2026 main, live HTML and a clean rebuild of [rc.9](https://github.com/adnanr34/gb-power-map/commit/062ff0d56cc760460168e55ce2f1368f89878f6c) matched. Cable sign-off 45ac996 and combining notes ae23685. Four issues open, no open PR. Owner authorised a combined candidate for testing only. Version rc.10 is a local proposal. No release approval.

## Reproduction

From a clean clone containing the rc.9 merge, use git bundle verify on [candidate.bundle](candidate.bundle) and git fetch with that path and refs/heads/local/combined-rc9. Check out FETCH_HEAD detached. Verify HEAD 356b88fc9f9f03cbb6354d5484196bab25527482. The [mail patch](candidate.patch) is an alternative for that same base. Both forward and reverse application checks passed. Preserve original branches. No pushing.

The accepted whole placement patch applied without conflicts. Only APPVER in src/template.html, draft CHANGELOG.md and rebuilt index.html supplement it. Changes span explore.css and explore.js for replay and mobile layout, head.html and ui.js for pins, keyboard and labels, lite.js for fallback, share.js for card actions, template.html for selection, framing and version, build.py for assembly. No change to cable rendering in perf.js, test sources, model scale, station geometry, data or electricity calculations. No new interface choices.

Rebuild with python3 src/tools/build.py. A fresh export regenerated identical HTML. Use sha256sum -c on [combined.sha256](combined.sha256) from the candidate root and [rc9-base.sha256](rc9-base.sha256) from the original. Both private service responses checked against their HTML, station and terrain files. Only generated pages and static assets served. No audit or diagnostic scripts in the preview. The local source ZIP from git archive HEAD has SHA-256 a14ec2daf7886b00acdd6ecb1810cbb0f7d07f12442dadf74e8472afdbc04415.

## Mobile review

Chromium 156 software rendering. Same camera within 0.001, time, layers and saved snapshot 19 Dec 15:50 UTC. [Original opening](map-base/A390ropening.jpg) and [new opening](map/B390ropening.jpg) retain the miniature and the bright rc.9 cables. The pins draw the eye first and distinguish selectable groups. The North Sea looks busier. [Original replay](map-base/A390rselected.jpg) hides the requested station card. [Combined replay](map/B390rselected.jpg) shows it. [Landscape](map/B390rturn.jpg) keeps the station clear with the card to the right of the timeline. Part of Glasgow still sits under search. No further design change.

In lab/rc10 run python compare.py flat flat AB and repeat replacing flat with map. First A geometry probe failed on absent fullReplay. Repeat A via python matched.py flat flat-base A and likewise for map. A's visibility assertion then failed in both modes as expected from rc.9 explore.css. Both B checks kept Rocksavage & Carrington through rotation and the 12:00 to 11:55 step. Close returned focus to rpRange. The first A failures occurred before selection. Logs and diagnostic rows retained. B trials use scripted selection, synthetic three-step replay and on-demand drawing. No timing or scoring. Run python gallery.py using the previous placement gallery template. The interaction.py check separately exercised the served B with local Three, first-run prompts bypassed and external feeds blocked. Keyboard opened and dismissed the Pembroke group. Touch selected Pembroke, both actions visible, close worked. Interaction log time is the shared session timestamp. No physical observation inferred.

## Technical checks

The repository tests are unchanged. Use npm ci --ignore-scripts in src/tests with available Playwright. [browser.cjs](browser.cjs) sets the local Chromium executable. The first run used node src/tests/run_all.js zoom_budget joins lite_m with NODE_OPTIONS requiring that file. Only joins completed, covering 111 lines, 109 working sites and 36 town bases with no problems. Both graphics jobs and the lite script timed out under load. See [original summary](first.log). [Retry](retry-lite.sh) against the verified build with [external feeds blocked](fallback.cjs) passed ten scenes with 2D retained and no errors. The upstream lite script fixes its own viewport at 1280 × 760 even when passed mobile arguments. For phone fallback use the separate 390 × 844 runs.

From lab/rc10 use bash run-budget.sh budget 'budget Damhead Keadby Humber Burton Rye Rocksavage Spalding' pause 'pause 4' to run independently. Use bash baseline.sh budget pause 'pause 4' for rc.9. Local Chromium with SwiftShader on a two-CPU quota. High, 448 × 900, DPR 3. The repository script counts WebGL submissions with actual triangle drawing skipped. Do not equate to real GPU performance or phone measurements. Limits unchanged.

- [Seven station route](zoom-budget-Damhead-Keadby-Humber-Burton-Rye-Rocksavage-Spalding.log) completed. Model memory 99 MB of 115 MB, opening download estimated 1,454 KB of 1,500 KB. Using the same gzip and terrain formula the total grew from 1,443,866 to 1,453,915 bytes. Compressed HTML grew from 609,507 to 619,556 bytes.
- Both [rc.9](base-zoom-budget.log) and [rc.10](zoom-budget.log) passed the drawing limits at opening, Staythorpe, Drax and London, then timed out after 60 seconds waiting for all detailed models. All measured close-ups on B across both routes fit 2.2M triangles, 4.5M with shadows and 420 or 720 draws respectively. The common timeout remains unresolved.

Best of three first-zoom pauses in milliseconds. [Original](base-zoom-pause.log) and [combined](zoom-pause.log) limit 100. [Original slowed](base-zoom-pause-4.log) and [combined slowed](zoom-pause-4.log) limit 250.

|Place|rc.9|rc.10|rc.9 4×|rc.10 4×|
|---|---:|---:|---:|---:|
|Staythorpe|377|328|432|408|
|Drax|262|354|401|269|
|London|199|201|294|322|

Every timing cell missed the limit. Three attempts per condition with wide variation cannot establish causation, parity or a reliable effect. At Drax the direction reverses. No human accuracy claims. No thresholds changed.

## Recommendation and rollback

Hold release. Ready for private performance review. Recheck both builds on the established performance machine and actual phone. Resolve missed limits and model loading before sign-off. Full release suite including accessibility, six widths, settings, data cases, simulated visitors, slow connection and periodic review remains outstanding. No claim to v0.20.0 or v1.0 readiness. Keep prior scores and owner replay confirmation unchanged. Use [verification script](verify.sh) locally. Base and live reconfirmed after checks. No public deployment to undo. For private rollback use verified rc.9. If ever released and a regression is confirmed, prepare a separate authorised revert of the release via PR, regenerate and verify assets, and follow the repository release workflow. No automatic publication.
