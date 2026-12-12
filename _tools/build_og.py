"""Social share images (Open Graph, 1200x630): assets/og/og-en.jpg and og-nl.jpg.

Run from the site root:  python -I _tools/build_og.py
Uses the app screenshots from C:/meten_weten_bouw/screenshots/<lang>/03_quote.png
(made by scripts/screenshots.ps1 with the invented demo data).
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = "C:/meten_weten_bouw/screenshots"
ICON = "C:/meten_weten_bouw/assets/branding/app_icon_1024.png"
BOLD = "C:/Windows/Fonts/segoeuib.ttf"
SEMI = "C:/Windows/Fonts/seguisb.ttf"
REG = "C:/Windows/Fonts/segoeui.ttf"
W, H = 1200, 630
INK, BLUE = (15, 23, 42), (37, 99, 235)

TXT = {
    "en": ("From measurement", "to invoice.", "25 trade calculators · PDF quotes & invoices", "Free on Google Play"),
    "nl": ("Van meting", "tot factuur.", "25 vakcalculators · offertes & facturen als PDF", "Gratis op Google Play"),
}


def rounded(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), m)
    return out


def build(lang):
    img = Image.new("RGB", (W, H))
    top, bot = (239, 244, 255), (219, 231, 255)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    img = img.convert("RGBA")

    # phone with the quote screen, cut off at the bottom edge
    shot = Image.open(f"{SHOTS}/{lang}/03_quote.png").convert("RGB")
    pw = 330
    sh = shot.resize((pw, int(shot.height * pw / shot.width)), Image.LANCZOS)
    frame = Image.new("RGBA", (pw + 24, sh.height + 24), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), 46, fill=(255, 255, 255, 255),
                                            outline=(203, 213, 225, 255), width=2)
    frame.alpha_composite(rounded(sh.convert("RGBA"), 34), (12, 12))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px, py = 800, 32
    ImageDraw.Draw(shadow).rounded_rectangle((px + 10, py + 24, px + frame.width + 10, py + frame.height + 24), 46,
                                             fill=(37, 99, 235, 70))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(26)))
    img.alpha_composite(frame, (px, py))

    d = ImageDraw.Draw(img)
    icon = Image.open(ICON).convert("RGBA").resize((64, 64), Image.LANCZOS)
    img.alpha_composite(rounded(icon, 16), (60, 52))
    d.text((140, 62), "BuildExact", font=ImageFont.truetype(BOLD, 34), fill=INK)
    l1, l2, sub, btn = TXT[lang]
    f = ImageFont.truetype(BOLD, 68)
    d.text((58, 170), l1, font=f, fill=INK)
    d.text((58, 250), l2, font=f, fill=BLUE)
    d.text((62, 352), sub, font=ImageFont.truetype(REG, 27), fill=(51, 65, 85))
    fb = ImageFont.truetype(SEMI, 26)
    bw = int(fb.getlength(btn)) + 64
    d.rounded_rectangle((60, 420, 60 + bw, 482), 31, fill=BLUE)
    d.text((92, 434), btn, font=fb, fill=(255, 255, 255))
    out = os.path.join(ROOT, "assets", "og", f"og-{lang}.jpg")
    img.convert("RGB").save(out, quality=88, optimize=True, progressive=True)
    print(out)


if __name__ == "__main__":
    for lang in ("en", "nl"):
        build(lang)
