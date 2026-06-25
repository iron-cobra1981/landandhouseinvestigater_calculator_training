import {
  type Stats,
  type AttemptLog,
  type ExamHistory,
  modeRankings,
  type ModeRanking,
} from "../lib/storage";
import { reviewTargetCount, accuracyWithinDays } from "../lib/review";
import { TRAINING_MODES } from "../lib/problemGenerator";
import { formatDuration } from "../lib/utils";

type Props = {
  stats: Stats;
  log: AttemptLog[];
  examHistory: ExamHistory[];
  onBack: () => void;
};

function titleOf(mode: string): string {
  return TRAINING_MODES.find((m) => m.id === mode)?.title ?? mode;
}

function RankList({
  heading,
  rows,
  render,
}: {
  heading: string;
  rows: ModeRanking[];
  render: (r: ModeRanking) => string;
}) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 px-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
        {heading}
      </h2>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div
            key={r.mode}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/60"
          >
            <span className="w-6 text-center font-mono text-sm text-slate-400">
              {i + 1}
            </span>
            <div className="flex flex-col">
              <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
                {r.mode}
              </span>
              <span className="text-base font-bold text-slate-900 dark:text-slate-50">
                {titleOf(r.mode)}
              </span>
            </div>
            <span className="ml-auto font-mono text-sm tabular-nums text-slate-700 dark:text-slate-200">
              {render(r)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Analysis({ stats, log, examHistory, onBack }: Props) {
  const recentExams = [...examHistory].sort((a, b) => b.ts - a.ts).slice(0, 10);
  const rankings = modeRankings(stats);
  const now = Date.now();
  const reviewCount = reviewTargetCount(log, stats.byMode, now);
  const acc7 = accuracyWithinDays(log, 7, now);
  const acc30 = accuracyWithinDays(log, 30, now);

  const byAccuracyDesc = [...rankings].sort((a, b) => b.accuracy - a.accuracy);
  const byWeakness = [...rankings].sort((a, b) => a.accuracy - b.accuracy);
  const byTimeDesc = [...rankings].sort((a, b) => b.avgSeconds - a.avgSeconds);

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
          弱点分析（全期間）
        </div>
      </header>

      {/* 復習・直近正答率サマリー */}
      <section className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">復習対象</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {reviewCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">7日正答率</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {acc7.total ? `${(acc7.accuracy * 100).toFixed(0)}%` : "—"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">30日正答率</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {acc30.total ? `${(acc30.accuracy * 100).toFixed(0)}%` : "—"}
          </div>
        </div>
      </section>

      {rankings.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
          まだ記録がありません。演習して「正解／不正解」を記録すると、
          ここにランキングが表示されます。
        </p>
      ) : (
        <>
          <RankList
            heading="正答率ランキング"
            rows={byAccuracyDesc}
            render={(r) =>
              `${(r.accuracy * 100).toFixed(1)}%（${r.correct}/${r.attempts}）`
            }
          />
          <RankList
            heading="苦手ランキング（正答率の低い順）"
            rows={byWeakness}
            render={(r) =>
              `${(r.accuracy * 100).toFixed(1)}%（${r.correct}/${r.attempts}）`
            }
          />
          <RankList
            heading="平均時間ランキング（遅い順）"
            rows={byTimeDesc}
            render={(r) => `${formatDuration(r.avgSeconds)} / 問`}
          />
        </>
      )}
      {/* 模試履歴（最新10件） */}
      {recentExams.length > 0 && (
        <section className="mt-2">
          <h2 className="mb-2 px-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            模試履歴（最新10件）
          </h2>
          <div className="space-y-2">
            {recentExams.map((e, i) => (
              <div
                key={`${e.ts}-${i}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {new Date(e.ts).toLocaleString("ja-JP", {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {e.minutes}分 ・ {e.count}問
                  </span>
                </div>
                <span className="ml-auto font-mono text-sm tabular-nums text-slate-700 dark:text-slate-200">
                  {(e.accuracy * 100).toFixed(0)}%（{e.correct}/{e.count}）
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
