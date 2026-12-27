# Review evidence

[Adaptive Selection · Concept C pass two](adaptive-selection/pass-2/README.md) is awaiting evidence. The owner approved documentation and evidence management only.

## Keeping a reproducible record

1. Create one directory per review and pass under `reviews/<topic>/<pass>/`. Link it here and in [HANDOVER](../HANDOVER.md). Record the brief, builder, roadmap items, permissions, last accepted decision, open risks and next decision in README.md. Keep earlier passes intact.
2. Before testing, record full base and candidate SHAs, a durable repository link to the isolated change or permitted patch, scripts, commands, saved data with checksums and exact settings. Save a dated plan with case IDs, tuning exclusions, scoring, stopping rule and build order. Commit the plan before observing results and record that commit in the run report.
3. For each run create a separate directory. Copy the [attempt log header](attempts.csv) and store one row per start, including failures. Use anonymous IDs, UTC dates and ordered JSON arrays quoted as CSV for sequences. Pair screenshots by task, device and build. Preserve original logs and explain corrections separately.
4. Report counts, uncertainty method, failures, untested conditions and a recommendation. Separate human, keyboard and automated evidence. Record the owner's decision, scope and source when given. Link each file from the report. Keep missing evidence marked missing.
5. Use an authorised branch. Keep private conversations, personal data, secrets and audit builds out of the public repository. Store only safe, authorised evidence. Document any redaction or missing dependency. If GitHub writes lack approval, flag the unsaved record and seek a storage decision.
6. Before handover, read the saved files back from GitHub at the exact commit. Check links and confirm another session can recover the work without local files. Include repository, branch, commit, protocol path, permissions and next decision in the prompt. Retrieve evidence directly and never ask the owner to relay files. A chat message or temporary download alone cannot preserve a result.
