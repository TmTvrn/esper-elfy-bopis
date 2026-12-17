# Extracted pack faces

These are product-specific print layers taken from the 218 native masters on `codex/vendor-production` (masters at `3fc7db0`, queue in `coordination/vendor/queue/queue.json`).

## For each job

Path: `derivatives/faces/<job-id>/`, where `<job-id>` is the queue id with `/` replaced by `__`, e.g. `toys__black-lagoon-ooze-tin`.

| File | What |
|---|---|
| `face.png` | The printed front panel, isolated and perspective-corrected to a straight-on rectangle (or a cylinder unwrap for tins and jars), with room background removed. RGBA. Native resolution, no upscale. |
| `face-<n>.png` | Further faces: side, lid, back or card, when the master shows them |
| `mark.png` | The brand mark or illustrated hero element cut out on transparency, for seals, ornaments and shelf-edge headers |
| `art.png` | Optional. The illustrated product art without lettering, when separable |
| `type.svg`, `type-outlined.svg` | Editable lettering that re-sets the pack's name and product line in an installed open font. Matches the master's layout and corrects broken or invented text. No claims. |
| `proof.jpg` | From `tools/face_proof.py`: the master, face, mark and type, plus a mixed shelf row in colour and gray |
| `<file>.json` | Provenance: job id, master path, master commit `3fc7db071575e55bfbefeb4265289b87067fab58`, master sha256 and pixel size, crop quad corners, output size, alpha, method, intended placement (from queue `board` / `note`), status `ready` |

## Rules

- The masters are never modified.
- Perspective correction uses the four visible face corners (`cv2.getPerspectiveTransform`). Record the corners. Aspect follows the pack's real proportion where it's known (`derivatives/shelf/bays.tsv`, the shelf plan), and otherwise the measured edge lengths.
- If a master resists cleanup (heavy occlusion, a curved face too oblique, text unrecoverable), record why in `notes.md` and move on.
- Skip Astra-processed designs: checkout snacks (N7), SipZip, print sets, Packier, the Aster and Calyx tags, the Daily Pour carton, the Sludge Wink seals and the Split Grins mark.
- Before reusing art, crop out any tiny Earth toys or Earth shoppers in the backgrounds. DELIVERY.md notes Virelight and SweepVolt.
