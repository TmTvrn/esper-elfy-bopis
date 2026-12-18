# Brood and Bairn through Shalegrin

Nine [Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md) toys went from 101,084 triangles to 26,716. The plates compare each square Gallery portrait with the packed toy, the original Neon study and the [installed finish](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-8-finish.js). All three models use the store’s pickup camera and lights.

## The rider and the cook

![Brood and Bairn, Pitch Glug and Scrollforge compared with their Gallery portraits](brood.webp)

**Brood and Bairn** has a teal rider high over the horns. Seven incisors follow the painted arch between the two tusks. Each one has six sides and a closed base. The row adds 84 triangles.

**Pitch Glug** has a separate knuckle over each of the three drips under one fist. Three more fingers close over the cauldron lip. The glossy pitch picks up amber light as it runs between the teeth, into the pot and over the edge. Seven airborne drops and the six knuckles add 260 triangles in the original draw. **Scrollforge** has a copper edge around the dark iron scrolls, so the hot core and the eyes remain separate points of light.

## A star you can see through

![Smudgehex, Madame Devoura and Elder Nub compared with their Gallery portraits](velvet.webp)

**Smudgehex** already had a hollow star in the middle. From the initial pickup angle the red inside walls filled most of the opening. A turn brings the opening into view. A ray through its center at the hand camera now exits the back, while rays on either side land on the torso.

**Elder Nub** shows his raised knee behind four whiskers. The seven seed packet bases now rise the last 3.5 mm to meet the figures. Both versions of Elder Nub stand on the box.

## Mind the hem

![Madame Devoura in her Split Grins carton before and after fitting, including the square portrait claim card](carton.webp)

**Madame Devoura** has nine ivory teeth down each side of the seam and six amber eyes in the folds. Bending each tooth from its root brings the tips clear of the velvet without moving the tongue. The gown stays inside the steel rule of the window, with 8 mm at the narrowest point. The original packed doll projected 1.4 mm beyond the print plane. The new one sits 33.9 mm behind it. The carton, nameplate and portrait use the store’s regular geometry and artwork.

## A tilted grin

![Grinlump, Nightgrin and Shalegrin compared with their Gallery portraits](nightgrin.webp)

**Grinlump** turns both blue cheeks into view. **Nightgrin** tilts the head and curls the tail out to the left, clear of the hand. **Shalegrin** presents the open jaws and rib cage at an angle. The two nearest gems on the dig tray clear the new figure by 13.2 and 14.1 mm.

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup, on a scale of 0 to 255. Each study keeps its four embedded maps.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Brood and Bairn | 10,426 | 3,284 | 109.2 | 78.4 | 105.6 |
| Pitch Glug | 15,700 | 3,796 | 83.1 | 72.0 | 94.9 |
| Scrollforge | 11,590 | 3,080 | 103.5 | 48.8 | 91.2 |
| Smudgehex | 19,374 | 2,492 | 52.3 | 37.4 | 45.6 |
| Madame Devoura | 15,983 | 3,202 | 52.3 | 33.7 | 47.8 |
| Elder Nub | 7,389 | 2,838 | 102.6 | 90.8 | 103.2 |
| Grinlump | 7,200 | 2,260 | 97.1 | 69.8 | 88.6 |
| Nightgrin | 5,642 | 2,768 | 194.1 | 191.3 | 180.7 |
| Shalegrin | 7,780 | 2,996 | 142.8 | 120.9 | 139.7 |

## Verification

Run `node --test tools/{vendor-sculpt-8-finish,batch-casts,cast-contacts,grins-display}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. The tests check the source hashes, UVs, orientation, crossings, attachments, carton margins and pickups at both standing and cart height. All nine raw GLBs passed the mesh checks as issued.

The browser registered 179 copies of 84 figures. The default and `&cast=vendor8` each fetched all 84 GLBs once. Partial metadata with Pitch Glug, Madame Devoura and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched zero. All five passes completed without failed requests.
