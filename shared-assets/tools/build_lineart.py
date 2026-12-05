"""共通素材の絵（img/<id>.webp）から、ぬりえの線画（line/<id>.webp）を自動で作る。

使い方（ankardo のルートで）:
    illust-asset-forge/.venv/bin/python shared-assets/tools/build_lineart.py

作り方:
  1. 元の絵を白に重ねて、明るさ（輝度）を測る。透明な部分を「暗い」と数えない（数えると外側の輪郭が欠ける）
  2. 輝度 DARK 以下を線（黒）、LIGHT 以上を塗る面（白）にし、間は線形でつなぐ
  3. 幅 THICK_WIDTH より太い暗い面（牛の模様・足もとのしみなど）は、縁 RIM_WIDTH だけ残して中を白にする
  4. 元の絵のアルファ（透明な外側）は、そのまま引き継ぐ

対象は 18 種類。bread・strawberry・spaghetti は forge で生成した線画なので対象外（build_images.py --lines で line/ に書き出す）。
dragonfly は羽が透明で輝度では線が取れないため、外周（アルファの縁）を線にする。

line/ にある対象外のファイルは消さない。

絵が 1 つでも無い・大きさが違うときは、何も書かずに止まる。
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

SIZE = 512
QUALITY = 90

DARK = 45  # 輝度がこれ以下は黒
LIGHT = 80  # 輝度がこれ以上は白
# forge で生成した線画用。線が薄い灰色で、紙が輝度 220 台のため、しきい値が高い
GEN_DARK = 100
GEN_LIGHT = 190
THICK_WIDTH = 11  # これより太い暗い面（牛の模様・足もとのしみ）は、縁だけ残す
RIM_WIDTH = 5  # 太い面の縁として残す幅

AUTO_IDS = (
    "dog",
    "cat",
    "cow",
    "pig",
    "chicken",
    "elephant",
    "ladybug",
    "goldfish",
    "pufferfish",
    "dolphin",
    "tomato",
    "carrot",
    "eggplant",
    "corn",
    "apple",
    "banana",
    "butterfly",
    "dragonfly",
)
# 輝度では線が取れない（羽が透明で、白に重ねると消える）ので、外周を線にする絵
EDGE_IDS = ("dragonfly",)
EDGE_ALPHA = 8  # アルファがこれより大きい画素を「絵がある」とする
EDGE_WIDTH = 7  # 外周の線の太さ（MinFilter の大きさ。約 3px）

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_IN = ROOT / "shared-assets" / "chiiku" / "img"
DEFAULT_OUT = ROOT / "shared-assets" / "chiiku" / "line"


class BuildError(Exception):
    """線画を作れない入力（絵が無い・大きさが違う）。"""


def _tone_table(dark: int, light: int) -> list[int]:
    span = light - dark
    return [0 if v <= dark else 255 if v >= light else round((v - dark) * 255 / span) for v in range(256)]


def _odd(width: int) -> int:
    return width if width % 2 else width + 1


def make_lineart(
    im: Image.Image, outline_edge: bool = False, dark: int = DARK, light: int = LIGHT
) -> Image.Image:
    rgba = im.convert("RGBA")
    alpha = rgba.getchannel("A")
    white = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
    white.alpha_composite(rgba)
    tone = white.convert("L").point(_tone_table(dark, light))

    # 幅 THICK_WIDTH より太い暗い面を見つける（縮めてから広げ直す）
    dark = tone.point(lambda v: 255 if v < 128 else 0)
    size = _odd(THICK_WIDTH)
    thick = dark.filter(ImageFilter.MinFilter(size)).filter(ImageFilter.MaxFilter(size))
    # 縁 RIM_WIDTH を残し、その内側（中心部）を白にする
    inner = thick.filter(ImageFilter.MinFilter(_odd(RIM_WIDTH * 2)))
    tone = ImageChops.lighter(tone, inner)

    if outline_edge:
        # 絵のある範囲（アルファ）の外周を線にする
        shape = alpha.point(lambda v: 255 if v > EDGE_ALPHA else 0)
        edge = ImageChops.subtract(shape, shape.filter(ImageFilter.MinFilter(EDGE_WIDTH)))
        tone = ImageChops.darker(tone, ImageChops.invert(edge))
    out = Image.merge("RGBA", (tone, tone, tone, alpha))
    return out


def build(
    in_dir: Path,
    out_dir: Path,
    ids: list[str] | tuple[str, ...] = AUTO_IDS,
    edge_ids: tuple[str, ...] = EDGE_IDS,
) -> list[Path]:
    """in_dir/<id>.webp から out_dir/<id>.webp を作る。何も書く前に、全部の絵を検査する。"""
    in_dir, out_dir = Path(in_dir), Path(out_dir)
    sources: dict[str, Path] = {}
    missing = []
    for item_id in ids:
        src = in_dir / f"{item_id}.webp"
        if src.is_file():
            sources[item_id] = src
        else:
            missing.append(item_id)
    if missing:
        raise BuildError(f"元の絵が無い（{in_dir}/<id>.webp）: {', '.join(missing)}")
    for item_id, src in sources.items():
        with Image.open(src) as im:
            if im.size != (SIZE, SIZE):
                raise BuildError(f"{item_id}: {src}: {im.width}x{im.height}（{SIZE}x{SIZE} でない）")

    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for item_id, src in sources.items():
        dest = out_dir / f"{item_id}.webp"
        with Image.open(src) as im:
            make_lineart(im, outline_edge=item_id in edge_ids).save(dest, format="WEBP", quality=QUALITY)
        written.append(dest)
    return written


def cli(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="img/ の絵から、ぬりえの線画を作る")
    parser.add_argument("--in-dir", type=Path, default=DEFAULT_IN)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args(argv)
    try:
        written = build(args.in_dir, args.out)
    except BuildError as e:
        print(f"止まった: {e}")
        return 1
    for p in written:
        print(f"書き出した: {p}")
    return 0


if __name__ == "__main__":
    raise SystemExit(cli())
