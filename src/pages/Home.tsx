import type { Stats } from "../lib/storage";
import { TRAINING_MODES } from "../lib/problemGenerator";
import { SPECIAL_MODES } from "../lib/modeSelection";
import { cn, formatDuration } from "../lib/utils";

type Props = {
  stats: Stats;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onSelectMode: (modeId: string) => void;
  onOpenAnalysis: () => void;
  onResetStats: () => void;
};

export function Home({
  stats,
  theme,
  onToggleTheme,
  onSelectMode,
  onOpenAnalysis,
  onResetStats,
}: Props) {
  return (
    <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
      {/* ヘッダー */}
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-50">
            座標・面積
            <br />
            身体化トレーナー
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            土地家屋調査士試験 / 反復で処理速度を上げる
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="表示モードを切り替え"
          className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xl dark:border-slate-700"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </header>

      {/* 記録サマリー */}
      <section className="mb-6 rounded-3xl bg-slate-900 p-6 text-white dark:bg-slate-800/80">
        <div className="text-sm uppercase tracking-wider text-slate-400">
          総演習回数
        </div>
        <div className="mt-1 font-mono text-6xl font-bold tabular-nums">
          {stats.totalCount}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
          <span>総演習時間</span>
          <span className="font-mono tabular-nums">
            {formatDuration(stats.activeSeconds)}
          </span>
        </div>
      </section>

      {/* 弱点分析へ */}
      <button
        type="button"
        onClick={onOpenAnalysis}
        className="mb-8 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left active:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:active:bg-slate-700/60"
      >
        <span className="text-2xl">📊</span>
        <div className="flex flex-col">
          <span className="text-base font-bold text-slate-900 dark:text-slate-50">
            弱点分析
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            正答率・苦手・平均時間ランキング（全期間）
          </span>
        </div>
        <span className="ml-auto text-2xl text-slate-300 dark:text-slate-600">
          ▶
        </span>
      </button>

      {/* 出題最適化・模試 */}
      <section className="mb-8 space-y-3">
        <h2 className="px-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          出題最適化・模試
        </h2>
        {SPECIAL_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            className={cn(
              "flex w-full items-center gap-4 rounded-2xl p-5 text-left",
              "border border-sky-200 bg-sky-50 active:bg-sky-100",
              "dark:border-sky-900/60 dark:bg-sky-900/20 dark:active:bg-sky-900/40",
            )}
          >
            <div className="flex flex-col">
              <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
                {m.id}
              </span>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {m.title}
              </span>
              <span className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {m.subtitle}
              </span>
            </div>
            <span className="ml-auto text-2xl text-slate-300 dark:text-slate-600">
              ▶
            </span>
          </button>
        ))}
      </section>

      {/* モード選択 */}
      <section className="space-y-3">
        <h2 className="px-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          トレーニングを選ぶ
        </h2>
        {TRAINING_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            className={cn(
              "flex w-full items-center gap-4 rounded-2xl p-5 text-left",
              "border border-slate-200 bg-white active:bg-slate-50",
              "dark:border-slate-700 dark:bg-slate-800/60 dark:active:bg-slate-700/60",
            )}
          >
            <div className="flex flex-col">
              <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
                {m.id}
              </span>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {m.title}
              </span>
              <span className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {m.subtitle}
              </span>
            </div>
            <span className="ml-auto text-2xl text-slate-300 dark:text-slate-600">
              ▶
            </span>
            <span className="ml-1 font-mono text-sm tabular-nums text-slate-400">
              {stats.byCategory[m.id] ?? 0}
            </span>
          </button>
        ))}
      </section>

      {/* 記録リセット */}
      {stats.totalCount > 0 && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => {
              if (window.confirm("学習記録をすべて消します。よろしいですか？")) {
                onResetStats();
              }
            }}
            className="text-sm text-slate-400 underline underline-offset-4"
          >
            記録をリセット
          </button>
        </div>
      )}
    </div>
  );
}
