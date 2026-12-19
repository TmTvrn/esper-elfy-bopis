# Product illustrations · Cloud Astra Light

[Batch 01](batch-01/) · [Batch 02](batch-02/) · [Small shelf proof](review-31/) · [Independent review](https://github.com/TmTvrn/esper-elfy-bopis/pull/26#issuecomment-7859612653)

These are the native ChatGPT Images returns. All four match the original image tool files byte for byte. The PNGs, JSON prompt records and proof have separate checksums. After Git LFS hydration, run this from this directory.

```sh
for folder in batch-01 batch-02 review-31
do
  (cd "$folder" && sha256sum -c SHA256SUMS) || exit 1
done
```

## Provenance

Each row has one recorded generation on 19 December 2026. Times are the native output files’ timestamps in UTC. The tool did not report a reproducible seed. The JSON and full SHA-256 values in each batch are the records of the actual inputs and returned files. The first batch writes revision 1.0 in JSON. It corresponds to v1.0 in the filenames below.

| Collection and study | Revision | UTC | Input | SHA-256 prefix |
|---|---|---|---|---|
| 001 Storm Shoal | v1.0 | 01:29:35 | [CC0 reference and prompt](batch-01/001-storm-shoal-v1.0.json) | b1a57d76e33c |
| 003 Upside-down Rain | v1.0 | 01:30:12 | [CC0 reference and prompt](batch-01/003-upside-down-rain-v1.0.json) | 7162c763b3c0 |
| Action Lab 02 Drop Wall | v1.0 | 01:31:31 | [Text only](batch-02/action-lab-02-drop-wall-v1.0.json) | 3ac59f7e2b7c |
| Expedition 11 Kiln & Line | v1.1 | 01:32:16 | [Text only](batch-02/expedition-11-kiln-line-v1.1.json) | b2c926412aec |

[The source packet](https://github.com/TmTvrn/esper-elfy-bopis/tree/2b000467c335cb8295f6fa17ffb626d98741adb3/art-source/shelf-atlas/display-lab/studies/astra/intake/batch-01) and [the two mechanism briefs](https://github.com/TmTvrn/esper-elfy-bopis/blob/aa702f777d065030b2c05572e35e5e7816b87a73/coordination/review14/briefs.md) live on separate review branches. The exact submitted prompts are also in the adjacent JSON files. **Kiln & Line v1.1** describes the change from [the parked boxed lantern](../../studio/pending/expedition/11-kiln-line-light-tiles.txt) to an unboxed view. The existing Coatroom carton hides the thumbwheels and slots. The [first committed Light brief](https://github.com/TmTvrn/esper-elfy-bopis/blob/1d509ec0/coordination/review14/briefs.md#expedition-11--kiln--line) already said v1.1. There is no separate v1.0 Light render in this batch.

## What to use on the shared shelf

- **Storm Shoal** · Fit the complete square inside the 104 px dark field at the 96 px test width. The gliders have a recognizable ray silhouette. When modeling, use the rhythmic tail contacts and articulated crystal fins as cues to the creature’s origin. Try a bright edge on the active contact so it differs in grayscale. Preserve all eight pieces.
- **Upside-down Rain** · Keep the opaque lavender card. Test the direction of travel with a bottom-to-top sequence on the working model. A single still is ambiguous.
- **Drop Wall** · Use the pale surround to separate the F and key. The counters appear open, though some pixels retain a trace of opacity. In the native alpha channel **69,305 pixels are 1–15**, the maximum is 254 and no pixel is 255.
- **Kiln & Line** · Keep the full 4:3 silhouette, including the 11 px upper margin at half opacity. **42,835 pixels are 1–15** and only **388 are 255**. The wheels indicate the intended action. Check the hidden drive separately.

Measure these values by counting the fourth channel of each native 8-bit RGBA image before resampling. A bounding rectangle around every nonzero pixel includes the peripheral fringe. Test any thresholding on a separate game copy over light, dark and colored gutters. Protect the translucent resin and inspect every edge after mipmapping. Keep the original pixels and their checksums intact.
