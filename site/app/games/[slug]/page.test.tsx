/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { getGame } from "../../../lib/games";
import GameDetail from "./page";

vi.mock("next/link", () => ({
  default: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

afterEach(() => {
  cleanup();
});

describe("詳しいページ", () => {
  // 縦長の画像のゲームと、横長の画像のゲーム
  it.each(["chibi-dragon", "name-touch"])(
    "%s: 題 → プレイする → 画像 → 説明 の順に並ぶ",
    async (slug) => {
      render(await GameDetail({ params: Promise.resolve({ slug }) }));
      const game = getGame(slug);
      const order = [
        screen.getByRole("heading", { level: 1 }),
        screen.getByRole("link", { name: /プレイする/ }),
        screen.getByRole("img", { name: game.title }),
        screen.getByText(game.description),
      ];
      for (let i = 1; i < order.length; i++) {
        expect(
          order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
      }
    }
  );
});
