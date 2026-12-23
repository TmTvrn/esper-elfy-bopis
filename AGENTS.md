# Shared agent instructions

Project instructions are in [CLAUDE.md](CLAUDE.md). Read them if your tool has not loaded them already.

## Design Kit

- At session start, one agent runs `node tools/refresh-design-kit.mjs` before anyone uses the kit. Keep that revision for the session. Report refresh problems without interrupting independent work.
- For design reviews, read the project brief ([design guide](docs/index.html), [park](park/README.md), [park design guide](docs/plans/park/theme-park-visual-design.md)) and its decisions first, then `kits/design-kit/START.md`. Project-specific direction takes precedence. A review ends with findings unless implementation was requested.
- Keep project decisions in the project's own docs, never in `kits/`. Git ignores the kit, and it is not part of any build.
