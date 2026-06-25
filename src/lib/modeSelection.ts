// 出題最適化・模試モードのためのモード選択ロジック。
// problemGenerator.ts は変更せず、TRAINING_MODES を import 再利用する。
import { TRAINING_MODES } from "./problemGenerator";
import type { ModeStat } from "./storage";

export type SpecialMode = { id: string; title: string; subtitle: string };

export const SPECIAL_MODES: SpecialMode[] = [
  { id: "REVIEW", title: "復習", subtitle: "間違い・時間超過を優先的に再出題" },
  { id: "WEAKNESS", title: "弱点出題", subtitle: "正答率の低いモードを重点的に出題" },
  { id: "EXAM20", title: "模試 20問", subtitle: "全モードからランダム20問" },
  { id: "EXAM50", title: "模試 50問", subtitle: "全モードからランダム50問" },
  { id: "EXAM60", title: "本試験 60分", subtitle: "60分・全モードランダム・カウントダウン" },
  { id: "EXAM120", title: "本試験 120分", subtitle: "120分・全モードランダム・カウントダウン" },
  { id: "EXAM180", title: "本試験 180分", subtitle: "180分・全モードランダム・カウントダウン" },
];

export function isReviewMode(mode: string): boolean {
  return mode === "REVIEW";
}
export function isExamMode(mode: string): boolean {
  return mode === "EXAM20" || mode === "EXAM50";
}
export function isSpecialMode(mode: string): boolean {
  return mode === "WEAKNESS" || isExamMode(mode);
}
export function examLength(mode: string): number {
  return mode === "EXAM50" ? 50 : 20;
}

/** 時間制の本試験モードか（EXAM60/120/180） */
export function isTimedExam(mode: string): boolean {
  return mode === "EXAM60" || mode === "EXAM120" || mode === "EXAM180";
}

/** 時間制本試験の制限時間（分）。非該当は0。 */
export function examMinutes(mode: string): number {
  if (mode === "EXAM60") return 60;
  if (mode === "EXAM120") return 120;
  if (mode === "EXAM180") return 180;
  return 0;
}

/** 全22モードから一様ランダムに1つ選ぶ */
export function pickRandomMode(): string {
  const ids = TRAINING_MODES.map((m) => m.id);
  return ids[Math.floor(Math.random() * ids.length)];
}

/**
 * 正答率の低いモードほど高確率で選ぶ。
 * 重み = 1 − accuracy。attempts<10 は accuracy=0.5 扱い。
 */
export function pickWeaknessMode(byMode: Record<string, ModeStat>): string {
  const ids = TRAINING_MODES.map((m) => m.id);
  const weights = ids.map((id) => {
    const s = byMode[id];
    const acc = s && s.attempts >= 10 ? s.correct / s.attempts : 0.5;
    return Math.max(0.01, 1 - acc);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < ids.length; i++) {
    r -= weights[i];
    if (r <= 0) return ids[i];
  }
  return ids[ids.length - 1];
}
