# Mobile walkthrough · rc.8 · 28 December 2026

[Plan and checksums](PLAN.md) · [Handover](HANDOVER.md) · [File index](FILES.md) · [Smoke script](smoke.py)

[PR 23](https://github.com/adnanr34/gb-power-map/pull/23) merged after owner sign-off 1b09b6f. Main a9968d55dedad7104744387a67ad739c4d92dea3 rebuilt byte-identically to live HTML. Open issues 2, 3, 4 and 6. No open PRs at check. Remote evidence remains 745a8bee11cd5d46ec211c629e6a061dd655386e.

Export main twice with git archive. Keep A clean. On B only, run git apply --check then git apply with the standalone patch linked in the plan. No manual changes. Run python src/tools/build.py in each. The private preview serves uninstrumented B with matching HTML hash. Station and terrain resources responded. No production changes.

For diagnostic runs use the sibling lab setup in [the earlier method](../actions/METHOD.md) with smoke.py in lab/rc8. Run python smoke.py map map B and python smoke.py flat flat B. Local fixture, synthetic three-step replay, external feeds blocked, reduced motion, DPR 1, UTC, on-demand Low 3D and separate 2D fallback. Scripted site selection bypasses picking. Touch adjusts the slider and closes the card. Repeated turn log entries are one checkpoint per run.

Both runs retained Rocksavage & Carrington from portrait through rotation and a change from noon to 11:55 UK. Close restored slider focus at 11:55. In the [3D landscape render](map/B390rturn.jpg) the card sits beside the timeline, leaving the selected area visible. The site label sits close to Sheffield and the search bar partly covers Glasgow. Check actual navigation on the phone. These runs establish neither fine time control with a long timeline nor finger accuracy, physical rendering or human preference. Owner walkthrough pending.
