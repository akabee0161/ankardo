/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "./page";

vi.mock("next/link", () => ({
  default: ({ children, ...props }) => <a {...props}>{children}</a>,
}));
vi.mock("../components/GameCarousel", () => ({ GameCarousel: () => null }));

afterEach(() => {
  cleanup();
});

describe("トップ", () => {
  it("一覧・幼児向け・このサイトについてへ行ける", () => {
    render(<Home />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/games/", "/toddlers/", "/about/"]));
  });

  it("読み上げと検索のための h1 がある", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Ankardo 子供向けの無料ゲーム"
    );
  });

  it("本文には、広告・課金・アカウント登録の文を書かない(フッターとこのサイトについてに書く)", () => {
    render(<Home />);
    expect(document.body.textContent).not.toContain("アカウント登録");
  });
});
