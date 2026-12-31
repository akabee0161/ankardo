import type { Metadata } from "next";
import { GameCard } from "../../components/GameCard";
import { getAllGames } from "../../lib/games";
import { TODDLER_SECTIONS } from "../../lib/toddler-sections";

export const metadata: Metadata = {
  title: "幼児向けの無料知育ゲーム",
  description:
    "ひらがなをなぞる、声を聞いて絵を選ぶなど、2〜5歳向けの知育ゲームをブラウザで無料で遊べます。広告・アカウント登録はありません。",
  alternates: { canonical: "/toddlers/" },
};

export default function Toddlers() {
  const games = new Map(getAllGames().map((game) => [game.slug, game]));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-neutral-900">幼児向けゲーム</h1>
      <p className="mt-4 max-w-[40em] leading-relaxed text-neutral-700">
        ひらがなを指でなぞる、声を聞いて絵を選ぶ、描いた絵が動き出す。2〜5歳のお子さまと一緒に遊べる知育ゲームを集めました。すべて無料で、広告もアカウント登録もありません。
      </p>
      {TODDLER_SECTIONS.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-neutral-900">{section.title}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.slugs.map((slug) => (
              <GameCard key={slug} game={games.get(slug)} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
