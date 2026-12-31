#!/usr/bin/env python3
"""Build Misprice Hunter promo graphics (feed 1080x1350 + story 1080x1920)."""
from PIL import Image, ImageDraw, ImageFont

BG = "/home/hatch/workspace/misprice-hunter/promo/media-generation-misprice-hunter-promo-bg-0-025bb978-fbff-473c-87ca-1fbce0c00bd8.webp"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

GOLD = (232, 193, 90)
WHITE = (245, 245, 245)
DIM = (200, 200, 200)

def cover_crop(img, w, h):
    sw, sh = img.size
    scale = max(w / sw, h / sh)
    img = img.resize((int(sw * scale), int(sh * scale)), Image.LANCZOS)
    x = (img.width - w) // 2
    y = (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))

def top_shade(img, strength=170, frac=0.62):
    w, h = img.size
    shade = Image.new("L", (1, h), 0)
    px = shade.load()
    for yy in range(h):
        t = yy / (h * frac)
        px[0, yy] = int(strength * max(0, 1 - t))
    shade = shade.resize((w, h))
    black = Image.new("RGB", (w, h), (0, 0, 0))
    return Image.composite(black, img, shade)

def bottom_shade(img, strength=150, frac=0.30):
    w, h = img.size
    shade = Image.new("L", (1, h), 0)
    px = shade.load()
    for yy in range(h):
        t = (yy - h * (1 - frac)) / (h * frac)
        px[0, yy] = int(strength * max(0, min(1, t)))
    shade = shade.resize((w, h))
    black = Image.new("RGB", (w, h), (0, 0, 0))
    return Image.composite(black, img, shade)

def centered(d, w, y, text, font, fill):
    bb = d.textbbox((0, 0), text, font=font)
    tw = bb[2] - bb[0]
    d.text(((w - tw) / 2 - bb[0], y), text, font=font, fill=fill)

def tracked(d, w, y, text, font, fill, track=8):
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x = (w - total) / 2
    for c, cw in zip(text, widths):
        d.text((x, y), c, font=font, fill=fill)
        x += cw + track

def bullet_list(d, w, y0, items, font, marker_fill, text_fill, gap=64):
    y = y0
    marker = ImageFont.truetype(SANS_B, font.size)
    for item in items:
        mb = d.textbbox((0, 0), "\u25b8 ", font=marker)
        tb = d.textbbox((0, 0), item, font=font)
        total = (mb[2] - mb[0]) + (tb[2] - tb[0])
        x = (w - total) / 2
        d.text((x, y), "\u25b8 ", font=marker, fill=marker_fill)
        d.text((x + (mb[2] - mb[0]), y), item, font=font, fill=text_fill)
        y += gap
    return y

def build(size, out, compact=False):
    w, h = size
    img = cover_crop(Image.open(BG).convert("RGB"), w, h)
    img = top_shade(img)
    img = bottom_shade(img)
    d = ImageDraw.Draw(img)

    kicker = ImageFont.truetype(SANS_B, 34 if not compact else 30)
    head = ImageFont.truetype(SERIF_B, 132 if not compact else 118)
    tag = ImageFont.truetype(SANS, 40 if not compact else 36)
    feat = ImageFont.truetype(SANS_B, 44 if not compact else 40)
    urlf = ImageFont.truetype(SANS_B, 46 if not compact else 42)
    ctaf = ImageFont.truetype(SANS_B, 40 if not compact else 36)

    y = int(h * 0.075)
    tracked(d, w, y, "THE CARD DEAL SNIPER", kicker, GOLD, track=10)
    y += 70
    centered(d, w, y, "MISPRICE", head, WHITE)
    y += 150 if not compact else 134
    centered(d, w, y, "HUNTER", head, GOLD)
    y += 165 if not compact else 148
    centered(d, w, y, "Misspelled titles. Miscategorized", tag, DIM)
    y += 56 if not compact else 50
    centered(d, w, y, "gems. Live eBay steals, found for you.", tag, DIM)

    y += 110 if not compact else 96
    y = bullet_list(d, w, y, [
        "Live eBay search built in",
        "Typo finds refreshed every 8 hours",
        "Flip calculator on every card",
        "100% free \u2014 no account needed",
    ], feat, GOLD, WHITE, gap=72 if not compact else 64)

    y += 60
    centered(d, w, y, "misprice-hunter.vercel.app", urlf, GOLD)
    y += 78 if not compact else 70
    tracked(d, w, y, "LINK IN BIO TO START HUNTING", ctaf, WHITE, track=6)

    img.save(out)
    print("saved", out, img.size)

build((1080, 1350), "/home/hatch/workspace/misprice-hunter/promo/misprice-hunter-promo-feed.png")
build((1080, 1920), "/home/hatch/workspace/misprice-hunter/promo/misprice-hunter-promo-story.png", compact=True)
