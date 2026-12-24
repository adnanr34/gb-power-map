# Start here for the next session

Last project checkpoint, 24 December 2026. Check current main and open pull requests before relying on this note.

**Published:** [Pembroke PR 1](https://github.com/adnanr34/gb-power-map/pull/1) at [3f57ede](https://github.com/adnanr34/gb-power-map/commit/3f57ede). [Deployment succeeded](https://github.com/adnanr34/gb-power-map/actions/runs/51580403505). A local build, zoom/filter test and selected software-rendered desktop and phone-sized views passed. Real-device speed and the complete release checks remain unverified.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B follow-up](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Independent review of the selected prototype, including intermediate zoom and mobile performance evidence |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Three comparable layouts and a recommendation before implementation |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Independent read-only review of PR 1, risks and missing evidence |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

These are open tasks. Opening an issue does not start a session. The owner selected [Model B](DECISIONS.md) as the visual benchmark. To inspect it, build commit edd8070 from source with `python3 src/tools/build.py`. Its checked-in page predates the prototype. Keep the review of the published model in issue 3 separate. The vote does not authorise publication.

## When handing work over

Record decisions in [the decision log](DECISIONS.md). Update the issue with the branch, commit, files touched, decisions, test results, what remains uncertain and the next action. Link previews and the pull request. Update this page when the project checkpoint changes. Keep the issue as the current task record if two sessions are running.
