# Gunkworks v2: the real packed meshes

Astra's `gunkworks-packed.glb` (sha256 `88c0170bebb285e4…`, from codex/vendor-production @ 6d1b0a1) sits in our 420 × 320 × 200 carton atlas. The GLB is in metres with its origin at the front-bottom-centre of the carton (origin: base), so it is placed with no offset. It rests on v1's 18 mm tray insert. The shelf is the live Gunkworks slot under the Squish Press at **223 mm**, in the front row 615 mm out from the wall. Eyes are at 1620 and 950 mm, 1.65 m out.

`renders/` holds the front view from each eye, a 3/4 view, a top-down cutaway and a front cutaway, in colour and gray. `v1-proxy-same-views/` has the same views of the v1 proxy.

| | v1 (proxy, ../fit.json) | v2 (real meshes) | Astra's sheet |
|---|---|---|---|
| pump x-extent | -141 to 69 | -141 to 69 | −141 to 69 |
| cup x-extent | 67 to 171 | 67 to 171 | 67 to 171 |
| tallest part | 158 | 158 (paddle) | 158 |
| front / back clearance | 8 / 30 | **8 / 30** | 8 / 30 |
| left / right | 69 / 39 | 69 / 39 | 69 / 39 |
| headroom | 162 | 162 | 162 |
| window match | within 2 mm of the print | **within 2 mm of the print**; the crown rises 11.7 mm above the window top, as printed | |

- **All clearances pass.** The tightest is 8 mm, from the pump cheeks to the carton front.
- **The real meshes match the proxy footprint exactly.** Astra built the packed pose to v1's fit.
- **Only the cup changed.** It is now 124.3 mm tall with a separate purple paddle reaching 158 mm. The graduated clear wall and the hose are one translucent mesh.
- **The reveal matches the printed window art.** The pump face fills the left of the window and the lime cup the right, as printed, and the hose link reads through the clear hose.
