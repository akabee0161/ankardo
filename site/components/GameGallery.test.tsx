/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GameGallery } from "./GameGallery";

afterEach(() => {
  cleanup();
});

const IMAGES = ["/screenshots/sample/01.png", "/screenshots/sample/02.png"];

describe("GameGallery", () => {
  it("portrait のとき、大きい画像も小さい画像も縦長の枠に入れる", () => {
    render(<GameGallery genre="action" images={IMAGES} title="サンプル" portrait />);
    expect(screen.getByAltText("サンプル").parentElement?.className).toContain("aspect-[9/16]");
    for (const button of screen.getAllByRole("button")) {
      expect(button.className).toContain("aspect-[9/16]");
    }
  });

  it("portrait でなければ、16:9 の枠に入れる", () => {
    render(<GameGallery genre="action" images={IMAGES} title="サンプル" />);
    expect(screen.getByAltText("サンプル").parentElement?.className).toContain("aspect-video");
  });

  it("小さい画像を押すと、大きい画像が切り替わる", () => {
    render(<GameGallery genre="action" images={IMAGES} title="サンプル" portrait />);
    fireEvent.click(screen.getByRole("button", { name: "サンプル スクリーンショット 2" }));
    expect(screen.getByAltText("サンプル").getAttribute("src")).toBe(IMAGES[1]);
  });

  it("画像が 1 枚なら、小さい画像を出さない", () => {
    render(<GameGallery genre="action" images={[IMAGES[0]]} title="サンプル" portrait />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
