# Replay framing reproduction

Local plan and code frozen at ab9eb75bc66095b4a7d72aca0d3d5f67edae2c08. See [plan](PLAN.md). Use a trusted clone named evidence and sibling scratch directories pins for A and framing for B. Follow the plan with [A](../pins/standalone.patch) or [B](standalone.patch) individually. Clean B rebuilt byte identically. Reversing only [the difference](change.diff) on a copy and rebuilding reproduced A. The private server returned both expected HTML hashes and matching stations.bin and terrain_c.webp for B. No instrumented preview.

Recreate lab/replay/study with [the existing kit](../mobile-pilot/README.md#reproduce-in-isolation) and Three.js 0.128.0. Copy this folder's Python files to fresh lab/framing. Use Python Playwright and system Chromium 156 on Linux. Run the first two commands concurrently, with the two extra runs in sequence alongside them. Use fresh output directories. Finally run the assessment and optional gallery scripts with /workspace/shared available.

    python -u check.py flat flat >flat.log 2>&1
    python -u check.py map map >map.log 2>&1
    python -u extra.py flat extra-flat B >extra-flat.log 2>&1
    python -u extra.py map extra-map B >extra-map.log 2>&1
    python assess.py >assessment.txt
    python gallery.py
    python verify.py >gallery.log

Archived logs omit trailing spaces and CSVs use LF. The sandbox blocked initial browser startup before any trial. Reran with browser access. Each mode has eight primary diagnostic rows and three additional B checks. See [file index](FILES.md) for CSVs with relative JSON references and original captures. Rows identify starting actions. Checkpoints include later resize, focus and dismissal. Ordinary means outside replay. The underlying 3D scene draws on request for primary captures. Extra normal-motion 3D checks use geometry only. The synthetic replay and instrumented in-memory camera are for comparison only. No inference about frame rate, actual output or human accuracy. The gallery embeds original JPEGs and its three controls were exercised at 320px.
