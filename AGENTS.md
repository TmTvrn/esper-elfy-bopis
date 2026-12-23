# Shared agent instructions

Project instructions are in [CLAUDE.md](CLAUDE.md). Read them if your tool has not loaded them already.

## Shared kits

- Before each task, including in an existing chat, one agent runs `node tools/refresh-kits.mjs` from the project root. Each kit refreshes after 24 hours or on first use. Keep the same revisions throughout the task. Report failures and preserve modified checkouts. If offline, use trusted cached copies and continue independent work. Read `kits/agent-kit/START.md` for coordination. Project instructions and existing assignments take precedence.
- For design reviews, read the project brief ([design guide](docs/index.html), [park](park/README.md), [park design guide](docs/plans/park/theme-park-visual-design.md)) and its decisions first, then `kits/design-kit/START.md`. Project-specific direction takes precedence. A review ends with findings unless implementation was requested.
- Keep project decisions in the project's own docs, never in `kits/`. Keep both kits out of Git and build outputs.
