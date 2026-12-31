#!/usr/bin/env python3
"""Real-find series v2 — Vault-cohesive with flair: big photo, stamp, pills, glow."""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

BG = "/home/hatch/workspace/misprice-hunter/promo/media-generation-misprice-hunter-promo-bg-0-025bb978-fbff-473c-87ca-1fbce0c00bd8.webp"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

W, H = 1080, 1350
GOLD = (232, 193, 90)
GOLD_DIM = (160, 125, 55)
WHITE = (245, 245, 245)
DIM = (175, 175, 175)
FAINT = (120, 120, 120)

_bg = Image.open(BG).convert("RGB").resize((W, H), Image.LANCZOS)
_bg = ImageEnhance.Brightness(_bg).enhance(0.22)
_backdrop = Image.blend(Image.new("RGB", (W, H), (6, 6, 6)), _bg, 0.4)

def make_stamp(text):
    f = ImageFont.truetype(SANS_B, 44)
    pad_x, pad_y = 34, 16
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bb = tmp.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    sw, sh = tw + pad_x * 2, th + pad_y * 2
    layer = Image.new("RGBA", (sw + 60, sh + 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0 = 30, 30
    d.rounded_rectangle([(x0, y0), (x0 + sw, y0 + sh)], radius=14,
                        fill=(120, 20, 20, 235), outline=(232, 193, 90, 255), width=4)
    d.text((x0 + pad_x - bb[0], y0 + pad_y - bb[1]), text, font=f, fill=(255, 240, 210, 255))
    return layer.rotate(-12, expand=True, resample=Image.BICUBIC)

def build(typo, card_name, price, stamp_text, pills, photo_path, out):
    canvas = _backdrop.copy()
    d = ImageDraw.Draw(canvas)

    def centered(y, text, font, fill):
        bb = d.textbbox((0, 0), text, font=font)
        d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y), text, font=font, fill=fill)
        return bb[3] - bb[1]

    def tracked(y, text, font, fill, track=8):
        widths = [d.textlength(c, font=font) for c in text]
        total = sum(widths) + track * (len(text) - 1)
        x = (W - total) / 2
        for c, cw in zip(text, widths):
            d.text((x, y), c, font=font, fill=fill)
            x += cw + track
        bb = d.textbbox((0, 0), text, font=font)
        return bb[3] - bb[1]

    kicker = ImageFont.truetype(SANS_B, 27)
    h1 = ImageFont.truetype(SERIF_B, 52)
    h2 = ImageFont.truetype(SERIF_B, 92)
    name_f = ImageFont.truetype(SANS, 30)
    price_f = ImageFont.truetype(SERIF_B, 96)
    pill_f = ImageFont.truetype(SANS_B, 27)
    line_f = ImageFont.truetype(SANS, 35)
    foot_f = ImageFont.truetype(SANS_B, 36)
    foot2_f = ImageFont.truetype(SANS, 28)

    y = 52
    y += tracked(y, "REAL FIND  \u2022  MISPRICE HUNTER", kicker, GOLD, track=6) + 26
    y += centered(y, "THEY SPELLED IT", h1, WHITE) + 10
    y += centered(y, "\u201c" + typo + "\u201d", h2, GOLD) + 14
    y += centered(y, card_name, name_f, DIM) + 26

    # photo with glow + double gold frame
    ps = 640
    photo = Image.open(photo_path).convert("RGB").resize((ps, ps), Image.LANCZOS)
    px, py = (W - ps) // 2, y
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.rectangle([(px - 26, py - 26), (px + ps + 26, py + ps + 26)], fill=(232, 193, 90, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(30))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), glow).convert("RGB")
    d = ImageDraw.Draw(canvas)
    d.rectangle([(px - 10, py - 10), (px + ps + 10, py + ps + 10)], outline=GOLD, width=3)
    d.rectangle([(px - 4, py - 4), (px + ps + 4, py + ps + 4)], outline=GOLD_DIM, width=1)
    canvas.paste(photo, (px, py))

    # stamp overlapping photo's top-right
    stamp = make_stamp(stamp_text)
    canvas.paste(stamp, (px + ps - stamp.width + 30, py - 40), stamp)
    d = ImageDraw.Draw(canvas)

    y = py + ps + 30
    y += centered(y, price, price_f, GOLD) + 18

    # pills row
    pill_widths = []
    for p in pills:
        bb = d.textbbox((0, 0), p, font=pill_f)
        pill_widths.append(bb[2] - bb[0] + 56)
    gap = 18
    total_w = sum(pill_widths) + gap * (len(pills) - 1)
    x = (W - total_w) / 2
    ph = 52
    for p, pw in zip(pills, pill_widths):
        d.rounded_rectangle([(x, y), (x + pw, y + ph)], radius=26, outline=GOLD, width=2)
        bb = d.textbbox((0, 0), p, font=pill_f)
        d.text((x + (pw - (bb[2] - bb[0])) / 2 - bb[0], y + (ph - (bb[3] - bb[1])) / 2 - bb[1]),
               p, font=pill_f, fill=DIM)
        x += pw + gap
    y += ph + 26

    y += centered(y, "Fewer eyes. Better deals.", line_f, WHITE) + 40
    y += centered(y, "@thebasemintvault", foot_f, GOLD) + 10
    centered(y, "misprice-hunter.vercel.app", foot2_f, FAINT)

    canvas.save(out)
    print("saved", out)

P = "/home/hatch/workspace/misprice-hunter/promo/"

build("CHARZARD", "Charizard ex 199/165 SIR \u2014 Pok\u00e9mon 151",
      "$380.00", "0 BIDS", ["AUCTION", "ENDS IN 3D 20H"],
      P + "deal-photo.jpg", P + "rf2-charzard.png")

build("BLASTOIS", "Blastoise-Snorlax Holo 3-Card Set \u2014 S-Chinese",
      "$13.99", "0 BIDS", ["AUCTION", "ENDS IN 2D 2H"],
      P + "deal-photo-4.jpg", P + "rf2-blastois.png")

build("VENASAUR", "Venusaur Spirit Link 89/108 \u2014 XY Evolutions (PSA)",
      "$10.00", "ENDING SOON", ["AUCTION", "ENDS IN 18H 53M"],
      P + "deal-photo-3.jpg", P + "rf2-venasaur.png")
