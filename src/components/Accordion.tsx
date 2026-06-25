import { type ReactNode, useId, useState } from "react";
import { cn } from "../lib/utils";

type AccordionItemProps = {
  /** 見出し（▶ ボタンに表示される文言） */
  title: string;
  /** 中身 */
  children: ReactNode;
  /** 既定で開くか（MVP仕様では常に false） */
  defaultOpen?: boolean;
  className?: string;
};

/**
 * 1つの折りたたみ項目。
 * 仕様上、初期状態は必ず閉じている（解答・電卓操作を最初から見せない）。
 *
 * アクセシビリティ:
 * - ボタンに aria-expanded（開閉状態）と aria-controls（中身のid）を付与
 * - <button> なので Enter / Space キーで操作可能（ネイティブ挙動）
 * - キーボードフォーカス時にリングを表示
 */
export function AccordionItem({
  title,
  children,
  defaultOpen = false,
  className,
}: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const headerId = useId();

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700",
        "bg-white dark:bg-slate-800/60",
        className,
      )}
    >
      <button
        type="button"
        id={headerId}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          "flex w-full items-center gap-3 px-5 py-4 text-left",
          "text-lg font-semibold",
          "text-slate-800 dark:text-slate-100",
          "active:bg-slate-100 dark:active:bg-slate-700/60",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-inset",
        )}
      >
        <span
          className={cn(
            "inline-block transition-transform duration-200",
            open ? "rotate-90" : "rotate-0",
          )}
          aria-hidden="true"
        >
          ▶
        </span>
        <span className="flex-1">{title}</span>
      </button>

      {/*
        中身。閉じているときは hidden 属性で隠す（DOMには残し、
        aria-controls の参照先を常に存在させる）。
      */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        hidden={!open}
        className="border-t border-slate-200 px-5 py-4 dark:border-slate-700"
      >
        {children}
      </div>
    </div>
  );
}
