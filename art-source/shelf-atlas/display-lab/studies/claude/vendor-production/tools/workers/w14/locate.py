import sys, numpy as np, cv2
from PIL import Image
def locate(master, mark):
    M = np.array(Image.open(master).convert('RGB')).astype(np.float32)
    K = np.array(Image.open(mark).convert('RGBA')).astype(np.float32)
    mask = (K[..., 3] > 250).astype(np.float32)
    r = cv2.matchTemplate(M, K[..., :3].copy(), cv2.TM_SQDIFF, mask=np.dstack([mask] * 3))
    _, _, mn, _ = cv2.minMaxLoc(r)
    return mn
if __name__ == '__main__':
    print(locate(sys.argv[1], sys.argv[2]))
