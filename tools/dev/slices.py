"""Cut full-page captures from shoot.js into viewable pieces.
Usage: python3 tools/dev/slices.py <shots-dir> <page-name>
Writes d0.jpg, d1.jpg ... (desktop, 1440) and mobile-sheet.jpg (390, columns side by side)."""
import sys, os
from PIL import Image
d, name = sys.argv[1], sys.argv[2]
im = Image.open(os.path.join(d, f"{name}-1440-full.jpg")); W, H = im.size
n = 0
for y in range(0, H, 2100):
    im.crop((0, y, W, min(H, y + 2100))).save(os.path.join(d, f"{name}-d{n}.jpg"), quality=78); n += 1
print("desktop", im.size, n, "slices")
im = Image.open(os.path.join(d, f"{name}-390-full.jpg")); W, H = im.size
colh = 2300; cols = [im.crop((0, y, W, min(H, y + colh))) for y in range(0, H, colh)]
sheet = Image.new("RGB", (len(cols) * (W + 12) + 12, colh + 24), (90, 90, 90))
for i, c in enumerate(cols): sheet.paste(c, (12 + i * (W + 12), 12))
sheet.save(os.path.join(d, f"{name}-mobile.jpg"), quality=80); print("mobile", im.size, sheet.size)
