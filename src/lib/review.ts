// v2.2 復習システムの純粋ロジック。
// 復習対象 = 不正解 または 解答時間がモード平均×1.5以上。
// 出題優先度 = 直近ほど高い重み（24h:100 / 3d:50 / 7d:20 / 14d:10 / それ以降:0）。
import type { AttemptLog, ModeStat } from "./storage";

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

/** 経過時間（ms）から復習重みを返す */
export function recencyWeight(ageMs: number): number {
  if (ageMs < 0) return 100; // 未来日時の保険
  if (ageMs <= 1 * DAY) return 100;
  if (ageMs <= 3 * DAY) return 50;
  if (ageMs <= 7 * DAY) return 20;
  if (ageMs <= 14 * DAY) return 10;
  return 0;
}

/** モードの平均解答秒（byMode 由来） */
export function modeAvgSeconds(byMode: Record<string, ModeStat>, mode: string): number {
  const s = byMode[mode];
  return s && s.attempts > 0 ? s.totalSeconds / s.attempts : 0;
}

/** その履歴が復習対象か（不正解 or 平均×1.5以上） */
export function isReviewTarget(entry: AttemptLog, avgSec: number): boolean {
  if (!entry.correct) return true;
  if (avgSec > 0 && entry.seconds >= 1.5 * avgSec) return true;
  return false;
}

/** モード別の復習重み合計（14日以内・対象のみ） */
export function reviewWeights(
  log: AttemptLog[],
  byMode: Record<string, ModeStat>,
  now: number,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of log) {
    const w = recencyWeight(now - e.ts);
    if (w <= 0) continue;
    if (!isReviewTarget(e, modeAvgSeconds(byMode, e.mode))) continue;
    out[e.mode] = (out[e.mode] ?? 0) + w;
  }
  return out;
}

/** 復習対象の件数（14日以内・対象のみ） */
export function reviewTargetCount(
  log: AttemptLog[],
  byMode: Record<string, ModeStat>,
  now: number,
): number {
  let c = 0;
  for (const e of log) {
    if (recencyWeight(now - e.ts) <= 0) continue;
    if (isReviewTarget(e, modeAvgSeconds(byMode, e.mode))) c += 1;
  }
  return c;
}

/** 復習対象から重み付きでモードを1つ選ぶ。対象が無ければ null */
export function pickReviewMode(
  log: AttemptLog[],
  byMode: Record<string, ModeStat>,
  now: number,
): string | null {
  const w = reviewWeights(log, byMode, now);
  const modes = Object.keys(w);
  if (modes.length === 0) return null;
  const total = modes.reduce((a, m) => a + w[m], 0);
  let r = Math.random() * total;
  for (const m of modes) {
    r -= w[m];
    if (r <= 0) return m;
  }
  return modes[modes.length - 1];
}

/** 直近 days 日の正答率 */
export function accuracyWithinDays(
  log: AttemptLog[],
  days: number,
  now: number,
): { correct: number; total: number; accuracy: number } {
  const cutoff = now - days * DAY;
  let correct = 0;
  let total = 0;
  for (const e of log) {
    if (e.ts >= cutoff) {
      total += 1;
      if (e.correct) correct += 1;
    }
  }
  return { correct, total, accuracy: total ? correct / total : 0 };
}
