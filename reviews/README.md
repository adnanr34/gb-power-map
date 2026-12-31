# Review evidence

**31 December 2026 · Independent electricity recheck of a3b9c78** — [Report](product/a3b9c78/README.md) · [Reproduction](product/a3b9c78/EVIDENCE.md) · [Handover](product/a3b9c78/HANDOVER.md). HOLD for national blanks and wind revisions arriving through replay. Earlier results remain historical.

**31 December 2026 · Independent electricity recheck of c64fe42** — [Report](product/c64fe42/README.md) · [Reproduction](product/c64fe42/EVIDENCE.md) · [Handover](product/c64fe42/HANDOVER.md). HOLD for conflicting publications and solar fallback. Earlier reviews remain historical.

**31 December 2026 · Independent electricity recheck** — [Report](product/7f2f3ad/README.md) · [Reproduction](product/7f2f3ad/EVIDENCE.md) · [Handover](product/7f2f3ad/HANDOVER.md). HOLD 7f2f3ad. The mapped station tests passed. Solar and Journey discrepancies remain.

**30 December 2026 · Independent electricity follow-up** — [Report](product/e147b6e/README.md) · [Reproduction](product/e147b6e/EVIDENCE.md) · [Handover](product/e147b6e/HANDOVER.md). Hold e147b6e pending corrections and retest. This finding applies to the reviewed revision only.

**30 December 2026 · Independent v1.0 review** — [Engineering brief](product/v100/BRIEF.md) · [Report](product/v100/README.md) · [Evidence](product/v100/EVIDENCE.md) · [Handover](product/v100/HANDOVER.md). Continue qualification. Two essential data issues remain at review time. Earlier instructions below are historical.

[30 December 2026 · v0.20.0 review and next steps](product/v020/README.md). Item 116 precedes v1.0 qualification. The Switch opening is approved. Earlier candidate holds and planning prompts below are historical.

[Journey creative review](journey/rc10/README.md) · [Historical rc.10 handover](journey/rc10/HANDOVER.md)

[rc.10 combined candidate](adaptive-selection/rc10/README.md) · [Adaptive Selection handover](adaptive-selection/rc10/HANDOVER.md)

[rc.8 phone walkthrough](adaptive-selection/rc8-walkthrough/README.md) · [Walkthrough handover](adaptive-selection/rc8-walkthrough/HANDOVER.md)

[Accepted offshore label placement](adaptive-selection/placement/README.md) · [Placement handover](adaptive-selection/placement/HANDOVER.md)

[Accepted offshore label colours](adaptive-selection/labels/README.md) · [Colour handover](adaptive-selection/labels/HANDOVER.md)

[Accepted mobile card controls](adaptive-selection/cards/README.md) · [Card handover](adaptive-selection/cards/HANDOVER.md)

[Proposed immediate Focus and Share](adaptive-selection/actions/README.md) · [Station pass handover](adaptive-selection/actions/HANDOVER.md)

[Accepted landscape replay](adaptive-selection/landscape/README.md) · [Landscape handover](adaptive-selection/landscape/HANDOVER.md)

[Owner phone findings](adaptive-selection/phone-confirmation/OBSERVATIONS.md) · [Phone handover](adaptive-selection/phone-confirmation/HANDOVER.md)

[Accepted replay framing](adaptive-selection/framing/README.md) · [Framing handover](adaptive-selection/framing/HANDOVER.md)

[Accepted pin hierarchy](adaptive-selection/pins/README.md) · [Pin handover](adaptive-selection/pins/HANDOVER.md)

[Accepted prototype menu](adaptive-selection/menu/README.md) · [Menu handover](adaptive-selection/menu/HANDOVER.md)

[Mobile visual review](adaptive-selection/mobile-visual/README.md) · [Visual handover](adaptive-selection/mobile-visual/HANDOVER.md)

[Mobile pilot and replay](adaptive-selection/mobile-pilot/README.md) · [Pilot handover](adaptive-selection/mobile-pilot/HANDOVER.md)

[Physical validation 01](adaptive-selection/physical/README.md) · [Study handover](adaptive-selection/physical/HANDOVER.md)

[Keyboard refinement](adaptive-selection/keyboard/README.md) · [Previous handover](adaptive-selection/keyboard/HANDOVER.md)

[Keyboard and orientation review](adaptive-selection/orientation/README.md) · [Earlier handover](adaptive-selection/orientation/HANDOVER.md)

[Pass three report](adaptive-selection/pass-3/README.md) · [Pass three handover](adaptive-selection/pass-3/HANDOVER.md)

[Validation 01 and pending decision](adaptive-selection/validation/README.md) · [Earlier handover](adaptive-selection/validation/HANDOVER.md)

[Adaptive Selection · Concept C](adaptive-selection/pass-2/README.md) · [Pass one](adaptive-selection/pass-2/pass-1/original/README.md) · [Pass two](adaptive-selection/pass-2/pass-2/original/README.md) · [Inventory](adaptive-selection/pass-2/FILES.md) · [Handover](adaptive-selection/pass-2/HANDOVER.md)

Both prototype archives recovered. Accepted for device validation only. The historical 75.6% and 86.5% study and exact covered panel state remain missing.

## Keeping a reproducible record

1. Create one directory per review and pass under `reviews/<topic>/<pass>/`. Link it here and in [HANDOVER](../HANDOVER.md). Record the brief, builder, roadmap items, permissions, last accepted decision, open risks and next decision in README.md. Keep earlier passes intact.
2. Before testing, record full base and candidate SHAs, a durable repository link to the isolated change or permitted patch, scripts, commands, saved data with checksums and exact settings. Save a dated plan with case IDs, tuning exclusions, scoring, stopping rule and build order. Commit the plan before observing results and record that commit in the run report.
3. For each run create a separate directory. Copy the [attempt log header](attempts.csv) and store one row per start, including failures. Use anonymous IDs, UTC dates and ordered JSON arrays quoted as CSV for sequences. Pair screenshots by task, device and build. Preserve original logs and explain corrections separately.
4. Report counts, uncertainty method, failures, untested conditions and a recommendation. Separate human, keyboard and automated evidence. Record the owner's decision, scope and source when given. Link each file from the report. Keep missing evidence marked missing.
5. Use an authorised branch. Keep private conversations, personal data, secrets and audit builds out of the public repository. Store only safe, authorised evidence. Document any redaction or missing dependency. If GitHub writes lack approval, flag the unsaved record and seek a storage decision.
6. Before handover, read the saved files back from GitHub at the exact commit. Check links and confirm another session can recover the work without local files. Include repository, branch, commit, protocol path, permissions and next decision in the prompt. Retrieve evidence directly and never ask the owner to relay files. A chat message or temporary download alone cannot preserve a result.
