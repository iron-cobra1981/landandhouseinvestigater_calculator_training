import { useCallback, useEffect, useRef, useState } from "react";
import type { Problem } from "../types/problem";
import { generateProblem, TRAINING_MODES } from "../lib/problemGenerator";
import {
  examLength,
  examMinutes,
  isExamMode,
  isReviewMode,
  isTimedExam,
  pickRandomMode,
  pickWeaknessMode,
} from "../lib/modeSelection";
import { pickReviewMode } from "../lib/review";
import type { ModeStat, AttemptLog, ExamHistory } from "../lib/storage";
import { AccordionItem } from "../components/Accordion";
import { CalculatorReplay } from "../components/CalculatorReplay";
import { useActiveTimer } from "../hooks/useActiveTimer";
import { formatDuration } from "../lib/utils";

type Props = {
  mode: string;
  onBack: () => void;
  onRecord: (mode: string, activeSeconds: number, correct: boolean) => void;
  onSaveExam: (entry: Omit<ExamHistory, "ts">) => void;
  byMode: Record<string, ModeStat>;
  log: AttemptLog[];
};

type ExamResult = { mode: string; correct: boolean; seconds: number };

function titleOf(mode: string): string {
  return TRAINING_MODES.find((m) => m.id === mode)?.title ?? mode;
}

