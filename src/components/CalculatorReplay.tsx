import { useEffect, useRef, useState } from "react";
import type { CalcBlock } from "../types/problem";
import { cn } from "../lib/utils";

type Speed = 0.5 | 1 | 2;

type Props = {
  /** 電卓のボタン列（全体再生用の全手順） */
  steps: string[];
  /** 任意。ブロック単位表示用の区切り。あればブロック表示を初期表示にする。 */
  blocks?: CalcBlock[];
};

// 1ボタンあたりの基準間隔（ミリ秒）。速度倍率で割る。
const BASE_INTERVAL_MS = 700;

/**
 * ボタン列を1つずつ進めて再生する小さな仕組み。
 * index = -1 はまだどのボタンも押していない状態。
 */
function useStepPlayer(length: number, speed: Speed) {
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    if (index >= length - 1) {
      setPlaying(false);
      return;
    }
    const delay = BASE_INTERVAL_MS / speed;
    timerRef.current = window.setTimeout(() => setIndex((i) => i + 1), delay);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [playing, index, speed, length]);

  function play() {
    if (index >= length - 1) setIndex(-1);
    setPlaying(true);
  }
  function pause() {
    setPlaying(false);
  }
  function reset() {
    setPlaying(false);
    setIndex(-1);
  }

  return { index, playing, play, pause, reset };
}

/** ボタン列の見た目（現在=強調 / 過去=薄く / 未来=通常） */
function KeystrokeButtons({
  steps,
  currentIndex,
}: {
  steps: string[];
  currentIndex: number;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {steps.map((label, i) => {
        const isCurrent = i === currentIndex;
        const isPast = i < currentIndex;
        return (
          <span
            key={i}
            className={cn(
              "inline-flex min-w-[3rem] items-center justify-center rounded-lg px-3 py-2",
              "font-mono text-lg tabular-nums transition-all duration-150",
              isCurrent &&
                "scale-110 bg-sky-500 text-white shadow-lg shadow-sky-500/30",
              isPast &&
                "bg-slate-200 text-slate-400 dark:bg-slate-700/50 dark:text-slate-500",
              !isCurrent &&
                !isPast &&
                "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
            )}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

/** 小さめの再生／停止／最初から ボタン */
function PlaybackControls({
  playing,
  onPlay,
  onPause,
  onReset,
  size = "lg",
}: {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  size?: "lg" | "sm";
}) {
  const pad = size === "lg" ? "px-5 py-3 text-lg" : "px-3 py-2 text-base";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!playing ? (
        <button
          type="button"
          onClick={onPlay}
          className={cn(
            "rounded-xl bg-sky-600 font-semibold text-white active:bg-sky-700",
            pad,
          )}
        >
          ▶ 再生
        </button>
      ) : (
        <button
          type="button"
          onClick={onPause}
          className={cn(
            "rounded-xl bg-amber-500 font-semibold text-white active:bg-amber-600",
            pad,
          )}
        >
          ⏸ 一時停止
        </button>
      )}
      <button
        type="button"
        onClick={onReset}
        className={cn(
          "rounded-xl bg-slate-200 font-semibold text-slate-700 active:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:active:bg-slate-600",
          pad,
        )}
      >
        ↺ 最初から
      </button>
    </div>
  );
}

/** 1ブロックの表示＋そのブロックだけの再生 */
function CalcBlockRow({
  label,
  steps,
  speed,
}: {
  label: string;
  steps: string[];
  speed: Speed;
}) {
  const player = useStepPlayer(steps.length, speed);
  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <div className="mb-2 font-mono text-sm font-semibold text-sky-600 dark:text-sky-400">
        {label}
      </div>
      <div className="mb-3">
        <KeystrokeButtons steps={steps} currentIndex={player.index} />
      </div>
      <PlaybackControls
        playing={player.playing}
        onPlay={player.play}
        onPause={player.pause}
        onReset={player.reset}
        size="sm"
      />
    </div>
  );
}

/** 全手順をまとめて再生 */
function FullReplay({ steps, speed }: { steps: string[]; speed: Speed }) {
  const player = useStepPlayer(steps.length, speed);
  return (
    <div className="space-y-4">
      <KeystrokeButtons steps={steps} currentIndex={player.index} />
      <PlaybackControls
        playing={player.playing}
        onPlay={player.play}
        onPause={player.pause}
        onReset={player.reset}
        size="lg"
      />
    </div>
  );
}

/**
 * fx-JP500 の操作再生。
 * - blocks があるとき：初期表示は「ブロック単位」。各 Step を個別に再生できる。
 *   切り替えで「全体再生」も使える。
 * - blocks が無いとき：従来どおり全体再生のみ。
 * - 速度 0.5x / 1x / 2x を共通で切り替え。
 */
export function CalculatorReplay({ steps, blocks }: Props) {
  const hasBlocks = !!blocks && blocks.length > 0;
  const [mode, setMode] = useState<"blocks" | "full">(
    hasBlocks ? "blocks" : "full",
  );
  const [speed, setSpeed] = useState<Speed>(1);

  return (
    <div className="space-y-4">
      {/* 上部コントロール：表示切替（blocksがあるときのみ）＋ 速度 */}
      <div className="flex flex-wrap items-center gap-2">
        {hasBlocks && (
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-700/60">
            <button
              type="button"
              onClick={() => setMode("blocks")}
              className={cn(
                "rounded-lg px-3 py-2 text-base font-semibold",
                mode === "blocks"
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              ブロック単位
            </button>
            <button
              type="button"
              onClick={() => setMode("full")}
              className={cn(
                "rounded-lg px-3 py-2 text-base font-semibold",
                mode === "full"
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              全体再生
            </button>
          </div>
        )}

        {/* 速度 */}
        <div className="ml-auto flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-700/60">
          {([0.5, 1, 2] as Speed[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={cn(
                "rounded-lg px-3 py-2 text-base font-semibold tabular-nums",
                speed === s
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      {/* 本体 */}
      {hasBlocks && mode === "blocks" ? (
        <div className="space-y-2">
          {blocks!.map((b, i) => (
            <CalcBlockRow
              key={i}
              label={b.label}
              steps={b.steps}
              speed={speed}
            />
          ))}
        </div>
      ) : (
        <FullReplay steps={steps} speed={speed} />
      )}
    </div>
  );
}
