"""Hoja de contactos: python sheet.py carpeta salida.jpg [columnas]"""
import sys, pathlib
from PIL import Image, ImageDraw
d = pathlib.Path(sys.argv[1]); fs = sorted(d.glob('t_*.jpg')); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
ims = [Image.open(f) for f in fs]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + 30)), 'white'); dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 30); sheet.paste(im, (x, y + 30)); dr.text((x + 5, y + 5), f.stem[2:] + ' s', fill='black')
sheet.save(sys.argv[2], quality=85); print(sheet.size)
