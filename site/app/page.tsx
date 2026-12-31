import Link from "next/link";
import { GameCarousel } from "../components/GameCarousel";
import { getTopGames } from "../lib/top-games";

export default function Home() {
  const games = getTopGames().map(({ slug, title }) => ({ slug, title }));

  return (
    <main>
      <h1 className="sr-only">Ankardo 子供向けの無料ゲーム</h1>
      <GameCarousel games={games} />

      <Link
        href="/games/"
        className="mx-auto mb-9 mt-5 flex min-h-15 w-[min(100%-32px,420px)] items-center justify-center rounded-full bg-[#ff7a45] text-lg font-extrabold text-neutral-900"
      >
        ぜんぶの ゲームを みる
      </Link>

      <section className="bg-brand py-9 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-xl font-bold leading-[1.3]">保護者の方へ</h2>
          <p className="my-3 max-w-[40em] leading-[1.6]">
            私は子供のころ、ゲームを通して大人たちから多くの愛や夢を受け取りました。私自身も、子供たちにゲームを通して多くのことを与えたいと考えています。
          </p>
          <p className="my-3 max-w-[40em] leading-[1.6]">
            子供に愛や夢を届け、親が安心して一人で遊ばせられることを目標に、ゲームを開発しています。
          </p>
          <ul className="flex flex-col items-start sm:flex-row sm:gap-6">
            <li>
              <Link href="/toddlers/" className="inline-flex min-h-11 items-center underline">
                幼児向けゲーム（2〜5歳）を見る
              </Link>
            </li>
            <li>
              <Link href="/about/" className="inline-flex min-h-11 items-center underline">
                このサイトについて
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
