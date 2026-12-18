# Ghost Cream · cup wrap (paper sleeve printed on a tapered cup)

**Provisional size, game mm.** Real sizes are an estimate from the master and are scaled ×2.5 (the counter-stock scale assumed in `derivatives/flats/snacks`). Astra owns the final numbers.

| Part | Real mm | Game mm |
|---|---|---|
| rim diameter | 90 | 225.0 |
| base diameter | 68 | 170.0 |
| printed wall height | 100 | 250.0 |
| mean circumference | 248 | 620.0 |

Template `label` with circ=620, h=250. Panels: back_a 77.5×250, left 155.0×250, front 155.0×250, right 155.0×250, back_b 77.5×250.

Back copy (18 words): “Swirled fresh at the Melt House counter. The cup prints the ghost; the soft serve finishes its head.”

The cup tapers (rim 90, base 68 real), so the true print flat is an arc sector. Astra (issue #1, 23:21): use this rectangle on the live tapered mesh, mapping the same angle around each radius, so u is angle (0..360 degrees, seam at the back between BACK halves) and v runs rim to base. The ghost arc spans 140 degrees centred on FRONT at its measured aspect, so the face stays round near the centre. Game art only; a physical sheet would need the sector.

**Usage:** game art only (rectangular wrap on tapered mesh); a physical sheet needs an arc sector.
