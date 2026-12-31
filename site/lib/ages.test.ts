import { describe, expect, it } from "vitest";
import { AGES, isForAge, parseAgeRange } from "./ages";
import { getAllGames } from "./games";

describe("parseAgeRange", () => {
  it("上限のある形と無い形を読み取る", () => {
    expect(parseAgeRange("5〜8歳")).toEqual({ min: 5, max: 8 });
    expect(parseAgeRange("8歳〜")).toEqual({ min: 8, max: null });
  });

  it.each(["", "8歳", "5-8歳", "8〜5歳", "全年齢"])("%s は読み取れない", (text) => {
    expect(parseAgeRange(text)).toBeNull();
  });
});

describe("isForAge", () => {
  it("両端の年齢を含み、上限なしは上まで含む", () => {
    expect([4, 5, 8, 9].map((a) => isForAge("5〜8歳", a))).toEqual([false, true, true, false]);
    expect(isForAge("8歳〜", 10)).toBe(true);
  });

  it("カタログの年齢ごとの本数", () => {
    const counts = AGES.map((a) => getAllGames().filter((g) => isForAge(g.ageRange, a)).length);
    expect(counts).toEqual([4, 7, 10, 13, 5, 5, 7, 4, 4]);
  });
});
