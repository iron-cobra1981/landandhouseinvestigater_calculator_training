import { useCallback, useEffect, useState } from "react";
import {
  type Stats,
  type AttemptLog,
  type ExamHistory,
  loadStats,
  saveStats,
  recordAttempt,
  loadLog,
  saveLog,
  appendLog,
  loadExamHistory,
  saveExamHistory,
  appendExamHistory,
} from "../lib/storage";

/**
 * 学習記録を扱うフック。
 * - stats: 集計記録
 * - log: 1問ごとの履歴（復習システム用）
 * - examHistory: 本試験シミュレーターの履歴
 * - record(mode, seconds, correct): 1問の演習を記録
 * - saveExam(entry): 模試結果を履歴に追加
 * - reset(): すべて消す
 */
export function useStats() {
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [log, setLog] = useState<AttemptLog[]>(() => loadLog());
  const [examHistory, setExamHistory] = useState<ExamHistory[]>(() =>
    loadExamHistory(),
  );

  useEffect(() => {
    saveStats(stats);
  }, [stats]);
  useEffect(() => {
    saveLog(log);
  }, [log]);
  useEffect(() => {
    saveExamHistory(examHistory);
  }, [examHistory]);

  const record = useCallback(
    (mode: string, seconds: number, correct: boolean) => {
      const sec = Math.max(0, Math.round(seconds));
      setStats((prev) => recordAttempt(prev, mode, seconds, correct));
      setLog((prev) =>
        appendLog(prev, { mode, correct, seconds: sec, ts: Date.now() }),
      );
    },
    [],
  );

  const saveExam = useCallback(
    (entry: Omit<ExamHistory, "ts">) => {
      setExamHistory((prev) =>
        appendExamHistory(prev, { ...entry, ts: Date.now() }),
      );
    },
    [],
  );

  const reset = useCallback(() => {
    setStats({ totalCount: 0, activeSeconds: 0, byCategory: {}, byMode: {} });
    setLog([]);
    setExamHistory([]);
  }, []);

  return { stats, log, examHistory, record, saveExam, reset };
}