function mmss(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function Training({
  mode,
  onBack,
  onRecord,
  onSaveExam,
  byMode,
  log,
}: Props) {
  const countExam = isExamMode(mode); // EXAM20 / EXAM50
  const timedExam = isTimedExam(mode); // EXAM60 / 120 / 180
  const anyExam = countExam || timedExam;
  const total = examLength(mode);
  const durationSec = examMinutes(mode) * 60;

  const makeProblem = useCallback((): Problem | null => {
    if (isReviewMode(mode)) {
      const m = pickReviewMode(log, byMode, Date.now());
      return m ? generateProblem(m) : null;
    }
    if (mode === "WEAKNESS") return generateProblem(pickWeaknessMode(byMode));
    if (isExamMode(mode) || isTimedExam(mode)) {
      return generateProblem(pickRandomMode());
    }
    return generateProblem(mode);
  }, [mode, byMode, log]);

  const [problem, setProblem] = useState<Problem | null>(() => makeProblem());
  const [results, setResults] = useState<ExamResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [remaining, setRemaining] = useState<number>(durationSec);
  const endRef = useRef<number>(timedExam ? Date.now() + durationSec * 1000 : 0);
  const savedRef = useRef(false);
  const { getActiveSeconds, reset } = useActiveTimer();

  useEffect(() => {
    reset();
  }, [problem?.id, reset]);

  // 本試験カウントダウン（実時計ベース）
  useEffect(() => {
    if (!timedExam || finished) return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setRemaining(rem);
      if (rem <= 0) setFinished(true);
    }, 1000);
    return () => clearInterval(id);
  }, [timedExam, finished]);

  // 本試験終了時に履歴を1回だけ保存
  useEffect(() => {
    if (timedExam && finished && !savedRef.current) {
      savedRef.current = true;
      const correctCount = results.filter((r) => r.correct).length;
      const accuracy = results.length ? correctCount / results.length : 0;
      onSaveExam({
        minutes: examMinutes(mode),
        count: results.length,
        correct: correctCount,
        accuracy,
      });
    }
  }, [timedExam, finished, results, mode, onSaveExam]);

  const grade = useCallback(
    (correct: boolean) => {
      if (!problem) return;
      const seconds = getActiveSeconds();
      onRecord(problem.category, seconds, correct);

      if (anyExam) {
        const next = [...results, { mode: problem.category, correct, seconds }];
        setResults(next);
        if (countExam && next.length >= total) {
          setFinished(true);
        } else if (!finished) {
          setProblem(generateProblem(pickRandomMode()));
        }
      } else if (mode === "WEAKNESS") {
        setProblem(generateProblem(pickWeaknessMode(byMode)));
      } else if (isReviewMode(mode)) {
        const m = pickReviewMode(log, byMode, Date.now());
        setProblem(m ? generateProblem(m) : null);
      } else {
        setProblem(generateProblem(mode));
      }
    },
    [
      anyExam,
      countExam,
      total,
      finished,
      mode,
      byMode,
      log,
      problem,
      results,
      getActiveSeconds,
      onRecord,
    ],
  );

  // ---- 復習対象なし ----
  if (isReviewMode(mode) && problem === null) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
        <header className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-200 px-3 py-2 text-lg dark:border-slate-700"
            aria-label="ホームへ戻る"
          >
            ←
          </button>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-50">
            復習
          </div>
        </header>
        <div className="mt-16 rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800/60">
          <div className="mb-2 text-4xl">🎉</div>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-50">
            復習対象なし
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            直近14日以内に「間違い」「時間超過」の問題はありません。
          </p>
        </div>
        <div className="mt-8">
          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-2xl bg-sky-600 py-4 text-xl font-bold text-white active:bg-sky-700"
          >
            ホームへ戻る
          </button>
        </div>
      </div>
    );
  }

  // ---- 模試・本試験の結果画面 ----
  if (anyExam && finished) {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = results.length ? correctCount / results.length : 0;
    const avgSec = results.length
      ? results.reduce((a, r) => a + r.seconds, 0) / results.length
      : 0;
    const perMode: Record<string, { a: number; c: number }> = {};
    results.forEach((r) => {
      const m = perMode[r.mode] ?? { a: 0, c: 0 };
      m.a += 1;
      if (r.correct) m.c += 1;
      perMode[r.mode] = m;
    });

    const resultTitle = timedExam
      ? `本試験 ${examMinutes(mode)}分 結果`
      : `模試結果（${total}問）`;

    return (
      <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
        <h1 className="mb-5 text-2xl font-bold text-slate-900 dark:text-slate-50">
          {resultTitle}
        </h1>
        <section className="mb-6 rounded-3xl bg-slate-900 p-6 text-white dark:bg-slate-800/80">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>問題数</span>
            <span className="font-mono tabular-nums">{results.length}</span>
          </div>
          <div className="mt-3 text-sm text-slate-400">正答数</div>
          <div className="font-mono text-5xl font-bold tabular-nums">
            {correctCount} / {results.length}
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
            <span>正答率</span>
            <span className="font-mono tabular-nums">
              {(accuracy * 100).toFixed(1)}%
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm text-slate-300">
            <span>平均時間</span>
            <span className="font-mono tabular-nums">
              {formatDuration(avgSec)} / 問
            </span>
          </div>
        </section>

        <h2 className="mb-2 px-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          モード別正答率
        </h2>
        <div className="space-y-2">
          {Object.entries(perMode).map(([m, s]) => (
            <div
              key={m}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <div className="flex flex-col">
                <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
                  {m}
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {titleOf(m)}
                </span>
              </div>
              <span className="ml-auto font-mono text-sm tabular-nums text-slate-700 dark:text-slate-200">
                {((s.c / s.a) * 100).toFixed(0)}%（{s.c}/{s.a}）
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-2xl bg-sky-600 py-4 text-xl font-bold text-white active:bg-sky-700"
          >
            ホームへ戻る
          </button>
        </div>
      </div>
    );
  }

  if (!problem) return null;

  // ---- 出題画面 ----
  const headerTitle = timedExam
    ? `本試験 ${examMinutes(mode)}分`
    : countExam
      ? `模試 ${total}問`
      : mode === "WEAKNESS"
        ? "弱点出題"
        : isReviewMode(mode)
          ? "復習"
          : titleOf(mode);
  const headerSub = anyExam
    ? `${timedExam ? `${results.length}問目` : `問 ${results.length + 1} / ${total}`} ・ ${titleOf(problem.category)}`
    : mode === "WEAKNESS" || isReviewMode(mode)
      ? titleOf(problem.category)
      : mode;

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-28 pt-6">
      <header className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-slate-200 px-3 py-2 text-lg dark:border-slate-700"
          aria-label="ホームへ戻る"
        >
          ←
        </button>
        <div className="min-w-0">
          <div className="font-mono text-xs text-sky-600 dark:text-sky-400">
            {headerSub}
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {headerTitle}
          </div>
        </div>
        {timedExam && (
          <div className="ml-auto flex items-center gap-2">
            <span
              className={
                "font-mono text-xl font-bold tabular-nums " +
                (remaining <= 60
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-900 dark:text-slate-50")
              }
            >
              {mmss(remaining)}
            </span>
            <button
              type="button"
              onClick={() => setFinished(true)}
              className="rounded-lg border border-rose-300 px-2 py-1 text-xs font-bold text-rose-600 dark:border-rose-800 dark:text-rose-400"
            >
              終了
            </button>
          </div>
        )}
      </header>

      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="mb-2 text-sm font-semibold text-slate-400">問題</div>
        <pre className="whitespace-pre-wrap break-words font-mono text-xl leading-relaxed tabular-nums text-slate-900 dark:text-slate-50">
          {problem.question}
        </pre>
      </section>

      <div key={problem.id} className="space-y-3">
        <AccordionItem title="解答を見る">
          <pre className="mb-4 whitespace-pre-wrap break-words font-mono text-xl leading-relaxed tabular-nums text-slate-900 dark:text-slate-50">
            {problem.answer}
          </pre>
          <div className="mb-2 text-sm font-semibold text-slate-400">解説</div>
          <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed tabular-nums text-slate-600 dark:text-slate-300">
            {problem.explanation}
          </pre>
        </AccordionItem>

        <AccordionItem title="電卓操作を見る">
          <div className="flex flex-wrap gap-2">
            {problem.calculatorSteps.map((label, i) => (
              <span
                key={i}
                className="inline-flex min-w-[3rem] items-center justify-center rounded-lg bg-slate-100 px-3 py-2 font-mono text-lg tabular-nums text-slate-700 dark:bg-slate-700 dark:text-slate-200"
              >
                {label}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            fx-JP500 を前提とした操作です。
          </p>
        </AccordionItem>

        <AccordionItem title="電卓操作を再生">
          <CalculatorReplay
            steps={problem.calculatorSteps}
            blocks={problem.calculatorBlocks}
          />
        </AccordionItem>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/90 p-4 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-md gap-3">
          <button
            type="button"
            onClick={() => grade(false)}
            className="flex-1 rounded-2xl bg-rose-600 py-4 text-lg font-bold text-white active:bg-rose-700"
          >
            ✗ 不正解
          </button>
          <button
            type="button"
            onClick={() => grade(true)}
            className="flex-1 rounded-2xl bg-emerald-600 py-4 text-lg font-bold text-white active:bg-emerald-700"
          >
            ✓ 正解
          </button>
        </div>
      </div>
    </div>
  );
}
