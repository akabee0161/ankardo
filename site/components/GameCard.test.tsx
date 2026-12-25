/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { GameCard } from "./GameCard";
import type { Game } from "../lib/games";

vi.mock("next/link", () => ({
  default: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

afterEach(() => {
  cleanup();
});

function makeGame(overrides: Partial<Game>): Game {
  return {
    slug: "sample",
    title: "サンプルゲーム",
    description: "テスト用のゲーム。",
    playUrl: "/play/sample/",
    genre: "action",
    ageRange: "5〜8歳",
    players: "ひとり用",
    difficulty: "やさしめ",
    devices: ["pc", "mobile-landscape"],
    images: ["/screenshots/sample/01.png"],
    ...overrides,
  };
}

describe("GameCard", () => {
  it("縦向きのゲームは、9:16 の画像を説明の横に並べる", () => {
    render(<GameCard game={makeGame({ devices: ["pc", "mobile-portrait"] })} />);
    expect(screen.getByRole("img").parentElement?.className).toContain("aspect-[9/16]");
    expect(screen.getByRole("link").className.split(" ")).toContain("flex");
  });

  it("横向きのゲームは、16:9 の画像を説明の上に置く", () => {
    render(<GameCard game={makeGame({})} />);
    expect(screen.getByRole("img").parentElement?.className).toContain("aspect-video");
    expect(screen.getByRole("link").className.split(" ")).toContain("block");
  });
});
