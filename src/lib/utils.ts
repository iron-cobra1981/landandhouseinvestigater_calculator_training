import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind のクラス名を安全に結合するヘルパー */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** 小数第3位を四捨五入して小数第2位までの数値にする */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** 小数第2位までの文字列にフォーマットする（例: 86.6 -> "86.60"） */
export function fmt2(n: number): string {
  // -0 を 0 として扱う
  const v = round2(n) + 0;
  return v.toFixed(2);
}

/** min〜max の実数乱数 */
export function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/** min〜max の整数乱数（両端を含む） */
export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** min〜max の、小数第2位までの乱数 */
export function rand2(min: number, max: number): number {
  return round2(randFloat(min, max));
}

/** 簡易ユニークID */
export function uid(): string {
  return Math.random().toString(36).slice(2, 8);
}

/** 秒数を "1h 23m 45s" のような表記にする */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}時間`);
  if (m > 0) parts.push(`${m}分`);
  parts.push(`${sec}秒`);
  return parts.join("");
}
