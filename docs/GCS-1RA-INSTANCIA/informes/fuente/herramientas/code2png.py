"""Render a real line range of a source file to PNG (pygments). Usage: code2png.py file start end out.png "title" lexer"""
import sys
from pygments import highlight
from pygments.lexers import get_lexer_by_name
from pygments.formatters import ImageFormatter
from PIL import Image, ImageDraw, ImageFont
path, a, b, out, title, lex = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6]
lines = open(path, encoding='utf-8-sig').read().split('\n')[a-1:b]
code = '\n'.join(lines)
fmt = ImageFormatter(font_name='DejaVu Sans Mono', font_size=22, line_numbers=True, line_number_start=a,
                     style='default', line_number_bg='#f3f4f6', line_number_fg='#6b7280', image_pad=14, line_number_chars=4, line_number_pad=10)
tmp = out + '.tmp.png'
open(tmp, 'wb').write(highlight(code, get_lexer_by_name(lex), fmt))
body = Image.open(tmp).convert('RGB')
bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 22)
hh = 46
w = max(body.width, int(bold.getlength(title)) + 40)
img = Image.new('RGB', (w, body.height + hh), '#ffffff')
d = ImageDraw.Draw(img); d.rectangle([0, 0, w, hh], fill='#1f2937'); d.text((16, 11), title, font=bold, fill='#f9fafb')
img.paste(body, (0, hh)); img.save(out)
import os; os.remove(tmp); print(out, img.size)
