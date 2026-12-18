# Companion repair exporter

These optional variants retain the source pose, material slots, per-node metadata and quantization of the BOPIS companion models. Each folder contains an inspection GLB named for the model, a smaller shelf.glb for the same slot, a comparison sheet and a model-specific patch. Use one tier at a time.

The exporter reads the existing scenery pack and captures a single frame from Save Sparky in memory. It checks that the original position, color and index buffers match before it changes any surfaces. The result must match the recorded bounds, materials, node layout and SHA-256 for the requested tier. It never writes to either source checkout unless given a new output filename there. Existing files cannot be overwritten.

## Reproduce

Use Node 26 with a BOPIS checkout at `2b599ce0f997417e135ab6f1d68cbf5fadb55c73` and its sibling `esper-elfy-save-sparky` at `1dd77aad23fea1ed9ddec803657d06332779880f`. The relevant GLB must be hydrated by Git LFS. Set EXPORTER to this tools folder, then run from the pinned BOPIS root or set BOPIS_REPO to that root.

```sh
node "$EXPORTER/rebuild.mjs" pilot_quib_3d full
node "$EXPORTER/rebuild.mjs" pilot_quib_3d shelf /tmp/pilot_quib_3d-shelf.glb
```

Matching the inputs is required only to rebuild. The supplied GLBs can be used on their own. The comparison images are software renders of the inspection tier with a source sprite and matched before and after views. Final transparency and depth order depend on the display renderer.
