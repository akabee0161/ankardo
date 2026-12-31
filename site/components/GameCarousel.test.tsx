/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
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

type MouseInit = { pointerType?: string; button?: number; buttons?: number; clientX?: number };
const MOUSE: MouseInit = { pointerType: "mouse", button: 0, buttons: 1, clientX: 200 };

function press(init: MouseInit = {}) {
  fireEvent.pointerDown(links()[0], { ...MOUSE, ...init });
}
function move(distance: number, init: MouseInit = {}) {
  fireEvent.pointerMove(window, { ...MOUSE, clientX: 200 + distance, ...init });
}
function release(distance: number, init: MouseInit = {}) {
  fireEvent.pointerUp(window, { ...MOUSE, buttons: 0, clientX: 200 + distance, ...init });
}

/** 1 枚目を click し、止められたかを返す */
function clickIsStopped(): boolean {
  // jsdom が画面の移動を試みないよう、止められていなければ、見届けてから止める
  let reached = false;
  const observe = (event: Event) => {
    reached = !event.defaultPrevented;
    event.preventDefault();
  };
  window.addEventListener("click", observe);
  fireEvent.click(links()[0]);
  window.removeEventListener("click", observe);
  return !reached;
}

/** 押す → 動かす → 離す → click までを送り、click が止められたかを返す */
function drag(distance: number, init: MouseInit = {}): boolean {
  press(init);
  move(distance, init);
  release(distance, init);
  return clickIsStopped();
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
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  scrollTo.mockReset();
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

  it("中央のカードが 6 割見えていなければ、隣が見えていても再生しない", () => {
    // 隣のカードは 9 割の大きさなので、縦に半端に送ると、隣だけが 6 割を超えることがある
    renderCarousel();
    notifyVisibility([0.59, 0.61, 0, 0]);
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

  it.each([
    [1280, STEP],
    [390, 0],
  ])("幅 %i では、書き出した HTML の時点で最初の位置が決まる", (width, left) => {
    setWidth(width);
    const container = document.createElement("div");
    container.innerHTML = renderToString(<GameCarousel games={GAMES} />);
    const script = container.querySelector("script");
    vi.spyOn(document, "currentScript", "get").mockReturnValue(script);
    new Function(script.textContent)();
    expect(container.querySelector("[aria-label=おすすめのゲーム]").scrollLeft).toBe(left);
  });

  it("JS が動く前に横へ送っていたら、その位置のままにする", () => {
    setWidth(1280);
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(<GameCarousel games={GAMES} />);
    carousel().scrollLeft = 2 * STEP;
    render(<GameCarousel games={GAMES} />, { container, hydrate: true });
    expect(carousel().scrollLeft).toBe(2 * STEP);
    expect(activeTitles()).toEqual(["オオモノ釣り"]);
  });

  it("画面の幅が変わったら、中央の印を付け直す", () => {
    renderCarousel();
    carousel().scrollLeft = STEP;
    fireEvent(window, new Event("resize"));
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
  const next = () => fireEvent.click(screen.getByRole("button", { name: "次へ" }));
  const previous = () => fireEvent.click(screen.getByRole("button", { name: "前へ" }));

  it("ボタンで 1 枚ずつ送る", () => {
    renderCarousel();
    moveTo(1);
    next();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * STEP, behavior: "smooth" });
    moveTo(2);
    vi.useFakeTimers();
    moveTo(2);
    vi.advanceTimersByTime(1000);
    previous();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("送っている途中で続けて押すと、行き先からもう 1 枚送る", () => {
    renderCarousel();
    next();
    carousel().scrollLeft = 0.3 * STEP;
    fireEvent.scroll(carousel());
    next();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * STEP, behavior: "smooth" });
  });

  it("送り終わってから手で動かすと、今の位置から数え直す", () => {
    vi.useFakeTimers();
    renderCarousel();
    next();
    moveTo(1);
    vi.advanceTimersByTime(1000);
    moveTo(0);
    next();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("ボタンで端まで送ると、消えるボタンの代わりにカルーセルへフォーカスを移す", () => {
    renderCarousel();
    moveTo(1);
    screen.getByRole("button", { name: "前へ" }).focus();
    previous();
    moveTo(0);
    expect(document.activeElement).toBe(carousel());
  });

  it("左右キーで 1 枚ずつ送り、修飾キーとの組み合わせはブラウザに任せる", () => {
    renderCarousel();
    expect(fireEvent.keyDown(carousel(), { key: "ArrowRight" })).toBe(false);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
    scrollTo.mockClear();
    expect(fireEvent.keyDown(carousel(), { key: "ArrowLeft", altKey: true })).toBe(true);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("動きを減らす設定では、ボタンでもドラッグでも滑らかに送らない", () => {
    reducedMotion.matches = true;
    renderCarousel();
    next();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "auto" });
    drag(-120);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "auto" });
  });

  it("ドラッグの間、カードがマウスに付いて動く", () => {
    renderCarousel();
    press();
    move(-120);
    expect(carousel().scrollLeft).toBe(120);
    expect(carousel().dataset.dragging).toBe("true");
    release(-120);
    expect(carousel().dataset.dragging).toBeUndefined();
  });

  it("マウスで左へ 120px ドラッグすると次へ送り、続く click を止める", () => {
    renderCarousel();
    expect(drag(-120)).toBe(true);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("半分より先までドラッグしても、近いカードに止まり、余分に進まない", () => {
    renderCarousel();
    drag(-200);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("ドラッグの送りが終わる前に右キーを押すと、行き先からもう 1 枚送る", () => {
    renderCarousel();
    drag(-120);
    fireEvent.keyDown(carousel(), { key: "ArrowRight" });
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * STEP, behavior: "smooth" });
  });

  it("止める click は 1 回だけ", () => {
    renderCarousel();
    expect(drag(-120)).toBe(true);
    expect(clickIsStopped()).toBe(false);
  });

  it("カルーセルの外で離して click が来なかったら、あとの click は止めない", () => {
    vi.useFakeTimers();
    renderCarousel();
    press();
    move(-120);
    release(-120);
    vi.advanceTimersByTime(10);
    expect(clickIsStopped()).toBe(false);
  });

  it("6px 未満の動きはクリックとして扱う", () => {
    renderCarousel();
    expect(drag(3)).toBe(false);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("50px までのドラッグは、元のカードに戻す", () => {
    renderCarousel();
    drag(-50);
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
  });

  it("端より先へは送らない", () => {
    renderCarousel();
    drag(120);
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });
  });

  it("指の操作と、左以外のボタンには手を出さない", () => {
    renderCarousel();
    expect(drag(-120, { pointerType: "touch" })).toBe(false);
    expect(drag(-120, { button: 2, buttons: 2 })).toBe(false);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("ドラッグの間は snap を外し、送り終わって止まってから戻す", () => {
    vi.useFakeTimers();
    renderCarousel();
    drag(-120);
    expect(carousel().style.scrollSnapType).toBe("none");
    vi.advanceTimersByTime(100);
    fireEvent.scroll(carousel());
    vi.advanceTimersByTime(100);
    expect(carousel().style.scrollSnapType).toBe("none");
    vi.advanceTimersByTime(100);
    expect(carousel().style.scrollSnapType).toBe("");
  });

  it("送っている途中で押して、動かさずに離しても、snap を戻す", () => {
    vi.useFakeTimers();
    renderCarousel();
    drag(-120);
    press();
    fireEvent.scroll(carousel());
    vi.advanceTimersByTime(1000);
    expect(carousel().style.scrollSnapType).toBe("none");
    release(0);
    vi.advanceTimersByTime(1000);
    expect(carousel().style.scrollSnapType).toBe("");
  });

  it("離したことが届かなくても、ボタンが離れていればドラッグを終える", () => {
    renderCarousel();
    press();
    move(-120);
    move(-120, { buttons: 0 });
    expect(scrollTo).toHaveBeenCalledWith({ left: STEP, behavior: "smooth" });
  });

  it("リンクと画像の標準のドラッグを止める", () => {
    renderCarousel();
    expect(fireEvent.dragStart(links()[0])).toBe(false);
  });

  it("画面を離れたら、見張りをすべて外す", () => {
    renderCarousel();
    notifyVisibility([1, 0, 0, 0]);
    press();
    cleanup();
    play.mockClear();
    playingVideos.clear();
    fireEvent(window, new Event("pageshow"));
    move(-120);
    release(-120);
    expect(play).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(reducedMotion.listeners.size).toBe(0);
  });
});
