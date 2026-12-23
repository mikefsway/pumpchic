"""Makes a small WebP preview of each print file, and palettises the print files."""
import glob, os, sys
from PIL import Image

for f in glob.glob(os.path.join(sys.argv[1], "*.png")):
    im = Image.open(f).convert("RGBA")
    small = im.copy()
    small.thumbnail((480, 660), Image.LANCZOS)
    small.save(f[:-4] + ".webp", quality=88, alpha_quality=70, method=4)
    im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f, optimize=True)
