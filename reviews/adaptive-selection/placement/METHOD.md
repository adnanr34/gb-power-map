# Reproduction

[Plan](PLAN.md) frozen locally at 6b2f210f3af3ce89941acf256ab1c23d7b0202a6. Use [the prior setup](../labels/METHOD.md) with clean rc.4 sibling exports labels and placement. Use only [A](../labels/standalone.patch) or [B](standalone.patch) per export. Both rebuilt byte identically. Reversing only [the difference](change.diff) on a copy and rebuilding recovered A. Private preview HTML, stations.bin and terrain_c.webp matched B.

Copy the scripts to lab/placement. Use fresh outputs and run the first two commands concurrently. Python Playwright, system Chromium, Node and local Three r128. Clock controls lighting. The saved 15:50 UTC snapshot supplies readings. Only the final idle view overrides interconnector values. DPR 1, touch enabled, reduced motion, SwiftShader Low, on-demand frames and blocked external feeds. The card is opened by script, followed by rotation, return and touchscreen Close. Render rows are unscored diagnostics, including card checkpoints for the same selection. CSV archived as LF.

    python -u check.py A A >A.log 2>&1
    python -u check.py B B >B.log 2>&1
    python assessment.py A B >assessment.txt
    node geometry.js >geometry.log
    python gallery.py
    python verify.py >gallery.log 2>&1

The assessment compares CSS rectangles for visible country labels against one another and visible toolbar, bottom bar, zoom panel, hint and card. Repeated overlaps count once per pair of elements per checkpoint. Largest movement compares top left positions. The separate helper check uses the built placement code with saved rectangles only. The gallery embeds the original 22 PNGs and was exercised at 320px. No accuracy or speed measurement.
