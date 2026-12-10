"""Gera o ícone e a splash do nix: estrela de quatro pontas luminosa sobre a noite.

Uso: python scripts/make-icons.py  (a partir da raiz do projeto)
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

BG_TOP = (20, 18, 56)
BG_BOTTOM = (7, 7, 15)
VIOLET = (155, 140, 255)
CYAN = (94, 231, 255)
OUT = "assets/images/"


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def background(size):
    im = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(im)
    for y in range(size):
        d.line([(0, y), (size, y)], fill=lerp(BG_TOP, BG_BOTTOM, y / size))
    rnd = random.Random(7)
    for _ in range(int(size / 9)):
        x, y = rnd.random() * size, rnd.random() * size
        r = rnd.random() * size / 700 + size / 1400
        a = int(90 + rnd.random() * 120)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(a, a, min(255, a + 30)))
    return im.convert("RGBA")


def star_points(cx, cy, outer, inner, n=4):
    pts = []
    for i in range(n * 2):
        ang = math.pi / n * i - math.pi / 2
        r = outer if i % 2 == 0 else inner
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    return pts


def star_layer(size, scale, color_mode="gradient"):
    """Estrela com brilho, em camada transparente."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cx = cy = size / 2
    outer, inner = size * 0.36 * scale, size * 0.075 * scale

    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).polygon(star_points(cx, cy, outer * 1.05, inner * 1.6), fill=VIOLET + (200,))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.05))
    layer.alpha_composite(glow)

    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).polygon(star_points(cx, cy, outer, inner), fill=255)
    if color_mode == "white":
        fill = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    else:
        fill = Image.new("RGBA", (size, size))
        fd = ImageDraw.Draw(fill)
        for y in range(size):
            fd.line([(0, y), (size, y)], fill=lerp(CYAN, VIOLET, y / size) + (255,))
        core = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        r = inner * 1.3
        ImageDraw.Draw(core).ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 230))
        fill.alpha_composite(core.filter(ImageFilter.GaussianBlur(size * 0.02)))
    layer.paste(fill, (0, 0), mask)
    return layer


def main():
    icon = background(1024)
    icon.alpha_composite(star_layer(1024, 1.0))
    icon.save(OUT + "icon.png")
    icon.resize((48, 48), Image.LANCZOS).save(OUT + "favicon.png")

    background(512).save(OUT + "android-icon-background.png")
    star_layer(512, 0.62).save(OUT + "android-icon-foreground.png")
    mono = star_layer(432, 0.62, "white")
    mono.save(OUT + "android-icon-monochrome.png")

    star_layer(400, 0.9).save(OUT + "splash-icon.png")
    print("ícones gerados em", OUT)


if __name__ == "__main__":
    main()
