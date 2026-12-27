# Physical validation 01 · enrollment pending

The owner approved moving the refined prototype to physical validation. The [plan](PLAN.md) was committed at 9d5bcbe96c92d10c1ef53ac0d99f53a11659757b before setup checks. There is no connected physical phone or participant pool in the cloud workspace. No invitations, deployment, public preview, participant enrollment or human input took place. The study remains open.

| Physical input | Participants | Clean starts | Refined starts | Accuracy |
|---|---:|---:|---:|---|
| Phone touch | 0/24 | 0 | 0 | Unknown |
| Desktop mouse | 0/24 | 0 | 0 | Unknown |

No confidence interval or readiness claim is possible. Pilot codes X and Y and automated code T are excluded. Do not merge or publish either build. Keep private logs away from this public repository. Preserve the previous six-layout diagnostics separately.

## Private kit

[Startup instructions](START.txt) · [Local server](serve.py) · [Session interface](index.html) · [Map instrumentation](bridge.js) · [Analysis](analyse.py) · [Handover](HANDOVER.md)

From a clean checkout of this evidence revision in a fresh Linux workspace, use Python 3.12 and Node/npm. Run the following at repository root. Use an unused /tmp/cand and writable /workspace. The [builder](build.py) uses Git exports in temporary directories, checks the original clean and refined HTML digests, adds identical instrumentation, local Three.js and a local-only launcher and generates a private ZIP. Never commit the instrumented pages or participant data.

```sh
mkdir /tmp/cand
git archive 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b | tar -x -C /tmp/cand
npm ci --ignore-scripts --no-fund --no-audit --prefix /tmp/cand/src/tests
cd reviews/adaptive-selection/physical
python3 build.py
```

The kit uses local HTML inside a task frame. The task bar reserves 64 CSS pixels so a 390×844 browser has a 390×780 map. Use the logged map dimensions, not prior full-screen automation dimensions. Keep the same browser, orientation and zoom across builds. Reloading a session preserves already started attempts under the same code and origin. A new origin cannot resume another browser's data. Do not store private files in the served folder. The local server defaults to loopback. A facilitator can run it only on an isolated trusted private network for phone access. No upload endpoint exists.

## Recording and analysis

Each start persists locally before the timer runs. Closed or interrupted sessions retain failed starts. Logs include coded participant, manually entered hardware and settings, user agent, build order, target, recorded setup, first and eventual outcomes, ordered visible card IDs, timed pointer releases and redacted keys. A pointer release can be a pan or drag. Do not call all releases taps. Facilitators should separately note gestures, deviations, withdrawal and any obscured cards using the [attempt template](../../attempts.csv). This build observes non-hidden card elements and selected identity. Check that the participant can actually see them. It cannot certify physical input, consent, identity, screen readability or device speed.

Analyse only authorised de-identified records after facilitator checks. Keep one final JSON per code. The script reports first and eventual counts, order effects, incomplete pairs and bootstrap reference intervals. It cannot replace a quality review or detect every protocol deviation. Rerun the [analysis fixture](verify_analysis.py) for a synthetic unit check. No fixture is study data.

## Technical checks only

- [Setup check](setup.txt) used the local build pages sequentially in a controlled browser with GPU drawing bypassed. Both builds resolved all 14 names, modes, camera distances, solar replay noon and windy scenario. This does not measure selection, renderer performance or physical hardware.
- [Recovery harness](check_log.py) and [log](recovery.txt) use two programmatic card selections in a technical 2D session. Wrong first and eventual correct remained separate in both orders. The first harness was interrupted when the completed task removed its frame. The test now schedules the second selection and the interface defers frame removal.
- [Timer harness](timer.py) and [log](timing.txt) exercised a private 2D technical start, Give up, a 30-second timeout and both downloads. [Setup script](preflight.py), [3D smoke script](smoke.py) and test harnesses take the private server URL as their only argument, with Python Playwright and system Chromium. Do not retain a live private URL in logs.
- The cloud software WebGL check stalled on a browser tap behind heavy rendering. The kit now prepares the initial camera and frame before Show task, pauses 3D drawing while waiting and resumes the ordinary renderer for the trial. A subsequent 3D check reached the first prompt but did not establish responsive timed interaction. Require a local owner pilot on the intended hardware before involving study participants. Record latency, loss of controls or a blank frame, and hold enrollment if the pilot cannot be completed. The timer includes any rendering delays after task reveal.
