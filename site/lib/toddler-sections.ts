/** 幼児向けページの段。知育(education)のゲームは、どれか 1 つの段に必ず載せる */
export const TODDLER_SECTIONS: { title: string; slugs: string[] }[] = [
  { title: "文字に親しむ", slugs: ["moji-trace", "word-picture-match"] },
  {
    title: "声や音を聞いて答える",
    slugs: ["which-one-of-two", "which-one-of-four", "animal-voice-quiz"],
  },
  { title: "見て、名前や仲間を知る", slugs: ["name-touch", "nakama-match"] },
  { title: "さわって楽しむ、描く", slugs: ["peekaboo", "draw-and-move"] },
];
