/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GameCarousel } from "./GameCarousel";

vi.mock("next/link", () => ({
  default: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

const GAMES = [
  { slug: "chibi-dragon", title: "ちびドラゴン" },
  { slug: "sea-defence", title: "シーディフェンス" },
  { slug: "big-fish-journey", title: "オオモノ釣り" },
  { slug: "character-tactics", title: "騎士団" },
];
const CARD = 300;
const STEP = CARD + 14;

const media = HTMLMediaElement.prototype;
const scrollTo = vi.fn();
const scrollBy = vi.fn();
let play: ReturnType<typeof vi.fn>;
let playingVideos: Set<HTMLMediaElement>;
let reducedMotion: { matches: boolean; listeners: Set<() => void> };
let notifyVisibility: (ratios: number[]) => void;

const carousel = () => screen.getByLabelText("おすすめのゲーム");
const links = () => screen.getAllByRole<HTMLAnchorElement>("link");
const playing = () =>
  links()
    .filter((link) => playingVideos.has(link.querySelector("video")))
    .map((link) => link.textContent);
const activeTitles = () =>
  links()
    .filter((link) => link.dataset.active === "true")
    .map((link) => link.textContent);

function moveTo(index: number) {
  carousel().scrollLeft = index * STEP;
  fireEvent.scroll(carousel());
}

function setWidth(width: number) {
  vi.stubGlobal("innerWidth", width);
}

function renderCarousel() {
  render(<GameCarousel games={GAMES} />);
}

/** 押す → 動かす → 離す → click までを送り、click が止められたかを返す */
function drag(distance: number, pointerType: string): boolean {
  const target = links()[0];
  fireEvent.pointerDown(target, { pointerType, button: 0, buttons: 1, clientX: 200 });
  fireEvent.pointerMove(window, { pointerType, buttons: 1, clientX: 200 + distance });
  fireEvent.pointerUp(window, { pointerType, button: 0, clientX: 200 + distance });
  // jsdom が画面の移動を試みないよう、止められていなければ、見届けてから止める
  let reached = false;
  const observe = (event: Event) => {
    reached = !event.defaultPrevented;
    event.preventDefault();
  };
  window.addEventListener("click", observe);
  fireEvent.click(target);
  window.removeEventListener("click", observe);
  return !reached;
}

beforeEach(() => {
  setWidth(390);
  playingVideos = new Set();
  play = vi.fn(function (this: HTMLMediaElement) {
    playingVideos.add(this);
    return Promise.resolve();
  });
  vi.spyOn(media, "play").mockImplementation(play as unknown as typeof media.play);
  vi.spyOn(media, "pause").mockImplementation(function (this: HTMLMediaElement) {
    playingVideos.delete(this);
  });
  vi.spyOn(media, "paused", "get").mockImplementation(function (this: HTMLMediaElement) {
    return !playingVideos.has(this);
  });

  reducedMotion = { matches: false, listeners: new Set() };
  vi.stubGlobal("matchMedia", (query: string) =>
    query.includes("prefers-reduced-motion")
      ? {
          get matches() {
            return reducedMotion.matches;
          },
          addEventListener: (_: string, f: () => void) => reducedMotion.listeners.add(f),
          removeEventListener: (_: string, f: () => void) => reducedMotion.listeners.delete(f),
        }
      : { matches: window.innerWidth >= 700, addEventListener() {}, removeEventListener() {} }
  );

  vi.stubGlobal(
    "IntersectionObserver",
    class {
      targets: Element[] = [];
      constructor(callback: IntersectionObserverCallback) {
        notifyVisibility = (ratios) =>
          act(() =>
            callback(
              this.targets.map(
                (target, i) =>
                  ({ target, intersectionRatio: ratios[i] }) as IntersectionObserverEntry
              ),
              this as unknown as IntersectionObserver
            )
          );
      }
      observe(target: Element) {
        this.targets.push(target);
      }
      disconnect() {
        this.targets = [];
      }
    }
  );

  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(CARD);
  vi.spyOn(HTMLAnchorElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    const index = links().indexOf(this);
    const left = window.innerWidth / 2 - CARD / 2 + index * STEP - carousel().scrollLeft;
    return { left, width: CARD, right: left + CARD } as DOMRect;
  });
  Element.prototype.scrollTo = scrollTo;
  Element.prototype.scrollBy = scrollBy;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  scrollTo.mockReset();
  scrollBy.mockReset();
});

describe("GameCarousel の再生", () => {
  it("中央に近い 1 本だけ再生する", () => {
    renderCarousel();
    notifyVisibility([1, 0.6, 0, 0]);
    expect(playing()).toEqual(["ちびドラゴン"]);
  });

  it("見えているのが 6 割に満たないカードは再生しない", () => {
    renderCarousel();
    notifyVisibility([0.59, 0, 0, 0]);
    expect(playing()).toEqual([]);
  });

  it("横に送ると次の動画に替わる", () => {
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    moveTo(1);
    expect(playing()).toEqual(["シーディフェンス"]);
  });

  it("見えなくなったら全部止める", () => {
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    notifyVisibility([0, 0, 0, 0]);
    expect(playing()).toEqual([]);
  });

  it("動きを減らす設定では再生しない", () => {
    reducedMotion.matches = true;
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    expect(playing()).toEqual([]);
    expect(play).not.toHaveBeenCalled();
    expect(activeTitles()).toEqual(["ちびドラゴン"]);
  });

  it("途中で動きを減らす設定になったら止める", () => {
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    reducedMotion.matches = true;
    act(() => reducedMotion.listeners.forEach((listener) => listener()));
    expect(playing()).toEqual([]);
  });

  it("再生を拒否されてもカードは残る", async () => {
    // 受け取られない reject があると、Vitest が未処理のエラーとしてこの実行を落とす
    play.mockImplementation(() => Promise.reject(new DOMException("拒否", "NotAllowedError")));
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    moveTo(1);
    await new Promise((resolve) => setTimeout(resolve));
    expect(play).toHaveBeenCalled();
    expect(links()).toHaveLength(4);
    expect(activeTitles()).toEqual(["シーディフェンス"]);
  });

  it("戻ってきたら再生し直す", () => {
    renderCarousel();
    notifyVisibility([1, 1, 0, 0]);
    playingVideos.clear();
    fireEvent(window, new Event("pageshow"));
    expect(playing()).toEqual(["ちびドラゴン"]);
  });
});

describe("GameCarousel の表示", () => {
  it("カードは詳しいページへのリンクで、動画は音なし・繰り返し・その場再生", () => {
    renderCarousel();
    expect(links()[0].getAttribute("href")).toBe("/games/chibi-dragon/");
    const video = links()[0].querySelector("video");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.hasAttribute("playsinline")).toBe(true);
    expect(video.hasAttribute("disableremoteplayback")).toBe(true);
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.getAttribute("src")).toBe("/videos/chibi-dragon.mp4");
    expect(video.getAttribute("poster")).toBe("/videos/chibi-dragon.jpg");
  });

  it("700px 以上では 2 本目から始まる", () => {
    setWidth(1280);
    renderCarousel();
    notifyVisibility([1, 1, 1, 0]);
    expect(carousel().scrollLeft).toBe(STEP);
    expect(playing()).toEqual(["シーディフェンス"]);
    expect(activeTitles()).toEqual(["シーディフェンス"]);
  });

  it("700px 未満では 1 本目から始まる", () => {
    setWidth(390);
    renderCarousel();
    notifyVisibility([1, 0, 0, 0]);
    expect(carousel().scrollLeft).toBe(0);
    expect(playing()).toEqual(["ちびドラゴン"]);
  });

  it("中央のカードだけに印が付く", () => {
    renderCarousel();
    moveTo(1);
    expect(activeTitles()).toEqual(["シーディフェンス"]);
  });

  it("端では、送れない側のボタンを出さない", () => {
    renderCarousel();
    expect(screen.queryByRole("button", { name: "前へ" })).toBeNull();
    expect(screen.getByRole("button", { name: "次へ" })).not.toBeNull();
    moveTo(3);
    expect(screen.getByRole("button", { name: "前へ" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: "次へ" })).toBeNull();
  });
});

