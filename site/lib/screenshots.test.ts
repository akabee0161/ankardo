import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hasPortraitImages } from "./devices";
import { getAllGames } from "./games";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const MAX_BYTES = 300 * 1024;

/** PNG の先頭にある IHDR から幅と高さを読む */
function pngSize(file: Buffer): { width: number; height: number } {
  expect(file.toString("latin1", 1, 4)).toBe("PNG");
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

describe("スクリーンショット", () => {
  const cases = getAllGames().flatMap((game) =>
    (game.images ?? []).map((image) => ({ image, portrait: hasPortraitImages(game) }))
  );

  it.each(cases)("$image の比率が、ゲームの向きに合う", ({ image, portrait }) => {
    const file = fs.readFileSync(path.join(PUBLIC_DIR, image));
    const { width, height } = pngSize(file);
    expect(width / height).toBeCloseTo(portrait ? 9 / 16 : 16 / 9, 2);
    expect(file.length).toBeLessThanOrEqual(MAX_BYTES);
  });
});
