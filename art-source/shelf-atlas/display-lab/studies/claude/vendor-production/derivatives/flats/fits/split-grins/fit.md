# Split Grins: product fits

Real 3D fits of the three Cabinet 13 upper-row figures in our window cartons and blister cards. The figures are the `loop.glb` meshes (`mab_milktooth`, `seam_stalker`, `apron_ghoul`) at the shelf scale and yaw from `measure.mjs`, seated on the measured base and centred front to back. The pack art is our dressed dieline (plum board, the six-figure lettering placement and Astra's grins mark) as an atlas, with the window or bubble as an alpha hole. Upper-row shelf at 0.959 m. Units are game mm.

Every render is in `<figure>/<pack>/renders/`, in colour and gray: front at 1.62 m eye, front at 0.95 m cart eye, 3/4, and a top-down cutaway. `sheet.jpg` has all four.

## Clearances (mm, fail under 5)

| figure | pack | window L / R / top | walls L / R / top | front / back | bubble plan | bubble front / back | min | result |
|---|---|---|---|---|---|---|---|---|
| Mab Milktooth | window carton | 15.92 / 12 / 12 | 121.82 / 117.91 / 102 | 16.83 / 16.83 | | | 12 | pass |
| Mab Milktooth | blister card | | card 121.82 / 117.91 / 102 | | 9.99 | 10 / 10 | 9.99 | pass |
| Hushlurk | window carton | 50.3 / 12 / 12 | 130.67 / 92.38 / 102 | 16.16 / 16.16 | | | 12 | pass |
| Hushlurk | blister card | | card 130.67 / 92.38 / 102 | | 9.99 | 10 / 10 | 9.99 | pass |
| Tallowgob | window carton | 12 / 43.4 / 12 | 124.95 / 156.36 / 102 | 15.18 / 15.18 | | | 12 | pass |
| Tallowgob | blister card | | card 124.95 / 156.36 / 102 | | 9.99 | 10 / 10 | 9.99 | pass |

These numbers come from the transformed mesh vertices in the render itself, and match `clearance-summary.json` to 0.01 mm. Nothing is under 5 mm. The tightest values are the designed 12 mm window margin and the 10 mm bubble offset.

## Found in the renders

- **Fixed: the blister name plate was hidden.** It sat 10–95 mm (Mab) or 10–130 mm (Hushlurk, Tallowgob) above the card bottom, fully behind the existing 561 mm plinth (123 or 158 mm tall). The plinth is a Cabinet 13 fixture, not our insert, so the name now sits on the **card header band** (33.5–80 mm from the card top), right of the SPLIT GRINS mark, with the euro slot centred above them. Both clear the bubble top by **12 mm in the card plane**, which meets the 4 mm requirement. New positions are in `derivatives/flats/split-grins/<fig>-blister-placement-v2.json`. The front items in `derivatives/lettering/split-grins/<fig>/<fig>-placement.json` are superseded and need updating by that folder's owner.
- **Cart-view parallax can't be fixed by shrinking the crown.** From a 0.95 m eye the clear bubble crown projects 737 mm (Mab), 819 mm (Hushlurk) and 806 mm (Tallowgob) above the card bottom, on a 735 mm card, so it crosses the whole header. Each figure's side hull reaches the bubble top at the front, so no crown chamfer keeps the 10 mm clearance. The header reads through clear PET, as `front_cart_950` shows. Only a shallower bubble or a taller card would remove the crossing, and the card is held by the 20 mm headroom.
- The carton windows show the whole figure with the stage visible. The sill sits 28–35 mm below the lowest point, as designed. The side lettering reads bottom to top.
- Hushlurk and Tallowgob sit off-centre in their cartons (window margins 50.3 / 12 and 12 / 43.4). That follows their measured x and yaw, and the symmetric window still clears them.

Sources, commits and hashes are in `fit.json`. Neither the dielines nor the lettering were changed. The dressed SVGs and atlases here are new files.
