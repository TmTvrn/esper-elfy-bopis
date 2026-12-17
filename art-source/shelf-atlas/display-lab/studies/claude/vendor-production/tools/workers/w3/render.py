import sys, cairosvg
from PIL import Image
import io
png = cairosvg.svg2png(url=sys.argv[1], output_width=int(sys.argv[3]) if len(sys.argv)>3 else None)
Image.open(io.BytesIO(png)).save(sys.argv[2])
