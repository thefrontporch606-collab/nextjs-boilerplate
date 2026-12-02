#!/usr/bin/env python3
"""Generate The Front Porch favicon, browser icons, and app icons.

Sources
  brand/porch-emblem.png
      Transparent porch emblem. Drives favicon.ico, icon.png, and icon-192.png.
  brand/app-icon.png
      Square app-icon master. Drives the Apple touch icon and the manifest
      icons (192 and 512, purpose any). This file is created once from the
      emblem on a solid white square. Replace this one file with the
      rounded-square app icon, then rerun this script. Do not edit the
      generated PNGs by hand.
  The maskable 512 icon is always rebuilt from the emblem with 20% padding
  on white, so Android can crop it without cutting off the porch.

Requires Pillow (pip install pillow). Not part of the Cloudflare build;
the generated files in public/ are what get deployed.

  python3 scripts/generate-icons.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EMBLEM_PATH = ROOT / "brand" / "porch-emblem.png"
APP_ICON_PATH = ROOT / "brand" / "app-icon.png"
PUBLIC = ROOT / "public"

WHITE = (255, 255, 255, 255)
# Small padding so the mark is not flush with the canvas, while 16/32 stay large
# enough to read. 6.25% is 1px at 16 and 2px at 32.
FAVICON_PADDING = 0.0625
LARGE_PADDING = 0.08
# Maskable icons are cropped to a circle or squircle. Keep the emblem inside
# the center 60% so the outer 20% on each side can be masked away.
MASKABLE_PADDING = 0.2


def trim(image: Image.Image, threshold: int = 8) -> Image.Image:
    image = image.convert("RGBA")
    mask = image.getchannel("A").point(lambda alpha: 255 if alpha > threshold else 0)
    bbox = mask.getbbox()
    if bbox is None:
        raise SystemExit(f"{EMBLEM_PATH} has no opaque pixels")
    return image.crop(bbox)


def fit_square(
    source: Image.Image,
    size: int,
    padding_ratio: float,
    background: tuple[int, int, int, int] | None,
) -> Image.Image:
    """Center `source` on a square. Supersample anything under 256px."""
    factor = 1
    while size * factor < 256:
        factor *= 2
    canvas_size = size * factor
    pad = max(0, round(canvas_size * padding_ratio))
    inner = max(1, canvas_size - 2 * pad)
    scale = min(inner / source.width, inner / source.height)
    resized = source.resize(
        (max(1, round(source.width * scale)), max(1, round(source.height * scale))),
        Image.Resampling.LANCZOS,
    )
    fill = (0, 0, 0, 0) if background is None else background
    canvas = Image.new("RGBA", (canvas_size, canvas_size), fill)
    canvas.alpha_composite(
        resized,
        ((canvas_size - resized.width) // 2, (canvas_size - resized.height) // 2),
    )
    if factor > 1:
        canvas = canvas.resize((size, size), Image.Resampling.LANCZOS)
    return canvas


def square_from_master(master: Image.Image, size: int) -> Image.Image:
    """Resize an existing square app icon. Letterbox non-square art on white."""
    image = master.convert("RGBA")
    scale = min(size / image.width, size / image.height)
    resized = image.resize(
        (max(1, round(image.width * scale)), max(1, round(image.height * scale))),
        Image.Resampling.LANCZOS,
    )
    canvas = Image.new("RGBA", (size, size), WHITE)
    canvas.alpha_composite(
        resized,
        ((size - resized.width) // 2, (size - resized.height) // 2),
    )
    return canvas.convert("RGB")


def save_png(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)


def save_favicon(images: dict[int, Image.Image], path: Path) -> None:
    ordered = [images[48], images[32], images[16]]
    ordered[0].save(
        path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
        append_images=ordered[1:],
    )


def ensure_app_icon(emblem: Image.Image) -> Image.Image:
    if APP_ICON_PATH.exists():
        return Image.open(APP_ICON_PATH)
    APP_ICON_PATH.parent.mkdir(parents=True, exist_ok=True)
    created = fit_square(emblem, 1024, LARGE_PADDING, WHITE).convert("RGB")
    save_png(created, APP_ICON_PATH)
    print(f"created {APP_ICON_PATH.relative_to(ROOT)}")
    return created


def main() -> None:
    if not EMBLEM_PATH.exists():
        raise SystemExit(f"Missing {EMBLEM_PATH}")

    emblem = trim(Image.open(EMBLEM_PATH))
    transparent = {
        size: fit_square(
            emblem,
            size,
            FAVICON_PADDING if size <= 32 else LARGE_PADDING,
            None,
        )
        for size in (16, 32, 48, 192, 512)
    }
    save_favicon(
        {size: transparent[size] for size in (16, 32, 48)},
        PUBLIC / "favicon.ico",
    )
    save_png(transparent[512], PUBLIC / "icon.png")
    save_png(transparent[192], PUBLIC / "icon-192.png")

    app_icon = ensure_app_icon(emblem)
    save_png(square_from_master(app_icon, 180), PUBLIC / "apple-touch-icon.png")
    save_png(square_from_master(app_icon, 192), PUBLIC / "app-icon-192.png")
    save_png(square_from_master(app_icon, 512), PUBLIC / "app-icon-512.png")
    save_png(
        fit_square(emblem, 512, MASKABLE_PADDING, WHITE).convert("RGB"),
        PUBLIC / "app-icon-maskable-512.png",
    )

    with Image.open(PUBLIC / "favicon.ico") as favicon:
        print("favicon.ico sizes:", sorted(favicon.info.get("sizes", [])))
    for name in (
        "icon.png",
        "icon-192.png",
        "apple-touch-icon.png",
        "app-icon-192.png",
        "app-icon-512.png",
        "app-icon-maskable-512.png",
    ):
        with Image.open(PUBLIC / name) as image:
            print(f"{name}: {image.size} {image.mode}")


if __name__ == "__main__":
    main()
