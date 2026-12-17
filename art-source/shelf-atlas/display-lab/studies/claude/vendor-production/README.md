# Claude vendor production

Private studies on `claude/vendor-production`, based on `e24008f` (`codex/bopis-vendor-studies`). Astra Cloud directs, Neon generates the masters, and this folder holds Claude's intake, catalog and derivative work. Floor and runtime code belong to Astra. Nothing here is wired into the game.

## Rules

- **Three separate trees.**
  - **References** stay where Astra put them, in `studies/astra/packaging/references/`. They are never copied or edited here. The catalog only links to them.
  - **Masters** stay in Neon's `studies/neon/vendor-art/` or Astra's own paths. `masters/` holds intake records only.
  - **Derivatives** live under `derivatives/<kind>/`: everything Claude produces from a reference or a master.
- **Provenance.** Every derivative has a sibling `<name>.json` that records:
  - the source path, source commit and source sha256;
  - the source pixel dimensions and the output dimensions;
  - the tool or script and its parameters;
  - its status: `practice` (made from an archival reference) or `ready` (made from an approved master).
- **Brand safety.** Original client logos and archival mockups are references only. Derivatives use the proposed BOPIS vendor names and designs, such as Sunspill rather than SolGhee. Don't reproduce a real company's mark, and don't invent product claims. New residents are original nonhuman species: no humans, no familiar Earth animals.
- **Formats.** PNG and JPG go through Git LFS automatically. SVG and JSON are text. Game derivatives use power-of-two sizes and a stated texel budget.
- **Tools** are in `tools/` and run with Python 3 plus Pillow, numpy, OpenCV and vtracer. Each tool documents its usage at the top.

## Layout

| Path | Owner | Contents |
|---|---|---|
| `catalog/` | intake | Catalog of all 305 references, the 184 groups and 32 boards, and the prompt-to-proposal map |
| `contact-sheets/` | sheets | One sheet per board and per group |
| `masters/` | intake | Manifests of the masters Neon and Astra deliver |
| `derivatives/cutouts/` | cutouts | Alpha cutouts, edge cleanup, transparency checks |
| `derivatives/logos/` | logos | Vector marks for proposed vendor brands |
| `derivatives/lettering/` | type | Editable SVG lettering and lockups |
| `derivatives/flats/` | flats | Dielines and flat package art, plus texture prep |
| `derivatives/game/` | game | Optimised runtime-ready textures and atlases (not wired in) |
| `derivatives/shelf/` | shelf | Shelf placement plans per department |
| `derivatives/merch/` | merch | Companion merchandise sets |
