// 学習記録を localStorage に保存・読み込みする層。
// 画面側は useStats フック経由でのみ触る。

/** モード別の集計（弱点分析用） */
export type ModeStat = {
  attempts: number;
  correct: number;
  totalSeconds: number;
};

export type Stats = {
  /** 総演習回数 */
  totalCount: number;
  /** 総アクティブ演習時間（秒）。離席時間は含めない実アクティブ時間。 */
  activeSeconds: number;
  /** カテゴリ別の回数（後方互換のため保持） */
  byCategory: Record<string, number>;
  /** モード別の attempts / correct / totalSeconds（弱点分析） */
  byMode: Record<string, ModeStat>;
};

const KEY_V3 = "lst.stats.v3";
const KEY_V2 = "lst.stats.v2";

export function emptyStats(): Stats {
  return { totalCount: 0, activeSeconds: 0, byCategory: {}, byMode: {} };
}

export function loadStats(): Stats {
  try {
    const v3 = localStorage.getItem(KEY_V3);
    if (v3) {
      const p = JSON.parse(v3) as Partial<Stats>;
      return {
        totalCount: p.totalCount ?? 0,
        activeSeconds: p.activeSeconds ?? 0,
        byCategory: p.byCategory ?? {},
        byMode: p.byMode ?? {},
      };
    }
    // v2 からの移行（attempts/correct は遡及不可なので byMode は空で開始）
    const v2 = localStorage.getItem(KEY_V2);
    if (v2) {
      const p = JSON.parse(v2) as Partial<Stats>;
      return {
        totalCount: p.totalCount ?? 0,
        activeSeconds: p.activeSeconds ?? 0,
        byCategory: p.byCategory ?? {},
        byMode: {},
      };
    }
    return emptyStats();
  } catch {
    return emptyStats();
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(KEY_V3, JSON.stringify(stats));
  } catch {
    // 保存失敗は致命的でないので握りつぶす
  }
}

/** 旧API（カテゴリ回数のみ）。後方互換のため残置。 */
export function recordSolve(
  prev: Stats,
  category: string,
  activeSeconds: number,
): Stats {
  return recordAttempt(prev, category, activeSeconds, true);
}

/** 1問の演習を記録（正誤つき）した新しい Stats を返す（純粋関数） */
export function recordAttempt(
  prev: Stats,
  mode: string,
  activeSeconds: number,
  correct: boolean,
): Stats {
  const sec = Math.max(0, Math.round(activeSeconds));
  const cur = prev.byMode[mode] ?? { attempts: 0, correct: 0, totalSeconds: 0 };
  return {
    totalCount: prev.totalCount + 1,
    activeSeconds: prev.activeSeconds + sec,
    byCategory: {
      ...prev.byCategory,
      [mode]: (prev.byCategory[mode] ?? 0) + 1,
    },
    byMode: {
      ...prev.byMode,
      [mode]: {
        attempts: cur.attempts + 1,
        correct: cur.correct + (correct ? 1 : 0),
        totalSeconds: cur.totalSeconds + sec,
      },
    },
  };
}

/** 弱点分析用：モード別の正答率・平均時間 */
export type ModeRanking = {
  mode: string;
  attempts: number;
  correct: number;
  accuracy: number; // correct / attempts
  avgSeconds: number; // totalSeconds / attempts
};

export function modeRankings(stats: Stats): ModeRanking[] {
  return Object.entries(stats.byMode)
    .filter(([, s]) => s.attempts > 0)
    .map(([mode, s]) => ({
      mode,
      attempts: s.attempts,
      correct: s.correct,
      accuracy: s.correct / s.attempts,
      avgSeconds: s.totalSeconds / s.attempts,
    }));
}

// ============================================================
// v2.2 復習システム用：1問ごとの履歴ログ（既存 Stats とは別キーで保存）
// ============================================================
export type AttemptLog = {
  mode: string;
  correct: boolean;
  seconds: number;
  ts: number; // Date.now()
};

const KEY_LOG = "lst.reviewlog.v1";
const LOG_CAP = 2000; // 直近2000件まで保持

export function loadLog(): AttemptLog[] {
  try {
    const raw = localStorage.getItem(KEY_LOG);
    if (!raw) return [];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? (p as AttemptLog[]) : [];
  } catch {
    return [];
  }
}

export function saveLog(log: AttemptLog[]): void {
  try {
    localStorage.setItem(KEY_LOG, JSON.stringify(log));
  } catch {
    // 保存失敗は握りつぶす
  }
}

export function appendLog(prev: AttemptLog[], entry: AttemptLog): AttemptLog[] {
  const next = [...prev, entry];
  return next.length > LOG_CAP ? next.slice(next.length - LOG_CAP) : next;
}

// ============================================================
// v2.3 本試験シミュレーター用：模試履歴（別キーで保存）
// ============================================================
export type ExamHistory = {
  ts: number; // 実施日時
  minutes: number; // 時間設定（分）
  count: number; // 問題数
  correct: number; // 正答数
  accuracy: number; // 正答率
};

const KEY_EXAM = "lst.examhistory.v1";
const EXAM_CAP = 50;

export function loadExamHistory(): ExamHistory[] {
  try {
    const raw = localStorage.getItem(KEY_EXAM);
    if (!raw) return [];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? (p as ExamHistory[]) : [];
  } catch {
    return [];
  }
}

export function saveExamHistory(list: ExamHistory[]): void {
  try {
    localStorage.setItem(KEY_EXAM, JSON.stringify(list));
  } catch {
    // 握りつぶす
  }
}

export function appendExamHistory(
  prev: ExamHistory[],
  entry: ExamHistory,
): ExamHistory[] {
  const next = [...prev, entry];
  return next.length > EXAM_CAP ? next.slice(next.length - EXAM_CAP) : next;
}
