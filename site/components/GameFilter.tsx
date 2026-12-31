"use client";

import { useId, useState } from "react";
import { AGES, isForAge } from "../lib/ages";
import { GENRES, type GenreKey } from "../lib/genres";
import type { Game } from "../lib/games";
import { GameCard } from "./GameCard";

type GenreChoice = GenreKey | "all";

const TAB_BASE_CLASS =
  "min-h-11 rounded-full px-4 text-sm font-bold transition disabled:cursor-default disabled:opacity-40";
const TAB_SELECTED_CLASS = "bg-neutral-900 text-white";
const TAB_UNSELECTED_CLASS = "bg-[#ececec] text-neutral-900 enabled:hover:bg-neutral-300";

export function GameFilter({ games }: { games: Game[] }) {
  const ageId = useId();
  const [age, setAge] = useState<number | null>(null);
  const [genre, setGenre] = useState<GenreChoice>("all");

  const gamesForAge = (value: number | null) =>
    value === null ? games : games.filter((game) => isForAge(game.ageRange, value));

  const candidates = gamesForAge(age);
  const filtered = genre === "all" ? candidates : candidates.filter((game) => game.genre === genre);

  const choices: { key: GenreChoice; label: string }[] = [
    { key: "all", label: "すべて" },
    ...(Object.keys(GENRES) as GenreKey[])
      .filter((key) => games.some((game) => game.genre === key))
      .map((key) => ({ key, label: GENRES[key].label })),
  ];

  function changeAge(value: string) {
    const next = value === "" ? null : Number(value);
    setAge(next);
    // 選んでいたジャンルがその年齢に無ければ「すべて」に戻し、0 本の画面にしない
    if (genre !== "all" && !gamesForAge(next).some((game) => game.genre === genre)) {
      setGenre("all");
    }
  }

  return (
    <div>
      <div className="mb-3.5 flex flex-wrap items-center gap-3">
        <label htmlFor={ageId} className="font-bold">
          年齢
        </label>
        <select
          id={ageId}
          value={age ?? ""}
          // 再読み込みや「戻る」でブラウザが前の年齢を戻し、一覧と食い違うのを防ぐ
          autoComplete="off"
          onChange={(event) => changeAge(event.target.value)}
          className="min-h-12 rounded-[10px] border-2 border-brand bg-white px-3.5 text-[17px] font-bold"
        >
          <option value="">すべての年齢</option>
          {AGES.map((value) => (
            <option key={value} value={value}>
              {value}歳
            </option>
          ))}
        </select>
      </div>
      <div role="group" aria-label="ジャンル" className="flex flex-wrap gap-2">
        {choices.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={genre === key}
            disabled={key !== "all" && !candidates.some((game) => game.genre === key)}
            className={`${TAB_BASE_CLASS} ${genre === key ? TAB_SELECTED_CLASS : TAB_UNSELECTED_CLASS}`}
            onClick={() => setGenre(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mb-2.5 mt-4 font-bold">
        {`${filtered.length}本のゲーム`}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>
    </div>
  );
}
