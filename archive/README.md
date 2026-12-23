# Archive

Earlier playable builds, kept so they can be opened and compared. The game is the [park](../park/README.md). Nothing here is developed further, and nothing in `park/src` reads from here.

| Build | What it was | Open it |
| --- | --- | --- |
| [Gray store](gray-store/) | The grayboxed store with order 4471, the FLASHFOLD race. Moved here from `game/` on 23 December 2026. | `npm --prefix archive/gray-store ci`, then `npm --prefix archive/gray-store run dev` |
| [Display Lab and Explore store](../art-source/shelf-atlas/display-lab/README.md) | Order 4472 across 47 displays and three levels. It stays in `art-source/`, because the park's figures and logos are made from its originals. | Install the gray store's packages, then `node art-source/shelf-atlas/display-lab/tools/serve.mjs` |

Order 4471 is still playable in the park, by the same rules. The park has its own copies of the controls, order rules and scanner sounds it once shared with the gray store.

Older notes and reports say `game/`. Read that as `archive/gray-store/`. The last commit with the old layout is `22cce838`.
