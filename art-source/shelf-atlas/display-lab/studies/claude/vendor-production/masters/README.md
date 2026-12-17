# Master intake

This folder holds records only. Masters stay where Neon (`studies/neon/vendor-art/` on `neon/vendor-art`) or Astra put them.

`intake.tsv` has one row per delivered master file. It ships as a header-only template. Columns:

| Column | Meaning |
|---|---|
| `master_path` | Repo-relative path on the producer's branch |
| `producer` | `neon` or `astra` |
| `source_commit` | The last commit on that branch to touch the file |
| `brand`, `product`, `board` | Proposed BOPIS brand, product and board slug (see `catalog/brands.tsv`) |
| `width`, `height` | Pixels, read from the bytes. Blank while the file is `pointer-only` |
| `sha256` | Content hash. For an LFS file this is the LFS oid, so it is known before the pull |
| `prompt_path` | Sibling prompt `.txt`, or the board's draft prompt |
| `routed_to` | Workers, separated by `;`: cutouts, transparency, logos, type, flats, game, catalogs, shelf, merch. The tool fills a first guess from the file name; the lead edits it |
| `status` | `new` → `routed` → `in-progress` → `ready` or `rejected`, or `pointer-only` / `unreadable:*` from intake |

## Adding a batch

```sh
git fetch origin neon/vendor-art            # intake.py fetches nothing
git lfs fetch origin neon/vendor-art        # optional, gives width/height
vp/bin/python tools/intake.py --branch origin/neon/vendor-art --dry-run
vp/bin/python tools/intake.py --branch origin/neon/vendor-art [--since <last-seen-sha>]
```

- `--path` defaults to `art-source/shelf-atlas/display-lab/studies/neon/vendor-art`. For Astra deliveries, pass Astra's path; the producer is then guessed as `astra`.
- A row is only appended once for each `(master_path, sha256)`. A changed file gets a new row.
- Metadata comes from a sibling `<stem>.json` (`brand`, `product`, `board`, `prompt`) or a `<stem>.txt` prompt. Without one, the tool matches path parts against catalog groups and proposed brands.

Tested as a dry run against Astra's references: `--branch e24008f… --path …/astra/packaging/references` read 305 files, and all 305 had dimensions and sha256 matching the catalog. `--since e24008f` against `HEAD` gives 0 rows. `origin/neon/vendor-art` did not exist on the remote when this was written. The tool exits with a fetch hint until it does.
