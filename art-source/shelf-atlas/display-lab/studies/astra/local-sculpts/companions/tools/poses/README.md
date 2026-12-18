# Companion surface and line repairs

Each study ships a static, posed GLB for pickup and a shelf.glb for the same slot. Select one version at a time. If the metrics set `shared` to true, the two filenames resolve to the same mesh. The original Gallery number set and live scenery packs are separate.

The exporter locates the requested figure in the original pack by node metadata. It removes collapsed triangles and exactly repeated faces only when the original fans, transparent layers, bounds and front or back orientation allow it. The isolated model must match the archive hash. A read-only source adapter then recovers the pose and compares its original positions, colors and indices with that isolated model. Where collapsed corners were removed after indexing, the exporter compares referenced corners in order.

After applying the family patch, positions use the original pivot and uniform scale. The output keeps the node names, materials, mesh slots, scene and 16-bit quantization. Final checks cover bounds and the exact output fingerprint. When a transparent shell is unchanged, its three buffers are compared separately. Retain depth testing for both surfaces and disable depth writes for translucent nodes.

## Reproduce one tier

Use Node 26 with the BOPIS checkout at `2b599ce0f997417e135ab6f1d68cbf5fadb55c73` and the sibling `esper-elfy-save-sparky` at `1dd77aad23fea1ed9ddec803657d06332779880f`. The chosen scenery pack must be hydrated by Git LFS. Run in this tools folder and set `BOPIS_REPO` to that pinned BOPIS root, or invoke the tool by path from the pinned root.

```sh
node recast.mjs mother_drain_3d full
node recast.mjs bishop_bubblegulp_3d shelf /tmp/bubblegulp-shelf.glb
```

No output argument means an in-memory comparison. With a filename the exporter creates a new file and refuses to replace an existing one. Both checkouts are used as read-only inputs. The ready-made GLBs also work without either source checkout.
