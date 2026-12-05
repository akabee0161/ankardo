"""forge の書き出した絵（characters/<id>/object.png）を、共通素材の img/<id>.webp にする。

使い方（ankardo のルートで）:
    illust-asset-forge/.venv/bin/python shared-assets/tools/build_images.py

items.json にある ID の絵が 1 つでも無い・大きさが違うときは、何も書かずに止まる。
img/ は items.json の ID と同じ構成に置き換える（items.json から外れた ID の古い webp は消す）。

隠れる場所の絵（いないいないばあ）は --places で、characters/place-<id>/object.png から place/<id>.webp にする。
    illust-asset-forge/.venv/bin/python shared-assets/tools/build_images.py --places

ぬりえの線画のうち、forge で生成した 3 種類（bread・strawberry・spaghetti）は --lines で、
characters/line-<id>/object.png の紙色を白にして line/<id>.webp にする（line/ のほかの絵は消さない）。
    illust-asset-forge/.venv/bin/python shared-assets/tools/build_images.py --lines
"""

from __future__ import annotations

import argparse
import json
from collections.abc import Callable
from pathlib import Path

from PIL import Image

import build_lineart

SIZE = 512
QUALITY = 90

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_FORGE = ROOT / "illust-asset-forge"
DEFAULT_OUT = ROOT / "shared-assets" / "chiiku" / "img"
DEFAULT_ITEMS = ROOT / "shared-assets" / "chiiku" / "items.json"
DEFAULT_PLACE_OUT = ROOT / "shared-assets" / "chiiku" / "place"
DEFAULT_LINE_OUT = ROOT / "shared-assets" / "chiiku" / "line"
PLACES = ("grass", "box", "leaf")  # 隠れる場所。forge の characters/place-<id>/
LINES = ("bread", "strawberry", "spaghetti")  # forge で生成した線画。characters/line-<id>/（ほかの 18 種類は build_lineart.py）


class BuildError(Exception):
    """絵を書き出せない入力（絵が無い・大きさが違う・items.json が読めない）。"""


def _item_ids(items_path: Path) -> list[str]:
    try:
        data = json.loads(Path(items_path).read_text(encoding="utf-8"))
        return [item["id"] for item in data["items"]]
    except (OSError, json.JSONDecodeError, KeyError, TypeError) as e:
        raise BuildError(f"{items_path}: items.json として読めない: {e}") from e


def _build(
    forge_root: Path,
    out_dir: Path,
    ids: list[str],
    prefix: str,
    convert: Callable[[Image.Image], Image.Image] | None = None,
    prune: bool = True,
) -> list[Path]:
    """characters/<prefix><id>/object.png を out_dir/<id>.webp にする。何も書く前に、全部の絵を検査する。

    convert があれば、書く前に絵に掛ける。prune が True のときは、ids に無い古い webp を out_dir から消す。"""
    forge_root, out_dir = Path(forge_root), Path(out_dir)
    sources: dict[str, Path] = {}
    missing = []
    for item_id in ids:
        src = forge_root / "characters" / f"{prefix}{item_id}" / "object.png"
        if not src.is_file():
            missing.append(item_id)
        else:
            sources[item_id] = src
    if missing:
        raise BuildError(f"絵が無い（characters/{prefix}<id>/object.png）: {', '.join(missing)}")
    for item_id, src in sources.items():
        with Image.open(src) as im:
            if im.size != (SIZE, SIZE):
                raise BuildError(f"{item_id}: {src}: {im.width}x{im.height}（{SIZE}x{SIZE} でない）")

    out_dir.mkdir(parents=True, exist_ok=True)
    if prune:
        for old in out_dir.glob("*.webp"):
            if old.stem not in sources:
                old.unlink()
    written = []
    for item_id, src in sources.items():
        dest = out_dir / f"{item_id}.webp"
        with Image.open(src) as im:
            rgba = im.convert("RGBA")
            (convert(rgba) if convert else rgba).save(dest, format="WEBP", quality=QUALITY)
        written.append(dest)
    return written


def main(forge_root: Path, out_dir: Path, items_path: Path) -> list[Path]:
    return _build(forge_root, out_dir, _item_ids(items_path), "")


def build_places(forge_root: Path, out_dir: Path) -> list[Path]:
    return _build(forge_root, out_dir, list(PLACES), "place-")


def build_lines(forge_root: Path, out_dir: Path) -> list[Path]:
    """forge で生成した線画（characters/line-<id>/object.png）の紙色を白にして、line/<id>.webp にする。

    line/ にある、既存の絵から作った線画（build_lineart.py）は消さない。"""
    def convert(im: Image.Image) -> Image.Image:
        return build_lineart.make_lineart(im, dark=build_lineart.GEN_DARK, light=build_lineart.GEN_LIGHT)

    return _build(forge_root, out_dir, list(LINES), "line-", convert=convert, prune=False)


def cli(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="forge の絵を共通素材の webp にする")
    parser.add_argument("--forge", type=Path, default=DEFAULT_FORGE)
    parser.add_argument("--out", type=Path, default=None, help="書き出し先（既定は img/、--places なら place/）")
    parser.add_argument("--items", type=Path, default=DEFAULT_ITEMS)
    parser.add_argument("--places", action="store_true", help="隠れる場所の絵（place-<id>）を place/ に書き出す")
    parser.add_argument("--lines", action="store_true", help="生成した線画（line-<id>）を line/ に書き出す")
    args = parser.parse_args(argv)
    try:
        if args.places:
            written = build_places(args.forge, args.out or DEFAULT_PLACE_OUT)
        elif args.lines:
            written = build_lines(args.forge, args.out or DEFAULT_LINE_OUT)
        else:
            written = main(args.forge, args.out or DEFAULT_OUT, args.items)
    except BuildError as e:
        print(f"止まった: {e}")
        return 1
    for p in written:
        print(f"書き出した: {p}")
    return 0


if __name__ == "__main__":
    raise SystemExit(cli())
