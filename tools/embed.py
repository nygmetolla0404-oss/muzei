#!/usr/bin/env python3
"""assets/img ішіндегі фотоларды js/photos.js файлына base64 түрінде ендіреді.
   Сонда index.html файлын тікелей (file://) ашқанда да 3D ішіндегі суреттер көрінеді.
   Жаңа фото қосқан соң: python3 tools/embed.py"""
import base64, io, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
out = {}
for f in sorted(os.listdir(IMG)):
    if not f.lower().endswith(".jpg"):
        continue
    im = Image.open(os.path.join(IMG, f)).convert("RGB")
    im.thumbnail((720, 720))          # 3D текстура үшін жеткілікті
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=80)
    out[f[:-4]] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
with open(os.path.join(ROOT, "js", "photos.js"), "w", encoding="utf-8") as fh:
    fh.write("window.PHOTOS = " + json.dumps(out) + ";\n")
print(len(out), "фото ендірілді")
