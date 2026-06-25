// アプリ全体で共有する「問題」のデータ型。
// 問題生成ロジック(lib)も、画面(pages/components)も、必ずこの型を通してやり取りする。

/**
 * 電卓操作の「ブロック」。
 * 例: T701 で 1辺ぶんの計算（P1→P2）をひとまとまりにする。
 */
export type CalcBlock = {
  /** ブロックの見出し（例: "Step1  P1→P2"） */
  label: string;
  /** このブロックで押すボタン列 */
  steps: string[];
};

export type Problem = {
  /** 一意なID(再生成のたびに変わる) */
  id: string;
  /** カテゴリコード（例: "T201"） */
  category: string;
  /** 問題文（複数行可。\n で改行） */
  question: string;
  /** 解答（複数行可） */
  answer: string;
  /** 解説（①公式 ②代入 ③途中計算 ④答え の形式） */
  explanation: string;
  /** fx-JP500 の電卓操作を1ボタン1要素で表したもの（全体再生用の全手順） */
  calculatorSteps: string[];
  /**
   * 任意。ブロック単位表示用の区切り。
   * 設定されていればブロック単位表示を優先する（T701 など）。
   * 無ければ従来どおり全体再生のみ。
   */
  calculatorBlocks?: CalcBlock[];
};
