# Fits worker scripts (F1)

Copied from the session where they first ran. Set VP_MASTERS to a checkout of codex/vendor-production at 3fc7db0 (masters, scenery/loop.glb with Git LFS) and VP_SCRATCH to a working folder; the .html and .mjs files carry ${VP_SCRATCH} / ${VP_MASTERS} placeholders to substitute.

- render_art.py rebuilds any fits atlas from its tracked dressed SVG, pixel-identically (see each atlas JSON's art_note).
- dumpverts.mjs, gen.py and v2b.py build the Split Grins v2 dielines, dressed SVGs, v3 placements, front plates and render configs.
- render.html and drive.mjs render the fits in headless Chromium (three.js, SwiftShader) on a local static server on port 5240, with pixel-mask occlusion probes.
- publish.py, sheet.py and sg_*.py copy the renders (colour and gray) and write the v1 records.
