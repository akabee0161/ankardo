export type AgeRange = { min: number; max: number | null };

/** 一覧の年齢のプルダウンで選べる年齢 */
export const AGES: number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/** 「5〜8歳」と「8歳〜」(上限なし)だけを読み取る。ほかの形は null */
export function parseAgeRange(text: string): AgeRange | null {
  const match = text.match(/^(\d+)(?:〜(\d+)歳|歳〜)$/);
  if (!match) return null;

  const min = Number(match[1]);
  const max = match[2] === undefined ? null : Number(match[2]);
  return max !== null && max < min ? null : { min, max };
}

export function isForAge(text: string, age: number): boolean {
  const range = parseAgeRange(text);
  return range !== null && age >= range.min && (range.max === null || age <= range.max);
}
