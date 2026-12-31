"use client";

import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

const CARD_GAP = 14; // カルーセルの gap-3.5 と同じ
const VISIBLE_RATIO = 0.6;
const DRAG_START_PX = 6;
const FLICK_PX = 50;
const SETTLE_MS = 150;

const ACTIVE_CLASS = "shadow-[0_0_0_5px_#ff7a45,0_4px_14px_#0004]";
const INACTIVE_CLASS = "shadow-[0_2px_8px_#0002] brightness-[.55] [transform:scale(.9)]";
// JS が動くまでは中央のカードが分からないので、始まりの位置に合わせて幅で出し分ける
const INITIAL_CLASSES = [
  `${ACTIVE_CLASS} min-[700px]:shadow-[0_2px_8px_#0002] min-[700px]:brightness-[.55] min-[700px]:[transform:scale(.9)]`,
  `${INACTIVE_CLASS} min-[700px]:shadow-[0_0_0_5px_#ff7a45,0_4px_14px_#0004] min-[700px]:brightness-100 min-[700px]:[transform:none]`,
];
const ARROW_CLASS =
  "absolute top-1/2 hidden size-13 cursor-pointer rounded-full bg-brand text-2xl leading-none text-white min-[700px]:block";

// 書き出した HTML は、JS が動く前に表示される。1 本目が見えてから 2 本目へ飛ばないよう、
// カルーセルの直後で実行して、最初の位置を先に決める(サイト内の移動では useLayoutEffect が決める)
const INITIAL_SCROLL_SCRIPT = `if(matchMedia("(min-width: 700px)").matches){const c=document.currentScript.previousElementSibling;c.scrollLeft=c.querySelector("a").offsetWidth+${CARD_GAP}}`;

type Drag = { startX: number; startLeft: number; startIndex: number; moved: boolean };

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/** カード 1 枚分の送り幅。transform の影響を受けない offsetWidth で測る */
function stepOf(carousel: HTMLElement) {
  return carousel.querySelector("a").offsetWidth + CARD_GAP;
}

/** 渡した要素のうち、中心が画面の中央に一番近いもの */
function nearestToCenter(cards: HTMLElement[]): HTMLElement | undefined {
  const distance = (card: HTMLElement) => {
    const { left, width } = card.getBoundingClientRect();
    return Math.abs(left + width / 2 - window.innerWidth / 2);
  };
  return [...cards].sort((a, b) => distance(a) - distance(b))[0];
}

