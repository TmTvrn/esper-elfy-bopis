# BOPIS · New arrivals

Open [the contact sheets](index.html) in a private checkout with Git LFS files present. No server or network is needed. Choose a section or studio, or search by product name or queue ID. Open any image to see its native size, generation prompt and project files. Use the arrow keys to step through the selection. Escape returns to the sheet. **Print sheets** prints the current selection by section.

**Meet the makers** pairs original character portraits with their design notes. These are the sculpt references for Riftwick, Little Dipper and Sipfruit.

The **Second prints** sections show artwork made to fit an existing item. Search a product, an application such as “Folding sleeve,” or the parent job ID. Each record identifies the product art that guided it and the exact submitted prompt. Dimensions describe the delivered master.

The **Print workshop** section presents five supervised finishing passes. Open a print set for its editable SVG and workshop notes. The other views link to the original generation or to a specific camera.

The store views are captures from the private display lab. Open a view for its `?shot=` parameter. Product plates show generated artwork. A design brief describes the idea for a product, and the [production queue](../queue/index.html) tracks placement separately.

## Refresh after a batch

Use Node 24 and ImageMagick 7 from the repository root. Bring the new masters and matching text records into the checkout first.

```sh
node coordination/vendor/queue/build.mjs
node coordination/vendor/gallery/build.mjs
```

The generator reads the queue’s delivered master records as well as editable print previews in `studies/astra/finishing` and floor captures in `studies/astra/production/store`. It writes [plates.js](plates.js) and leaves the artwork intact. Keep that file beside the HTML. New capture routes can be added to `rooms` in [build.mjs](build.mjs).

## Send a private, self-contained copy

```sh
node coordination/vendor/gallery/build.mjs --portable /workspace/BOPIS-vendors.html
```

The export also refreshes the local sheets. The single file includes reduced WebP previews, source paths, native pixel sizes and exact prompts. The reference images and full-resolution masters stay in the checkout. The preview edition is private project material and should stay outside the public game build.
