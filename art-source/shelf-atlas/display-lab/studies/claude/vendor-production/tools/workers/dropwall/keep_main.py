#!/usr/bin/env python3
"""keep_main.py RGBA.png: zero alpha outside the largest connected component (alpha > 8), in place."""
import sys
import numpy as np, cv2
from PIL import Image
p = sys.argv[1]
a = np.array(Image.open(p).convert('RGBA'))
n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 8).astype(np.uint8), connectivity=8)
if n > 2:
    k = 1 + int(np.argmax(st[1:, 4]))
    a[..., 3][lab != k] = 0
    Image.fromarray(a, 'RGBA').save(p, optimize=True)
print(p, 'components', n - 1, 'kept largest')
