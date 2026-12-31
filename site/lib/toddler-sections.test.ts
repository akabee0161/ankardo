import { expect, it } from "vitest";
import { getAllGames } from "./games";
import { TODDLER_SECTIONS } from "./toddler-sections";

it("知育のゲームが、どれか 1 つの段に 1 回だけ載っている", () => {
  const education = getAllGames()
    .filter((g) => g.genre === "education")
    .map((g) => g.slug);
  expect(TODDLER_SECTIONS.flatMap((s) => s.slugs).sort()).toEqual(education.sort());
});
