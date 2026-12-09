# ZERO//DAY — Network Defense

## Non-negotiable rules
- This repository is PRIVATE during development. Never change visibility, enable/publicly deploy Pages, post public artifacts, add external telemetry or share repo contents outside authorized tools without explicit owner approval.
- Do not touch unrelated projects, credentials, repository settings, or user data.
- Work on a dedicated feature branch and open a private PR; do not merge unless authorized. Verify current head before writing. Do not overwrite changes from other agents.
- Keep all artwork, names, levels, UI and audio original; no copied proprietary assets or game levels.
- Cybersecurity mechanics are fictional, game-only simulations. Do not add offensive real-world network behavior.

## Engineering and quality
- Inspect README, docs and relevant sources before making changes. Keep engine rules independent of UI and rendering. Preserve deterministic gameplay and static browser hosting.
- Prioritize a satisfying complete gameplay loop, legible threat/tower states, clear feedback, accessibility, responsive layout, no external runtime dependencies and performance on ordinary laptops.
- Run npm test and npm run build for every change; smoke-test the browser when available. Report any unavailable validation explicitly. Never invent test results.
- Do not add dependencies or external services unless justified by measured benefit and owner authorization when paid or privacy-sensitive.
- Document changes, test evidence and limitations in the PR. Update roadmap and design docs where relevant. Favor incremental, reversible changes over broad rewrites.
