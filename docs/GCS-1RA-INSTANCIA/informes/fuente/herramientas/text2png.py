"""Render plain text (real command output) into a PNG. Usage: text2png.py in.txt out.png "title"."""
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(src, encoding='utf-8').read().rstrip('\n').split('\n')
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 26)
bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 26)
lh, pad = 34, 30
w = max(font.getlength(l) for l in lines + [title]) + 2 * pad
h = lh * (len(lines) + 2) + 2 * pad
img = Image.new('RGB', (int(w), int(h)), '#ffffff')
d = ImageDraw.Draw(img)
d.rectangle([0, 0, w, pad + lh + 6], fill='#1f2937')
d.text((pad, pad // 2 + 4), title, font=bold, fill='#f9fafb')
y = pad + lh * 2
for l in lines:
    d.text((pad, y), l, font=font, fill='#111827')
    y += lh
img.save(out)
print(out, img.size)
