from pathlib import Path

import pytest
from PIL import Image, ImageDraw

import build_lineart

SIZE = 512


def blank() -> Image.Image:
    return Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))


def gray(im: Image.Image, xy: tuple[int, int]) -> int:
    r, g, b, _ = im.getpixel(xy)
    assert r == g == b  # 線画は白黒
    return r


def test_transparent_outside_stays_transparent():
    im = blank()
    ImageDraw.Draw(im).rectangle((100, 100, 300, 300), fill=(255, 255, 255, 255))
    out = build_lineart.make_lineart(im)
    assert out.size == (SIZE, SIZE) and out.mode == "RGBA"
    assert out.getpixel((10, 10))[3] == 0
    assert out.getpixel((200, 200))[3] == 255


def test_thin_black_line_stays_black():
    im = blank()
    d = ImageDraw.Draw(im)
    d.rectangle((100, 100, 300, 300), fill=(255, 255, 255, 255))
    d.rectangle((100, 200, 300, 202), fill=(0, 0, 0, 255))  # 3px の線
    out = build_lineart.make_lineart(im)
    assert gray(out, (200, 201)) < 40


def test_thick_black_area_keeps_only_its_rim():
    im = blank()
    d = ImageDraw.Draw(im)
    d.rectangle((50, 50, 450, 450), fill=(255, 255, 255, 255))
    d.rectangle((100, 100, 200, 200), fill=(0, 0, 0, 255))  # 101px の太い黒い面（牛の模様）
    out = build_lineart.make_lineart(im)
    assert gray(out, (102, 150)) < 40  # 縁（2px 内側）は黒
    assert gray(out, (103, 150)) < 40  # 縁（3px 内側）も黒
    assert gray(out, (150, 150)) > 240  # 中心は白


def test_light_colour_becomes_white():
    im = blank()
    d = ImageDraw.Draw(im)
    d.rectangle((100, 100, 300, 300), fill=(250, 50, 50, 255))  # 輝度 約 108
    out = build_lineart.make_lineart(im)
    assert gray(out, (200, 200)) > 240


def test_outline_next_to_transparent_is_not_lost():
    # 透明な部分を「暗い」と数えると、輪郭の外側が太い黒い面と見なされて縁が欠ける。白に重ねて測るので、輪郭は残る
    im = blank()
    d = ImageDraw.Draw(im)
    d.rectangle((100, 100, 300, 300), fill=(0, 0, 0, 255))
    d.rectangle((104, 104, 296, 296), fill=(255, 255, 255, 255))  # 4px の黒い輪郭と白い内側
    out = build_lineart.make_lineart(im)
    assert gray(out, (101, 200)) < 40
    assert gray(out, (200, 101)) < 40
    assert out.getpixel((101, 200))[3] == 255
    assert gray(out, (200, 200)) > 240


def make_img_dir(root: Path, ids: list[str], size: int = SIZE) -> Path:
    d = root / "img"
    d.mkdir(parents=True)
    for i in ids:
        im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        ImageDraw.Draw(im).rectangle((100, 100, 300, 300), fill=(255, 255, 255, 255))
        im.save(d / f"{i}.webp", format="WEBP", lossless=True)
    return d


def test_build_writes_webp_for_each_id(tmp_path):
    img = make_img_dir(tmp_path, ["a", "b"])
    out = tmp_path / "line"
    written = build_lineart.build(img, out, ["a", "b"])
    assert sorted(p.name for p in written) == ["a.webp", "b.webp"]
    for p in written:
        im = Image.open(p)
        assert im.format == "WEBP" and im.size == (SIZE, SIZE)
        assert im.convert("RGBA").getpixel((0, 0))[3] == 0


def test_build_does_not_touch_other_files_in_out(tmp_path):
    img = make_img_dir(tmp_path, ["a"])
    out = tmp_path / "line"
    out.mkdir()
    (out / "z.webp").write_bytes(b"keep")
    build_lineart.build(img, out, ["a"])
    assert (out / "z.webp").read_bytes() == b"keep"  # 生成した線画（Task 4）を消さない


def test_build_stops_without_writing_when_an_image_is_missing(tmp_path):
    img = make_img_dir(tmp_path, ["a"])
    out = tmp_path / "line"
    with pytest.raises(build_lineart.BuildError, match="b"):
        build_lineart.build(img, out, ["a", "b"])
    assert not out.exists()


def test_build_stops_without_writing_when_size_differs(tmp_path):
    img = make_img_dir(tmp_path, ["a"], size=256)
    out = tmp_path / "line"
    with pytest.raises(build_lineart.BuildError, match="256x256"):
        build_lineart.build(img, out, ["a"])
    assert not out.exists()


def test_default_ids_are_the_sixteen_items_that_can_be_made_automatically():
    assert len(build_lineart.AUTO_IDS) == 16
    assert not {"dragonfly", "bread", "strawberry", "butterfly", "spaghetti"} & set(build_lineart.AUTO_IDS)
