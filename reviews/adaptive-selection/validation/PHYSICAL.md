# Physical validation · facilitator sheet

**No participants enrolled.** This is the unrun physical portion of the [frozen study](PLAN.md). Neither browser emulation nor the original named replay supplies these data. Use only consented sessions with access to physical hardware and isolated builds. Do not deploy either build or send invitations under this approval.

## Prepare

- Assign anonymous IDs P01–P24 for phone and D01–D24 for desktop. Odd numbers use AB, even BA. Each person uses both builds on the same device. Keep keyboard-only work separate. Record actual device, OS, browser version, viewport, pixel ratio, orientation, input and accessibility settings.
- Use the same local snapshot, camera, layer state and fixtures as [the runner](validate.py). Set up states only, without the test input or target highlights. Use the regular interactive renderer. Confirm the snapshot timestamp, replay time and controls before each start. Reset between tasks. Preserve the map tip state. Log deviations. Retain the off-screen national starts, allowing people to pan and zoom. No automatic recentering once started.
- Use [the attempt header](../../attempts.csv) in a new dated directory. Record build identity, plan SHA, anonymous participant code and UTC start. Keep names, contact information and private screen content out of GitHub. Retain only sanitised evidence with permission.

## Read aloud

“Please open the information card for the place or connection I name using the map. You can move the map, change zoom or use a list if one appears. Keep trying if a different card opens. You can stop at any time.”

Read just one target at a time in the [planned order](PLAN.md). No coordinates, pointing, ranking hints, practice on scored targets or revealing chooser answers. Start timing as the prompt ends. End at the first correct visible card, withdrawal or 30 seconds. Note every visible card in sequence, pointer actions after the first, all keys, recovery and elapsed time. If someone stops early retain all starts, record why if offered and flag incomplete pairs.

## Analyse

Check logs against evidence and report started tasks, first-card successes, eventual successes, no-card cases, wrong cards, timeouts, abandonment and missing pairs by platform, build and order. Resample participant IDs with replacement within each platform, retaining both builds and all tasks per sampled ID. For 10,000 resamples take percentile 2.5 and 97.5 of the per-build proportions and paired changes. Report uncertainty and any order effects. Never pool platforms. A first wrong card remains a primary failure after recovery. Keep the 90% decision separate from the regression review.
