"""Makes a small WebP preview of each print file and palettises the flat-colour ones."""
import glob, os, sys
from PIL import Image

GRADIENTS = ("hum-", "side-return-")  # keep these in full colour, or they band
for f in glob.glob(os.path.join(sys.argv[1], "*.png")):
    im = Image.open(f).convert("RGBA")
    small = im.copy()
    small.thumbnail((720, 900), Image.LANCZOS)
    small.save(f[:-4] + ".webp", quality=86, method=6)
    if not os.path.basename(f).startswith(GRADIENTS):
        im = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(f, optimize=True)
