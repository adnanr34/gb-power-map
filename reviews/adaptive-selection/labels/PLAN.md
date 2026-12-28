# Offshore labels · Frozen appearance comparison · 41 and 64

Owner approved only visual treatment of import and export labels after all-card acceptance 44625e0cf637b1974babbe86d80d1b6b4c13d069. Clean rc.4 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b with one standalone patch from cards/final (A) or here (B). Build with python src/tools/build.py. A reproduced exactly. Hashes below.

Unscored repeat visual diagnostics only. Use saved 19 December 2026 15:50 snapshot, frozen 02:00 and 12:00 UTC lighting in both builds. A and B in parallel using the same harness, mobile Chromium at DPR1, reduced motion and Low SwiftShader on request. Default opening at 448×803, east 390×844, west 320×568, Channel 844×390 then east with zeroed interconnector readings only as a synthetic idle control. Freeze camera, layer, flow and time in each pair. Check visible labels, rectangles, text, symbols, values and contrast including idle. Inspect matched renders for visual hierarchy and readability. Offscreen and colliding labels may already be hidden. No change to visibility rules, wording, 2D fallback, Journey or data. No selection trial, hardware assessment or scores. Stop after matrix and preserve retries separately.
0f228e1faecbc892db48907e017f79e9612ad78b2bba023956c43b718bc19031  /workspace/cards-final/index.html
e80c4e74c855880e72e20f4a26be9c53eaa939e3efe7870ce19c2ba32e3edb36  /workspace/labels/index.html
463f3cf1c19d8c081601c4978250795f4bfe568717e99c0f4eb45556259f495a  standalone.patch
