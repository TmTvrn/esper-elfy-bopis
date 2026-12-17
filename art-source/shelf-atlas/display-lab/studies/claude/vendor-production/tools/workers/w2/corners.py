import sys, json, cv2, numpy as np
from PIL import Image
# cut png + bbox offset -> approx 4 corners in master coords
for name in sys.argv[1:]:
    a = np.array(Image.open(f'cut/{name}.png'))[:,:,3]
    bb = json.load(open(f'cut/{name}.json'))['bbox']
    m = (a > 200).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9,9),np.uint8))
    cs,_ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    hull = cv2.convexHull(c)
    for eps in np.linspace(0.005, 0.1, 60):
        ap = cv2.approxPolyDP(hull, eps*cv2.arcLength(hull, True), True)
        if len(ap) <= 4: break
    pts = ap.reshape(-1,2) + np.array(bb[:2])
    print(name, len(ap), pts.tolist())
