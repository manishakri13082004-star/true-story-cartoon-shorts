import sys, glob, os
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(os.path.join(src, '*.jpg'))); tw, th = 240, 427
rows = (len(fs) + cols - 1) // cols; im = Image.new('RGB', (cols * tw, rows * th), 'black'); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    t = Image.open(f).resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * th; im.paste(t, (x, y))
    d.rectangle([x, y, x + 52, y + 16], fill='black'); d.text((x + 3, y + 2), os.path.basename(f)[1:5], fill='white')
im.save(out, quality=88)
