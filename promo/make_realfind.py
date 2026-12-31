#!/usr/bin/env python3
"""Misprice Hunter real-find series builder. Usage: python3 make_realfind.py"""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

BG = "/home/hatch/workspace/misprice-hunter/promo/media-generation-misprice-hunter-promo-bg-0-025bb978-fbff-473c-87ca-1fbce0c00bd8.webp"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

W, H = 1080, 1350
GOLD = (232, 193, 90)
WHITE = (245, 245, 245)
DIM = (170, 170, 170)
FAINT = (130, 130, 130)

_bg = Image.open(BG).convert("RGB").resize((W, H), Image.LANCZOS)
_bg = ImageEnhance.Brightness(_bg).enhance(0.28)
_backdrop = Image.blend(Image.new("RGB", (W, H), (8, 8, 8)), _bg, 0.45)

def build(typo, card_line, price, meta, photo_path, out):
    canvas = _backdrop.copy()
    d = ImageDraw.Draw(canvas)

    def centered(y, text, font, fill):
        bb = d.textbbox((0, 0), text, font=font)
        tw = bb[2] - bb[0]
        d.text(((W - tw) / 2 - bb[0], y), text, font=font, fill=fill)

    def tracked(y, text, font, fill, track=8):
        widths = [d.textlength(c, font=font) for c in text]
        total = sum(widths) + track * (len(text) - 1)
        x = (W - total) / 2
        for c, cw in zip(text, widths):
            d.text((x, y), c, font=font, fill=fill)
            x += cw + track

    kicker = ImageFont.truetype(SANS_B, 28)
    h1 = ImageFont.truetype(SERIF_B, 60)
    h2 = ImageFont.truetype(SERIF_B, 96)
    sub = ImageFont.truetype(SANS, 32)
    price_f = ImageFont.truetype(SERIF_B, 80)
    meta_f = ImageFont.truetype(SANS_B, 28)
    line_f = ImageFont.truetype(SANS, 36)
    url_f = ImageFont.truetype(SANS_B, 40)
    cta_f = ImageFont.truetype(SANS_B, 32)

    y = 56
    tracked(y, "REAL FIND  \u2022  MISPRICE HUNTER", kicker, GOLD, track=6)
    y += 56
    centered(y, "THEY SPELLED IT", h1, WHITE)
    y += 76
    centered(y, "\u201c" + typo + "\u201d", h2, GOLD)
    y += 116
    centered(y, card_line, sub, DIM)
    y += 48

    photo = Image.open(photo_path).convert("RGB")
    ps = 540
    photo = photo.resize((ps, ps), Image.LANCZOS)
    px, py = (W - ps) // 2, y
    d.rectangle([(px - 8, py - 8), (px + ps + 8, py + ps + 8)], fill=GOLD)
    d.rectangle([(px - 3, py - 3), (px + ps + 3, py + ps + 3)], fill=(10, 10, 10))
    canvas.paste(photo, (px, py))

    y = py + ps + 36
    centered(y, price, price_f, GOLD)
    y += 96
    tracked(y, meta, meta_f, DIM, track=4)
    y += 52
    centered(y, "Misspelled titles get fewer eyes.", line_f, WHITE)
    y += 48
    centered(y, "Fewer eyes. Better deals.", line_f, WHITE)
    y += 66
    centered(y, "misprice-hunter.vercel.app", url_f, GOLD)
    y += 62
    tracked(y, "LINK IN BIO", cta_f, FAINT, track=8)

    canvas.save(out)
    print("saved", out)

P = "/home/hatch/workspace/misprice-hunter/promo/"

build("BLASTOIS",
      "Blastoise-Snorlax Holo 3-Card Set \u2014 S-Chinese",
      "$13.99", "AUCTION  \u2022  0 BIDS  \u2022  ENDS IN 2D 2H",
      P + "deal-photo-4.jpg", P + "misprice-hunter-realfind-blastois.png")

build("VENASAUR",
      "Venusaur Spirit Link 89/108 \u2014 XY Evolutions (PSA)",
      "$10.00", "AUCTION  \u2022  ENDS IN 18H 53M",
      P + "deal-photo-3.jpg", P + "misprice-hunter-realfind-venasaur.png")
