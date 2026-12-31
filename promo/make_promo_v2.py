#!/usr/bin/env python3
"""Misprice Hunter promo v2 — minimal, premium. Text stays in clean dark zones."""
from PIL import Image, ImageDraw, ImageFont

BG = "/home/hatch/workspace/misprice-hunter/promo/media-generation-misprice-hunter-promo-bg-0-025bb978-fbff-473c-87ca-1fbce0c00bd8.webp"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

GOLD = (232, 193, 90)
WHITE = (245, 245, 245)
DIM = (210, 210, 210)

def cover_crop(img, w, h):
    sw, sh = img.size
    scale = max(w / sw, h / sh)
    img = img.resize((int(sw * scale), int(sh * scale)), Image.LANCZOS)
    x = (img.width - w) // 2
    y = (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))

def shade_top(img, strength=150, frac=0.34):
    w, h = img.size
    m = Image.new("L", (1, h), 0)
    px = m.load()
    for yy in range(h):
        t = yy / (h * frac)
        px[0, yy] = int(strength * max(0, 1 - t))
    m = m.resize((w, h))
    return Image.composite(Image.new("RGB", (w, h)), img, m)

def shade_bottom(img, strength=215, frac=0.30):
    w, h = img.size
    m = Image.new("L", (1, h), 0)
    px = m.load()
    for yy in range(h):
        t = (yy - h * (1 - frac)) / (h * frac)
        px[0, yy] = int(strength * max(0, min(1, t)))
    m = m.resize((w, h))
    return Image.composite(Image.new("RGB", (w, h)), img, m)

def centered(d, w, y, text, font, fill):
    bb = d.textbbox((0, 0), text, font=font)
    tw = bb[2] - bb[0]
    d.text(((w - tw) / 2 - bb[0], y), text, font=font, fill=fill)
    return bb[3] - bb[1]

def tracked(d, w, y, text, font, fill, track=8):
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x = (w - total) / 2
    for c, cw in zip(text, widths):
        d.text((x, y), c, font=font, fill=fill)
        x += cw + track

def gold_rule(d, w, y, width=120):
    d.rectangle([((w - width) / 2, y), ((w + width) / 2, y + 4)], fill=GOLD)

def build(size, out):
    w, h = size
    sc = w / 1080
    img = cover_crop(Image.open(BG).convert("RGB"), w, h)
    img = shade_top(img)
    img = shade_bottom(img)
    d = ImageDraw.Draw(img)

    kicker = ImageFont.truetype(SANS_B, int(32 * sc))
    head = ImageFont.truetype(SERIF_B, int(128 * sc))
    tag = ImageFont.truetype(SANS, int(44 * sc))
    urlf = ImageFont.truetype(SANS_B, int(48 * sc))
    ctaf = ImageFont.truetype(SANS_B, int(36 * sc))

    y = int(h * 0.070)
    tracked(d, w, y, "THE CARD DEAL SNIPER", kicker, GOLD, track=int(10 * sc))
    y += int(64 * sc)
    centered(d, w, y, "MISPRICE", head, WHITE)
    y += int(146 * sc)
    centered(d, w, y, "HUNTER", head, GOLD)

    # bottom block
    y = int(h * 0.755)
    gold_rule(d, w, y, width=int(120 * sc))
    y += int(36 * sc)
    centered(d, w, y, "Find the typo. Steal the deal.", tag, WHITE)
    y += int(76 * sc)
    centered(d, w, y, "misprice-hunter.vercel.app", urlf, GOLD)
    y += int(72 * sc)
    tracked(d, w, y, "LINK IN BIO", ctaf, DIM, track=int(8 * sc))

    img.save(out)
    print("saved", out, img.size)

build((1080, 1350), "/home/hatch/workspace/misprice-hunter/promo/misprice-hunter-promo-feed-v2.png")
build((1080, 1920), "/home/hatch/workspace/misprice-hunter/promo/misprice-hunter-promo-story-v2.png")
