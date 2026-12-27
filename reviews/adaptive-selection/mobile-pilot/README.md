# Mobile personal pilot and compact replay

Roadmap 41 and 64 · v0.20.0 · [Current handover](HANDOVER.md) · [Frozen physical plan](../physical/PLAN.md) · [Prior evidence](../../README.md)

The owner authorised personal testing, an isolated replay correction and retest, and the next mobile visual and usability review. Recorded by Codex from the private guided pilot and the owner's confirmation. The evidence branch at session start was 0cf43b098e84b92191d372f1bd91e6667b44acaf. No production edits or release decision.

## Guided phone pilot

One person on a physical phone, 448 × 803 CSS pixel map, touch, no recorded keys. A was clean rc.4 and B was the refined keyboard prototype. The same person completed the 14 tasks in the physical plan's order on A then B. The initial unguided attempt is excluded. Search was disabled after the original instructions made knowledge of geography a confound. Both versions centred each intended target at the assigned zoom, removed the tip and showed a ring until the owner was ready. Timing began when the ring disappeared. Allow chooser steps. Count the first visible card against all starts. No credit for chooser inclusion, abandonment or 30-second timeout. Recovery contributes only to eventual success.

| Phone | First correct | Wrong first | No card | Eventual | Abandoned | Timeout |
|---|---:|---:|---:|---:|---:|---:|
| A | 11/14 (78.6%) | 3 | 0 | 13/14 | 1 | 0 |
| B | 13/14 (92.9%) | 0 | 1 | 13/14 | 1 | 0 |

First-card difference +14.3 percentage points. The same 10 tasks succeeded first on both. A opened Ferrybridge C before Monk Fryston & Ferrybridge batteries and Eccles before Torness to Eccles. Both recovered. A opened South West solar for Exeter and was abandoned. B succeeded first on those three. A succeeded on Midlands solar in replay. B showed no card and was abandoned after 23.946 s and 41 pointer releases. Releases do not measure distinct taps. No other exceptions.

The owner pilot used modified cues, repeated tasks and fixed order. One participant cannot support a meaningful participant-level uncertainty interval. Desktop has zero guided starts. Both formal cohorts remain at 0/24. Keep this outside formal scores and fresh test sets. No general 90% claim, acceptance or v1.0 readiness. Raw sessions, timestamps, private addresses and builds stay private. Hardware model, browser version, full event sequences and paired rendered screenshots unavailable. This retrospective record does not amend the precommitted plan.

## Replay regression

At noon on the saved 19 December fixture, emulated touch at the centre reached the canvas. Both versions populated the Midlands solar card but a shared CSS rule hid it while replay was open. Temporarily hiding the panel revealed the card. The actual pilot gestures cannot be reconstructed. Preserve the failure.

The separate B prototype pauses playback on selection, shows the card above a compact time slider and restores the full panel with Replay ↑, close or Escape. An initial overlap from a forced-visible close control was corrected. [Browser checks](test.py) and [output](results.txt) cover touch at 448 × 803 and 390 × 780 map sizes and mouse at 1280 × 800. The 320 × 632 and 844 × 390 outer windows were resize checks after selection. The outer header takes 64 pixels. Verified visible card at noon, separation from timeline, slider key to 11:55, time retention and focus return. Chromium used reduced motion and skipped GPU drawing. This is no evidence of rendered visual quality. Owner confirmed the card opened on the phone in a separate unscored retest. Other controls and all devices still warrant review. No rescoring.

## Reproduce in isolation

Use a trusted checkout with rc.4 history, Python 3.12+, Git and Three.js 0.128.0. Resolve the absolute path of this directory as M. From an empty scratch directory outside the checkout run the following.

    npm install --ignore-scripts --no-save three@0.128.0
    python3 "$M/rebuild.py" "$PWD/node_modules/three"
    python3 "$M/test.py"

The test needs Python Playwright and Chromium at /usr/bin/chromium. [Rebuild](rebuild.py) redirects the [kit builder](../physical/build.py) to temporary paths, checks both underlying builds and applies [replay.patch](replay.patch) only to the generated study/B.html. This includes the guided camera changes. Never apply it to production or stack alternative Concept C patches. The rebuilt B matched the retested file byte for byte. [Launcher](replay.html) and [local server](app.py) support an unscored private check via python3 replay/app.py on loopback port 3001. No saved sessions required. For a visual review enable real rendering. The launcher centres one target and disables search, so also review normal overview and controls in a disposable build. Verify [checksums](SHA256SUMS) first.
