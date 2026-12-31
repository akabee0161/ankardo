import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as catalog from "./games";
import { getTopGames, TOP_GAME_SLUGS } from "./top-games";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("トップで流すゲーム", () => {
  it("決めた順番で返す", () => {
    expect(getTopGames().map((g) => g.slug)).toEqual([
      "chibi-dragon",
      "sea-defence",
      "big-fish-journey",
      "character-tactics",
    ]);
  });

  it("カタログに無い slug があれば、slug の名前を含むエラーになる", () => {
    vi.spyOn(catalog, "getAllGames").mockReturnValue([]);
    expect(() => getTopGames()).toThrow(TOP_GAME_SLUGS[0]);
  });

  it.each([...TOP_GAME_SLUGS])("%s の動画と静止画があり、動画は 600KB まで", (slug) => {
    const dir = path.join(process.cwd(), "public", "videos");
    expect(fs.existsSync(path.join(dir, `${slug}.jpg`))).toBe(true);
    expect(fs.statSync(path.join(dir, `${slug}.mp4`)).size).toBeLessThanOrEqual(600 * 1024);
  });
});
