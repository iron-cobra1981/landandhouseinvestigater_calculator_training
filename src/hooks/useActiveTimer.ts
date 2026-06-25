import { useCallback, useEffect, useRef } from "react";

/**
 * 「実アクティブ時間」を計測するフック。
 *
 * - タブが見えていて、かつウィンドウにフォーカスがあるときだけ計測する。
 * - blur / visibilitychange(hidden) で一時停止。
 * - focus / visibilitychange(visible) で再開。
 * - 離席（別タブ・別アプリ）の時間は含めない。
 *
 * 再レンダリングを起こさないよう ref で管理する。
 * - getActiveSeconds(): 現時点までの累計アクティブ秒数
 * - reset(): 0 にして計測し直す
 */
export function useActiveTimer() {
  // これまでに溜めたアクティブ時間（ミリ秒）
  const accumulatedMs = useRef(0);
  // 現在計測中なら「計測を始めた時刻」、停止中なら null
  const runningSince = useRef<number | null>(null);

  const isForeground = useCallback((): boolean => {
    const visible =
      typeof document === "undefined" ||
      document.visibilityState === "visible";
    const focused =
      typeof document === "undefined" || document.hasFocus();
    return visible && focused;
  }, []);

  // 計測を止めて、経過分を accumulated に足す
  const pause = useCallback(() => {
    if (runningSince.current !== null) {
      accumulatedMs.current += Date.now() - runningSince.current;
      runningSince.current = null;
    }
  }, []);

  // 計測を再開する（前面にいるときだけ）
  const resume = useCallback(() => {
    if (runningSince.current === null && isForeground()) {
      runningSince.current = Date.now();
    }
  }, [isForeground]);

  useEffect(() => {
    // 初期状態：前面なら計測開始
    resume();

    const onVisibility = () => {
      if (document.visibilityState === "visible") resume();
      else pause();
    };
    const onBlur = () => pause();
    const onFocus = () => resume();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);

    return () => {
      // 後片付け時に計測中ぶんを確定させておく
      pause();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [pause, resume]);

  const getActiveSeconds = useCallback((): number => {
    const running =
      runningSince.current !== null ? Date.now() - runningSince.current : 0;
    return (accumulatedMs.current + running) / 1000;
  }, []);

  const reset = useCallback(() => {
    accumulatedMs.current = 0;
    runningSince.current = isForeground() ? Date.now() : null;
  }, [isForeground]);

  return { getActiveSeconds, reset };
}