describe("GameCarousel の送り方", () => {
  it("ボタンで 1 枚ずつ送る", () => {
    renderCarousel();
    moveTo(1);
    fireEvent.click(screen.getByRole("button", { name: "次へ" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
    fireEvent.click(screen.getByRole("button", { name: "前へ" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -STEP, behavior: "smooth" });
  });

  it("ボタンで端まで送ると、消えるボタンの代わりにカルーセルへフォーカスを移す", () => {
    renderCarousel();
    moveTo(1);
    screen.getByRole("button", { name: "前へ" }).focus();
    fireEvent.click(screen.getByRole("button", { name: "前へ" }));
    moveTo(0);
    expect(document.activeElement).toBe(carousel());
  });

  it("左右キーで 1 枚ずつ送り、修飾キーとの組み合わせはブラウザに任せる", () => {
    renderCarousel();
    expect(fireEvent.keyDown(carousel(), { key: "ArrowRight" })).toBe(false);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
    scrollBy.mockClear();
    expect(fireEvent.keyDown(carousel(), { key: "ArrowLeft", altKey: true })).toBe(true);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("動きを減らす設定では、滑らかに送らない", () => {
    reducedMotion.matches = true;
    renderCarousel();
    fireEvent.click(screen.getByRole("button", { name: "次へ" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: STEP, behavior: "auto" });
  });

  it("マウスで左へ 120px ドラッグすると次へ送り、続く click を止める", () => {
    renderCarousel();
    expect(drag(-120, "mouse")).toBe(true);
    expect(scrollTo).toHaveBeenCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("止める click は 1 回だけ", () => {
    renderCarousel();
    drag(-120, "mouse");
    expect(drag(0, "mouse")).toBe(false);
  });

  it("6px 未満の動きはクリックとして扱う", () => {
    renderCarousel();
    expect(drag(3, "mouse")).toBe(false);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("50px までのドラッグは、元のカードに戻す", () => {
    renderCarousel();
    drag(-50, "mouse");
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
  });

  it("端より先へは送らない", () => {
    renderCarousel();
    drag(120, "mouse");
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
  });

  it("指の操作には手を出さない", () => {
    renderCarousel();
    expect(drag(-120, "touch")).toBe(false);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("ドラッグの間は snap を外し、送り終わって止まってから戻す", () => {
    vi.useFakeTimers();
    renderCarousel();
    drag(-120, "mouse");
    expect(carousel().style.scrollSnapType).toBe("none");
    vi.advanceTimersByTime(100);
    fireEvent.scroll(carousel());
    vi.advanceTimersByTime(100);
    expect(carousel().style.scrollSnapType).toBe("none");
    vi.advanceTimersByTime(100);
    expect(carousel().style.scrollSnapType).toBe("");
  });

  it("離したことが届かなくても、ボタンが離れていればドラッグを終える", () => {
    renderCarousel();
    const mouse = { pointerType: "mouse", button: 0 };
    fireEvent.pointerDown(links()[0], { ...mouse, buttons: 1, clientX: 200 });
    fireEvent.pointerMove(window, { ...mouse, buttons: 1, clientX: 80 });
    fireEvent.pointerMove(window, { ...mouse, buttons: 0, clientX: 80 });
    expect(scrollTo).toHaveBeenCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("リンクと画像の標準のドラッグを止める", () => {
    renderCarousel();
    expect(fireEvent.dragStart(links()[0])).toBe(false);
  });
});