export function GameCarousel({ games }: { games: { slug: string; title: string }[] }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const draggedRef = useRef(false);
  const targetRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | undefined>(undefined);
  const [active, setActive] = useState<number | null>(null);

  // 送りが止まったら、行き先を忘れ、ドラッグの間に外した snap を戻す
  function settleSoon() {
    window.clearTimeout(settleTimerRef.current);
    if (dragRef.current) return;
    settleTimerRef.current = window.setTimeout(() => {
      targetRef.current = null;
      carouselRef.current.style.scrollSnapType = "";
    }, SETTLE_MS);
  }

  function scrollToIndex(index: number) {
    const carousel = carouselRef.current;
    carousel.scrollTo({ left: index * stepOf(carousel), behavior: scrollBehavior() });
    settleSoon();
  }

  const clampIndex = (index: number) => Math.max(0, Math.min(games.length - 1, index));

  useLayoutEffect(() => {
    const carousel = carouselRef.current;
    const cards = Array.from(carousel.querySelectorAll("a"));
    const visible = new Set<Element>();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // 中央の印と、再生するかどうかの判断は、すべてここで行う
    const update = () => {
      setActive(cards.indexOf(nearestToCenter(cards) as HTMLAnchorElement));
      const target = reducedMotion.matches
        ? undefined
        : nearestToCenter(cards.filter((card) => visible.has(card)));
      for (const card of cards) {
        const video = card.querySelector("video");
        if (card !== target) {
          video.pause();
        } else if (video.paused) {
          // 省電力などで拒否されたら、静止画のままにする
          video.play().catch(() => {});
        }
      }
    };

    const handleScroll = () => {
      update();
      settleSoon();
    };

    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      if (event.buttons === 0) {
        // 画面の外などで離したことが届かなかったとき、つかんだままにしない
        handleEnd(event);
        return;
      }
      const distance = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(distance) < DRAG_START_PX) return;
      drag.moved = true;
      draggedRef.current = true;
      carousel.dataset.dragging = "true";
      carousel.style.scrollSnapType = "none";
      carousel.scrollLeft = drag.startLeft - distance;
    };

    const handleEnd = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      if (!drag.moved) {
        settleSoon();
        return;
      }
      delete carousel.dataset.dragging;
      // 止めるのは、離した直後の click だけ
      window.setTimeout(() => {
        draggedRef.current = false;
      });

      const step = stepOf(carousel);
      const distance = event.clientX - drag.startX;
      let index = Math.round(carousel.scrollLeft / step);
      if (index === drag.startIndex && Math.abs(distance) > FLICK_PX) {
        index -= Math.sign(distance);
      }
      scrollToIndex(clampIndex(index));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          if (intersectionRatio >= VISIBLE_RATIO) visible.add(target);
          else visible.delete(target);
        }
        update();
      },
      { threshold: [0, VISIBLE_RATIO] }
    );

    // 幅の広い画面で 1 本目から始めると左側が空くので、2 本目を中央にする
    if (carousel.scrollLeft === 0 && window.matchMedia("(min-width: 700px)").matches) {
      carousel.scrollLeft = stepOf(carousel);
    }
    for (const card of cards) {
      // 音があると自動再生が拒否されるので、属性だけに頼らず、念のためここでも消す
      card.querySelector("video").muted = true;
      observer.observe(card);
    }
    update();

    const listeners = new AbortController();
    const { signal } = listeners;
    carousel.addEventListener("scroll", handleScroll, { passive: true, signal });
    window.addEventListener("resize", update, { signal });
    window.addEventListener("pageshow", update, { signal });
    window.addEventListener("pointermove", handleMove, { signal });
    window.addEventListener("pointerup", handleEnd, { signal });
    window.addEventListener("pointercancel", handleEnd, { signal });
    reducedMotion.addEventListener("change", update);

    return () => {
      window.clearTimeout(settleTimerRef.current);
      observer.disconnect();
      listeners.abort();
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  /** 1 枚送り、送り先の番号を返す。滑らかに送っている途中なら、その行き先から数える */
  function send(direction: 1 | -1) {
    const carousel = carouselRef.current;
    const current = targetRef.current ?? Math.round(carousel.scrollLeft / stepOf(carousel));
    const target = clampIndex(current + direction);
    targetRef.current = target;
    scrollToIndex(target);
    return target;
  }

  function handleArrowClick(direction: 1 | -1) {
    const target = send(direction);
    if (target === 0 || target === games.length - 1) {
      // 端に着くと押したボタンが消えるので、キーボードの続きの操作をカルーセルで受ける
      carouselRef.current.focus({ preventScroll: true });
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    send(event.key === "ArrowRight" ? 1 : -1);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    targetRef.current = null;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const { scrollLeft } = event.currentTarget;
    dragRef.current = {
      startX: event.clientX,
      startLeft: scrollLeft,
      startIndex: Math.round(scrollLeft / stepOf(event.currentTarget)),
      moved: false,
    };
  }

  // ドラッグの終わりに続く click で、詳しいページへ移らないようにする
  function handleClickCapture(event: MouseEvent) {
    if (!draggedRef.current) return;
    draggedRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className="relative pt-5">
      <div
        ref={carouselRef}
        role="group"
        aria-label="おすすめのゲーム"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onClickCapture={handleClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="flex cursor-grab snap-x snap-mandatory select-none gap-3.5 overflow-x-auto px-[max(16px,calc(50%-min(38vw,160px)))] pb-4.5 pt-2.5 [scrollbar-width:none] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-brand data-dragging:cursor-grabbing data-dragging:[&_a]:cursor-grabbing"
      >
        {games.map((game, index) => (
          <Link
            key={game.slug}
            href={`/games/${game.slug}/`}
            data-active={index === active ? "true" : undefined}
            className={`w-[min(76vw,320px)] flex-none snap-center overflow-hidden rounded-[18px] bg-white transition-[transform,filter,box-shadow] duration-250 focus-visible:outline-3 focus-visible:outline-offset-5 focus-visible:outline-brand motion-reduce:transition-none ${
              active === null
                ? (INITIAL_CLASSES[index] ?? INACTIVE_CLASS)
                : index === active
                  ? ACTIVE_CLASS
                  : INACTIVE_CLASS
            }`}
          >
            <video
              src={`/videos/${game.slug}.mp4`}
              poster={`/videos/${game.slug}.jpg`}
              muted
              loop
              playsInline
              disableRemotePlayback
              preload="none"
              aria-hidden="true"
              className="block aspect-[9/16] w-full object-cover"
            />
            <span className="block px-3.5 pb-3 pt-2.5 text-lg font-bold leading-[1.35]">
              {game.title}
            </span>
          </Link>
        ))}
      </div>
      <script dangerouslySetInnerHTML={{ __html: INITIAL_SCROLL_SCRIPT }} />
      {active !== 0 && (
        <button
          type="button"
          aria-label="前へ"
          onClick={() => handleArrowClick(-1)}
          className={`${ARROW_CLASS} left-5`}
        >
          ‹
        </button>
      )}
      {active !== games.length - 1 && (
        <button
          type="button"
          aria-label="次へ"
          onClick={() => handleArrowClick(1)}
          className={`${ARROW_CLASS} right-5`}
        >
          ›
        </button>
      )}
    </div>
  );
}
