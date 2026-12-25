import { describe, expect, it } from "vitest";
import { hasPortraitImages } from "./devices";

const images = ["/screenshots/sample/01.png"];

describe("hasPortraitImages", () => {
  it("スマホの縦向きだけで遊ぶゲームは縦長", () => {
    expect(hasPortraitImages({ devices: ["pc", "mobile-portrait"], images })).toBe(true);
  });

  it("縦向きでも横向きでも遊べるゲームは横長のまま", () => {
    expect(
      hasPortraitImages({ devices: ["mobile-portrait", "mobile-landscape"], images })
    ).toBe(false);
  });

  it("横向き・PC だけのゲームは横長のまま", () => {
    expect(hasPortraitImages({ devices: ["pc", "mobile-landscape"], images })).toBe(false);
    expect(hasPortraitImages({ devices: ["pc"], images })).toBe(false);
  });

  it("画像が無ければ、縦向きのゲームでも横長の代わりの絵のまま", () => {
    expect(hasPortraitImages({ devices: ["mobile-portrait"] })).toBe(false);
    expect(hasPortraitImages({ devices: ["mobile-portrait"], images: [] })).toBe(false);
  });
});
