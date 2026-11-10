# Turin — Agent instructions

Turin is a Theory of Computation project. Read the project root `context.md`,
`docs/roadmap.md`, `docs/requirements.md`, `docs/non-functional-requirements.md`,
and relevant ADRs before changing a feature. If the context file has been
renamed locally to `CONTEXT.md`, preserve that concurrent change; do not
revert or stage it without inspecting Git status.

## Workflow

- Route requests with the installed `cam-route` skill. Code changes follow
  `ai-native-workflow`; core/CLI changes use TDD where practical.
- **Project-specific verification driver:** read
  [`.agents/skills/verify/SKILL.md`](.agents/skills/verify/SKILL.md)
  after any meaningful code change. Its feature map describes user journeys.
- Run `pnpm verify` (tests, types, builds, CLI smoke); for browser
  affordances run `bash scripts/smoke-browser.sh <browser-key>` against an
  existing terminal-browser instance.
- Preserve evidence in `.verification/evidence/`; this directory is ignored.
- Do not commit, push, merge, deploy, delete user data, or alter external
  accounts without express authorization. When commits are authorized, keep
  them scoped to a single feature, run the relevant checks, and scan staged
  files for secrets first.
- Never reset or overwrite concurrent work on unrelated files.

## Non-negotiable model rules

- A deterministic **one-tape** Turing machine with a seven-tuple is the
  academically required model; multicinta is deferred.
- `packages/core` must remain independent of DOM, React, Tauri and terminal IO.
- Web and CLI consume the same core. Their trace and result must agree.
- ACCEPT, REJECT, UNDEFINED, and STEP-LIMIT are distinct outcomes. Hitting
  Nmax is not mathematical rejection.
- Imported JSON must be validated before execution. The graph's EDIT mode in
  Alpha 0.1 is a preview/inspector, not the full Evan Wallace-style editor.
- No UI polish or desktop packaging may displace mandatory web + ASCII CLI,
  the three presets, and rubric-level QA.

## Reporting

Report actual commands run and results, screenshots/trace artifacts when
available, unverified platforms or features, and current Git status. Do not
present a mock, build output, or a predicted result as a real smoke test.
