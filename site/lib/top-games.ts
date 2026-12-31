import { getAllGames, type Game } from "./games";

/** トップのカルーセルに載せるゲームと順番。選ぶのは依頼者。動画は public/videos/<slug>.mp4・.jpg */
export const TOP_GAME_SLUGS: readonly string[] = [
  "chibi-dragon",
  "sea-defence",
  "big-fish-journey",
  "character-tactics",
];

export function getTopGames(): Game[] {
  const games = getAllGames();
  return TOP_GAME_SLUGS.map((slug) => {
    const game = games.find((g) => g.slug === slug);
    if (!game) {
      throw new Error(`lib/top-games.ts: "${slug}" が content/games/ にありません`);
    }
    return game;
  });
}
