import type { Problem } from "../types/problem";
import { fmt2, rand2, randInt, round2, uid } from "./utils";

// ============================================================
// トレーニングモードの一覧（画面側はこの配列を読むだけ）
// 将来モードを追加するときは、ここに1行足して下の switch に分岐を追加する。
// ============================================================
export type TrainingMode = {
  id: string;
  /** カテゴリの短い名前 */
  title: string;
  /** 1行説明 */
  subtitle: string;
};

export const TRAINING_MODES: TrainingMode[] = [
  { id: "T201", title: "ΔX・ΔY", subtitle: "距離Lと方向角θから ΔX・ΔY を求める" },
  { id: "T202", title: "2点間距離", subtitle: "2つの座標から距離を求める" },
  { id: "T404", title: "辺長計算", subtitle: "ΔX・ΔY から辺長を求める" },
  { id: "T701", title: "座標面積", subtitle: "多角形の座標から面積を求める（座標法）" },
  { id: "T801", title: "交点計算", subtitle: "直線ABとCDの交点P(X,Y)を求める" },
  { id: "T301", title: "複素数加算", subtitle: "(a+bi)+(c+di) を求める" },
  { id: "T302", title: "複素数減算", subtitle: "(a+bi)−(c+di) を求める" },
  { id: "T305", title: "複素数絶対値", subtitle: "|a+bi| を求める" },
  { id: "T306", title: "複素数間距離", subtitle: "2つの複素数間の距離 |z1−z2|" },
  { id: "T501", title: "緯距経距計算", subtitle: "方位角と距離から緯距ΔX・経距ΔYを求める" },
  { id: "T502", title: "座標計算", subtitle: "起点と各レグから各点の座標を求める" },
  { id: "T503", title: "閉合差計算", subtitle: "閉合トラバースの EX・EY・E・閉合比を求める" },
  { id: "T504", title: "方位角計算", subtitle: "既知方位角と夾角から次辺の方位角を求める" },
  { id: "T507", title: "座標面積法", subtitle: "座標の求積表（倍面積）から面積を求める" },
  { id: "T505", title: "面積逆算", subtitle: "面積と幅から高さを求める" },
  { id: "T506", title: "三斜求積", subtitle: "3辺a,b,cから面積を求める（ヘロン）" },
  { id: "T601", title: "ヘロン面積", subtitle: "3辺から面積（計算練習・広レンジ）" },
  { id: "T602", title: "二辺夾角面積", subtitle: "2辺と夾角から面積 ½ab sinC" },
  { id: "T603", title: "台形面積", subtitle: "上底・下底・高さから台形の面積" },
  { id: "T508", title: "三角形面積逆算", subtitle: "面積と底辺から高さを求める" },
  { id: "T509", title: "求積表逆算", subtitle: "倍面積2Aから面積Aを求める" },
  { id: "T510", title: "倍面積計算", subtitle: "求積表各項の和から倍面積2Aを求める" },
];

// ============================================================
// 公開関数：モードを渡すと1問返す
// ※ 必ず export すること
// ============================================================
export function generateProblem(mode: string): Problem {
  switch (mode) {
    case "T201":
      return generateT201();
    case "T202":
      return generateT202();
    case "T404":
      return generateT404();
    case "T701":
      return generateT701();
    case "T801":
      return generateT801();
    case "T301":
      return generateT301();
    case "T302":
      return generateT302();
    case "T305":
      return generateT305();
    case "T306":
      return generateT306();
    case "T501":
      return generateT501();
    case "T502":
      return generateT502();
    case "T503":
      return generateT503();
    case "T504":
      return generateT504();
    case "T507":
      return generateT507();
    case "T505":
      return generateT505();
    case "T506":
      return generateT506();
    case "T601":
      return generateT601();
    case "T602":
      return generateT602();
    case "T603":
      return generateT603();
    case "T508":
      return generateT508();
    case "T509":
      return generateT509();
    case "T510":
      return generateT510();
    default:
      // 未知のモードでも落ちないように T201 にフォールバック
      return generateT201();
  }
}

// ------------------------------------------------------------
// T201: ΔX・ΔY
//   L = 10.00〜300.00 / θ = 0〜359°
//   ΔX = L × cosθ, ΔY = L × sinθ
// ------------------------------------------------------------
function generateT201(): Problem {
  const L = rand2(10, 300);
  const theta = rand2(0, 359);
  const rad = (theta * Math.PI) / 180;

  const dx = round2(L * Math.cos(rad));
  const dy = round2(L * Math.sin(rad));

  const question =
    `距離 L = ${fmt2(L)} m\n` +
    `方向角 θ = ${fmt2(theta)}°\n\n` +
    `ΔX と ΔY を求めよ。`;

  const answer = `ΔX = ${fmt2(dx)} m\nΔY = ${fmt2(dy)} m`;

  const explanation =
    `① 使用公式\n` +
    `   ΔX = L × cosθ\n` +
    `   ΔY = L × sinθ\n\n` +
    `② 数値代入\n` +
    `   ΔX = ${fmt2(L)} × cos(${fmt2(theta)}°)\n` +
    `   ΔY = ${fmt2(L)} × sin(${fmt2(theta)}°)\n\n` +
    `③ 途中計算\n` +
    `   cos(${fmt2(theta)}°) = ${(Math.cos(rad)).toFixed(6)}\n` +
    `   sin(${fmt2(theta)}°) = ${(Math.sin(rad)).toFixed(6)}\n\n` +
    `④ 最終答え（小数第3位を四捨五入）\n` +
    `   ΔX = ${fmt2(dx)} m\n` +
    `   ΔY = ${fmt2(dy)} m`;

  const calculatorSteps = [
    fmt2(L), "×", "cos", fmt2(theta), "=", fmt2(dx),
    "AC",
    fmt2(L), "×", "sin", fmt2(theta), "=", fmt2(dy),
  ];

  return {
    id: `T201-${uid()}`,
    category: "T201",
    question,
    answer,
    explanation,
    calculatorSteps,
  };
}

// ------------------------------------------------------------
// T202: 2点間距離
//   座標 -500.00〜500.00
//   距離 = √((x2-x1)² + (y2-y1)²)
// ------------------------------------------------------------
function generateT202(): Problem {
  const x1 = rand2(-500, 500);
  const y1 = rand2(-500, 500);
  const x2 = rand2(-500, 500);
  const y2 = rand2(-500, 500);

  const ddx = round2(x2 - x1);
  const ddy = round2(y2 - y1);
  const dist = round2(Math.hypot(ddx, ddy));

  const question =
    `A (${fmt2(x1)}, ${fmt2(y1)})\n` +
    `B (${fmt2(x2)}, ${fmt2(y2)})\n\n` +
    `2点 A・B 間の距離を求めよ。`;

  const answer = `距離 = ${fmt2(dist)} m`;

  const explanation =
    `① 使用公式\n` +
    `   距離 = √( (x2−x1)² + (y2−y1)² )\n\n` +
    `② 数値代入\n` +
    `   = √( (${fmt2(x2)}−${fmt2(x1)})² + (${fmt2(y2)}−${fmt2(y1)})² )\n\n` +
    `③ 途中計算\n` +
    `   ΔX = ${fmt2(ddx)}\n` +
    `   ΔY = ${fmt2(ddy)}\n` +
    `   = √( ${fmt2(ddx)}² + ${fmt2(ddy)}² )\n\n` +
    `④ 最終答え\n` +
    `   距離 = ${fmt2(dist)} m`;

  const calculatorSteps = [
    "√", "(",
    "(", fmt2(x2), "−", fmt2(x1), ")", "x²",
    "+",
    "(", fmt2(y2), "−", fmt2(y1), ")", "x²",
    ")", "=", fmt2(dist),
  ];

  return {
    id: `T202-${uid()}`,
    category: "T202",
    question,
    answer,
    explanation,
    calculatorSteps,
  };
}

// ------------------------------------------------------------
// T404: 辺長計算
//   ΔX・ΔY から辺長 = √(ΔX² + ΔY²)
// ------------------------------------------------------------
function generateT404(): Problem {
  let dx = rand2(-200, 200);
  let dy = rand2(-200, 200);
  // 両方ほぼ0になる極端な問題を避ける
  while (Math.hypot(dx, dy) < 5) {
    dx = rand2(-200, 200);
    dy = rand2(-200, 200);
  }

  const length = round2(Math.hypot(dx, dy));

  const question =
    `ΔX = ${fmt2(dx)} m\n` +
    `ΔY = ${fmt2(dy)} m\n\n` +
    `辺長を求めよ。`;

  const answer = `辺長 = ${fmt2(length)} m`;

  const explanation =
    `① 使用公式\n` +
    `   辺長 = √( ΔX² + ΔY² )\n\n` +
    `② 数値代入\n` +
    `   = √( ${fmt2(dx)}² + ${fmt2(dy)}² )\n\n` +
    `③ 途中計算\n` +
    `   ΔX² = ${round2(dx * dx).toFixed(2)}\n` +
    `   ΔY² = ${round2(dy * dy).toFixed(2)}\n\n` +
    `④ 最終答え\n` +
    `   辺長 = ${fmt2(length)} m`;

  const calculatorSteps = [
    "√", "(",
    fmt2(dx), "x²", "+", fmt2(dy), "x²",
    ")", "=", fmt2(length),
  ];

  return {
    id: `T404-${uid()}`,
    category: "T404",
    question,
    answer,
    explanation,
    calculatorSteps,
  };
}

// ------------------------------------------------------------
// T701: 座標面積（座標法 / ガウス面積公式 / Shoelace）
//   4〜10角形・単純多角形・自己交差なし・時計回り
//   面積 = |Σ(x_i·y_{i+1} − x_{i+1}·y_i)| / 2
// ------------------------------------------------------------
type Pt = { x: number; y: number };

/**
 * 中心まわりに角度順で頂点を配置することで、
 * 自己交差しない単純多角形を必ず生成する。
 */
function generateSimplePolygon(n: number): Pt[] {
  const cx = 50;
  const cy = 50;
  const rMin = 15;
  const rMax = 45;

  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    // 各頂点に角度の「枠」を割り当て、枠の中だけで揺らす
    // → 角度の順序が保たれるので必ず単純多角形になる
    const slot = (2 * Math.PI) / n;
    const jitter = (Math.random() - 0.5) * slot * 0.6;
    const angle = i * slot + jitter;
    const r = rMin + Math.random() * (rMax - rMin);
    pts.push({
      x: round2(cx + r * Math.cos(angle)),
      y: round2(cy + r * Math.sin(angle)),
    });
  }
  // 上記は反時計回り。時計回りにするため反転する。
  pts.reverse();
  return pts;
}

/** 座標法による面積（与えられた頂点順のまま計算し、絶対値をとる） */
function shoelaceArea(pts: Pt[]): { signed: number; area: number } {
  let s = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    s += a.x * b.y - b.x * a.y;
  }
  return { signed: s, area: Math.abs(s) / 2 };
}

function generateT701(): Problem {
  const n = randInt(4, 10);
  const pts = generateSimplePolygon(n);
  const { signed, area } = shoelaceArea(pts);
  const areaR = round2(area);

  const pointLines = pts
    .map((p, i) => `   P${i + 1} (${fmt2(p.x)}, ${fmt2(p.y)})`)
    .join("\n");

  const question =
    `次の ${n} 角形の各点座標が与えられている。\n\n` +
    `${pointLines}\n\n` +
    `この多角形の面積を求めよ。`;

  const answer = `面積 = ${fmt2(areaR)} ㎡`;

  // ② 数値代入：Σの中身を書き出す
  const terms = pts
    .map((p, i) => {
      const q = pts[(i + 1) % n];
      return `   (${fmt2(p.x)}×${fmt2(q.y)} − ${fmt2(q.x)}×${fmt2(p.y)})`;
    })
    .join("\n");

  const explanation =
    `① 使用公式（座標法 / ガウス面積公式）\n` +
    `   面積 = | Σ(x_i・y_{i+1} − x_{i+1}・y_i) | ÷ 2\n\n` +
    `② 数値代入\n` +
    `${terms}\n\n` +
    `③ 途中計算\n` +
    `   Σ = ${round2(signed).toFixed(2)}\n` +
    `   |Σ| ÷ 2 = ${round2(Math.abs(signed) / 2).toFixed(4)}\n\n` +
    `④ 最終答え（小数第3位を四捨五入）\n` +
    `   面積 = ${fmt2(areaR)} ㎡`;

  // 電卓操作：Abs( 各項の和 ) ÷ 2 （全体再生用の全手順）
  const steps: string[] = ["Abs", "("];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n];
    if (i > 0) steps.push("+");
    steps.push(fmt2(p.x), "×", fmt2(q.y), "−", fmt2(q.x), "×", fmt2(p.y));
  });
  steps.push(")", "÷", "2", "=", fmt2(areaR));

  // ブロック単位表示：1辺ぶん（P_i → P_{i+1}）の交差積を1ブロックにする
  const blocks = pts.map((p, i) => {
    const next = (i + 1) % n;
    const q = pts[next];
    return {
      label: `Step${i + 1}  P${i + 1}→P${next + 1}`,
      steps: [fmt2(p.x), "×", fmt2(q.y), "−", fmt2(q.x), "×", fmt2(p.y)],
    };
  });
  // 最後にまとめ（合計を2で割って絶対値）ブロックを追加
  blocks.push({
    label: `Step${n + 1}  合計 → |Σ| ÷ 2`,
    steps: ["Abs", "(", "Σ", ")", "÷", "2", "=", fmt2(areaR)],
  });

  return {
    id: `T701-${uid()}`,
    category: "T701",
    question,
    answer,
    explanation,
    calculatorSteps: steps,
    calculatorBlocks: blocks,
  };
}
// ------------------------------------------------------------
// T801: 交点計算（直線AB と 直線CD の交点 P(X, Y)）
//   座標: -100.00〜100.00 / 交点上限: |Px|,|Py| ≤ 300
//   denom = (x1−x2)(y3−y4) − (y1−y2)(x3−x4)
//   Px = [ (x1·y2−y1·x2)(x3−x4) − (x1−x2)(x3·y4−y3·x4) ] / denom
//   Py = [ (x1·y2−y1·x2)(y3−y4) − (y1−y2)(x3·y4−y3·x4) ] / denom
//   ※ A=B / C=D（長さ0の直線）は denom=0 となり自動的に除外される
// ------------------------------------------------------------
function generateT801(): Problem {
  // 平行（denom≈0）や交点が暴れる場合は作り直す（リジェクトサンプリング）
  for (;;) {
    const x1 = rand2(-100, 100);
    const y1 = rand2(-100, 100);
    const x2 = rand2(-100, 100);
    const y2 = rand2(-100, 100);
    const x3 = rand2(-100, 100);
    const y3 = rand2(-100, 100);
    const x4 = rand2(-100, 100);
    const y4 = rand2(-100, 100);

    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(denom) < 1) continue; // ほぼ平行は除外

    const k1 = x1 * y2 - y1 * x2; // 共通項1
    const k2 = x3 * y4 - y3 * x4; // 共通項2
    const numPx = k1 * (x3 - x4) - (x1 - x2) * k2;
    const numPy = k1 * (y3 - y4) - (y1 - y2) * k2;
    const px = numPx / denom;
    const py = numPy / denom;
    if (Math.abs(px) > 300 || Math.abs(py) > 300) continue; // 交点が遠すぎる場合は除外

    const X = round2(px);
    const Y = round2(py);

    const question =
      `直線AB：A(${fmt2(x1)}, ${fmt2(y1)})  B(${fmt2(x2)}, ${fmt2(y2)})\n` +
      `直線CD：C(${fmt2(x3)}, ${fmt2(y3)})  D(${fmt2(x4)}, ${fmt2(y4)})\n\n` +
      `直線AB と 直線CD の交点 P を求めよ。`;

    const answer = `P( ${fmt2(X)}, ${fmt2(Y)} )`;

    const explanation =
      `① 使用公式\n` +
      `   denom = (x1−x2)(y3−y4) − (y1−y2)(x3−x4)\n` +
      `   Px = [ (x1·y2−y1·x2)(x3−x4) − (x1−x2)(x3·y4−y3·x4) ] ÷ denom\n` +
      `   Py = [ (x1·y2−y1·x2)(y3−y4) − (y1−y2)(x3·y4−y3·x4) ] ÷ denom\n\n` +
      `② 数値代入\n` +
      `   denom = (${fmt2(x1)}−${fmt2(x2)})(${fmt2(y3)}−${fmt2(y4)}) − (${fmt2(y1)}−${fmt2(y2)})(${fmt2(x3)}−${fmt2(x4)})\n\n` +
      `③ 途中計算\n` +
      `   denom = ${fmt2(denom)}\n` +
      `   Px分子 = ${fmt2(numPx)}\n` +
      `   Py分子 = ${fmt2(numPy)}\n\n` +
      `④ 最終答え（小数第3位を四捨五入）\n` +
      `   P( ${fmt2(X)}, ${fmt2(Y)} )`;

    // 電卓操作：受験生が途中計算を追えるよう5ブロックに分割
    const blocks = [
      {
        label: "Step1  分母 denom",
        steps: [
          "(", fmt2(x1), "−", fmt2(x2), ")", "×", "(", fmt2(y3), "−", fmt2(y4), ")",
          "−",
          "(", fmt2(y1), "−", fmt2(y2), ")", "×", "(", fmt2(x3), "−", fmt2(x4), ")",
          "=", fmt2(denom),
        ],
      },
      {
        label: "Step2  Px分子",
        steps: [
          "(", fmt2(x1), "×", fmt2(y2), "−", fmt2(y1), "×", fmt2(x2), ")",
          "×", "(", fmt2(x3), "−", fmt2(x4), ")",
          "−",
          "(", fmt2(x1), "−", fmt2(x2), ")",
          "×", "(", fmt2(x3), "×", fmt2(y4), "−", fmt2(y3), "×", fmt2(x4), ")",
          "=", fmt2(numPx),
        ],
      },
      {
        label: "Step3  Px完成",
        steps: [fmt2(numPx), "÷", fmt2(denom), "=", fmt2(X)],
      },
      {
        label: "Step4  Py分子",
        steps: [
          "(", fmt2(x1), "×", fmt2(y2), "−", fmt2(y1), "×", fmt2(x2), ")",
          "×", "(", fmt2(y3), "−", fmt2(y4), ")",
          "−",
          "(", fmt2(y1), "−", fmt2(y2), ")",
          "×", "(", fmt2(x3), "×", fmt2(y4), "−", fmt2(y3), "×", fmt2(x4), ")",
          "=", fmt2(numPy),
        ],
      },
      {
        label: "Step5  Py完成",
        steps: [fmt2(numPy), "÷", fmt2(denom), "=", fmt2(Y)],
      },
    ];

    // 全体再生用：各ブロックを AC で区切ってつなげる
    const steps: string[] = [];
    blocks.forEach((b, i) => {
      if (i > 0) steps.push("AC");
      steps.push(...b.steps);
    });

    return {
      id: `T801-${uid()}`,
      category: "T801",
      question,
      answer,
      explanation,
      calculatorSteps: steps,
      calculatorBlocks: blocks,
    };
  }
}
// ============================================================
// Phase1 複素数（z = a + bi）  T301 / T302 / T305 / T306
//   実部・虚部の範囲: -50.00 〜 50.00
//   fx-JP500 CMPLXモード前提（虚数単位 i は ENGキー）
// ============================================================

/**
 * 複素数を「a.aa + b.bbi」または「a.aa - b.bbi」の形に整形する符号整形関数。
 * 「+ -」のような符号の混在を出さない（虚部は符号で分け、絶対値で表示）。
 */
function formatComplex(re: number, im: number): string {
  const i = round2(im);
  const sign = i < 0 ? "-" : "+";
  return `${fmt2(re)} ${sign} ${fmt2(Math.abs(i))}i`;
}

/** 電卓入力用：虚部の符号（既存キーストロークと同じ U+2212 を使う） */
function imSign(im: number): string {
  return im < 0 ? "−" : "+";
}

// ------------------------------------------------------------
// T301: 複素数加算  (a+bi)+(c+di) = (a+c)+(b+d)i
// ------------------------------------------------------------
function generateT301(): Problem {
  const a = rand2(-50, 50);
  const b = rand2(-50, 50);
  const c = rand2(-50, 50);
  const d = rand2(-50, 50);
  const re = round2(a + c);
  const im = round2(b + d);
  const ans = formatComplex(re, im);

  const question =
    `z₁ = ${formatComplex(a, b)}\n` +
    `z₂ = ${formatComplex(c, d)}\n\n` +
    `z₁ + z₂ を求めよ。`;

  const explanation =
    `① 使用公式\n` +
    `   (a+bi)+(c+di) = (a+c)+(b+d)i\n\n` +
    `② 数値代入\n` +
    `   (${formatComplex(a, b)}) + (${formatComplex(c, d)})\n\n` +
    `③ 途中計算\n` +
    `   実部 = ${fmt2(a)} + ${fmt2(c)} = ${fmt2(re)}\n` +
    `   虚部 = ${fmt2(b)} + ${fmt2(d)} = ${fmt2(im)}\n\n` +
    `④ 最終答え\n` +
    `   ${ans}`;

  const calculatorSteps = [
    "CMPLX",
    fmt2(a), imSign(b), fmt2(Math.abs(b)), "i",
    "+",
    fmt2(c), imSign(d), fmt2(Math.abs(d)), "i",
    "=", ans,
  ];

  return {
    id: `T301-${uid()}`,
    category: "T301",
    question,
    answer: ans,
    explanation,
    calculatorSteps,
  };
}

// ------------------------------------------------------------
// T302: 複素数減算  (a+bi)−(c+di) = (a−c)+(b−d)i
// ------------------------------------------------------------
function generateT302(): Problem {
  const a = rand2(-50, 50);
  const b = rand2(-50, 50);
  const c = rand2(-50, 50);
  const d = rand2(-50, 50);
  const re = round2(a - c);
  const im = round2(b - d);
  const ans = formatComplex(re, im);

  const question =
    `z₁ = ${formatComplex(a, b)}\n` +
    `z₂ = ${formatComplex(c, d)}\n\n` +
    `z₁ − z₂ を求めよ。`;

  const explanation =
    `① 使用公式\n` +
    `   (a+bi)−(c+di) = (a−c)+(b−d)i\n\n` +
    `② 数値代入\n` +
    `   (${formatComplex(a, b)}) − (${formatComplex(c, d)})\n\n` +
    `③ 途中計算\n` +
    `   実部 = ${fmt2(a)} − ${fmt2(c)} = ${fmt2(re)}\n` +
    `   虚部 = ${fmt2(b)} − ${fmt2(d)} = ${fmt2(im)}\n\n` +
    `④ 最終答え\n` +
    `   ${ans}`;

  const calculatorSteps = [
    "CMPLX",
    fmt2(a), imSign(b), fmt2(Math.abs(b)), "i",
    "−", "(",
    fmt2(c), imSign(d), fmt2(Math.abs(d)), "i",
    ")", "=", ans,
  ];

  return {
    id: `T302-${uid()}`,
    category: "T302",
    question,
    answer: ans,
    explanation,
    calculatorSteps,
  };
}

// ------------------------------------------------------------
// T305: 複素数絶対値  |a+bi| = √(a²+b²)
//   解説は √(a²+b²) の流れ（①公式 ②代入 ③平方計算 ④平方根 ⑤答え）
// ------------------------------------------------------------
function generateT305(): Problem {
  for (;;) {
    const a = rand2(-50, 50);
    const b = rand2(-50, 50);
    if (Math.hypot(a, b) < 1) continue; // 0付近の極端な問題を避ける

    const a2 = round2(a * a);
    const b2 = round2(b * b);
    const sum = round2(a * a + b * b);
    const mag = round2(Math.hypot(a, b));
    const ans = fmt2(mag);

    const question = `z = ${formatComplex(a, b)}\n\n|z| を求めよ。`;

    const explanation =
      `① 使用公式\n` +
      `   |a+bi| = √(a² + b²)\n\n` +
      `② 数値代入\n` +
      `   |z| = √( (${fmt2(a)})² + (${fmt2(b)})² )\n\n` +
      `③ 平方計算\n` +
      `   a² = ${a2.toFixed(2)}\n` +
      `   b² = ${b2.toFixed(2)}\n` +
      `   a² + b² = ${sum.toFixed(2)}\n\n` +
      `④ 平方根\n` +
      `   √${sum.toFixed(2)} = ${ans}\n\n` +
      `⑤ 最終答え（小数第3位を四捨五入）\n` +
      `   |z| = ${ans}`;

    // calculatorSteps は CMPLX の Abs( ) を使用（解説は √ で説明済み）
    const calculatorSteps = [
      "CMPLX", "Abs", "(",
      fmt2(a), imSign(b), fmt2(Math.abs(b)), "i",
      ")", "=", ans,
    ];

    return {
      id: `T305-${uid()}`,
      category: "T305",
      question,
      answer: ans,
      explanation,
      calculatorSteps,
    };
  }
}

// ------------------------------------------------------------
// T306: 複素数間距離  |z1−z2| = √((a−c)²+(b−d)²)
//   解説は √((a−c)²+(b−d)²) の流れ（①公式 ②代入 ③平方計算 ④平方根 ⑤答え）
// ------------------------------------------------------------
function generateT306(): Problem {
  for (;;) {
    const a = rand2(-50, 50);
    const b = rand2(-50, 50);
    const c = rand2(-50, 50);
    const d = rand2(-50, 50);
    const dx = round2(a - c);
    const dy = round2(b - d);
    if (Math.hypot(dx, dy) < 1) continue; // z1≈z2 の極端な問題を避ける

    const dx2 = round2(dx * dx);
    const dy2 = round2(dy * dy);
    const sum = round2(dx * dx + dy * dy);
    const dist = round2(Math.hypot(dx, dy));
    const ans = fmt2(dist);

    const question =
      `z₁ = ${formatComplex(a, b)}\n` +
      `z₂ = ${formatComplex(c, d)}\n\n` +
      `z₁ と z₂ の距離 |z₁ − z₂| を求めよ。`;

    const explanation =
      `① 使用公式\n` +
      `   |z₁−z₂| = √( (a−c)² + (b−d)² )\n\n` +
      `② 数値代入\n` +
      `   = √( (${fmt2(a)}−${fmt2(c)})² + (${fmt2(b)}−${fmt2(d)})² )\n\n` +
      `③ 平方計算\n` +
      `   (a−c)² = (${fmt2(dx)})² = ${dx2.toFixed(2)}\n` +
      `   (b−d)² = (${fmt2(dy)})² = ${dy2.toFixed(2)}\n` +
      `   和 = ${sum.toFixed(2)}\n\n` +
      `④ 平方根\n` +
      `   √${sum.toFixed(2)} = ${ans}\n\n` +
      `⑤ 最終答え（小数第3位を四捨五入）\n` +
      `   距離 = ${ans}`;

    // calculatorSteps は CMPLX の Abs( z1 − z2 ) を使用
    const calculatorSteps = [
      "CMPLX", "Abs", "(",
      fmt2(a), imSign(b), fmt2(Math.abs(b)), "i",
      "−", "(",
      fmt2(c), imSign(d), fmt2(Math.abs(d)), "i",
      ")", ")", "=", ans,
    ];

    return {
      id: `T306-${uid()}`,
      category: "T306",
      question,
      answer: ans,
      explanation,
      calculatorSteps,
    };
  }
}
// ============================================================
// Phase3 トラバース  T501 / T502 / T503
//   座標系: X=北(緯), Y=東(経)。方位角は北から時計回り。
//   緯距 ΔX = L·cosθ, 経距 ΔY = L·sinθ
//   方位角は DMS 表示・内部は Decimal Degree（秒丸め後の値で計算）
//   ※ 既存非破壊のため problemGenerator.ts 内で完結（外部ファイル新設なし）
// ============================================================

/** 小数第3位に四捨五入 */
function round3(n: number): number {
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}
/** 小数第3位までの文字列 */
function fmt3(n: number): string {
  return (round3(n) + 0).toFixed(3);
}
/** 2桁ゼロ詰め */
function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

type Dms = { d: number; m: number; s: number };

/** Decimal Degree → DMS（秒は整数・繰り上げ・0〜360°に正規化） */
function decimalToDms(dec: number): Dms {
  const full = 360 * 3600;
  let total = Math.round(dec * 3600); // 秒に丸め
  total = ((total % full) + full) % full; // 0〜360°へ正規化
  const d = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return { d, m, s };
}
/** DMS → Decimal Degree */
function dmsToDecimal(x: Dms): number {
  return x.d + x.m / 60 + x.s / 3600;
}
/** DMS 表示文字列（例: 123°27'36"） */
function formatDms(x: Dms): string {
  return `${x.d}°${pad2(x.m)}'${pad2(x.s)}"`;
}

/** 方位角(Decimal)と距離から 緯距ΔX・経距ΔY（生値） */
function bearingToDelta(L: number, decDeg: number): { dx: number; dy: number } {
  const rad = (decDeg * Math.PI) / 180;
  return { dx: L * Math.cos(rad), dy: L * Math.sin(rad) };
}

/** ブロック列 → 全体再生用のフラットなトークン列（AC区切り） */
function blocksToSteps(blocks: { label: string; steps: string[] }[]): string[] {
  const out: string[] = [];
  blocks.forEach((b, i) => {
    if (i > 0) out.push("AC");
    out.push(...b.steps);
  });
  return out;
}

/** ランダムな方位角(Decimal)を1つ生成（秒丸め前の生値） */
function randomBearingDecimal(): number {
  return Math.random() * 360;
}

// ------------------------------------------------------------
// T501: 緯距経距計算（開放トラバース 3〜8レグ）
// ------------------------------------------------------------
function generateT501(): Problem {
  const n = randInt(3, 8);
  const rows: { L: number; dms: Dms; dx: number; dy: number }[] = [];
  for (let i = 0; i < n; i++) {
    const L = rand2(10, 100);
    const dms = decimalToDms(randomBearingDecimal());
    const bdec = dmsToDecimal(dms);
    const d = bearingToDelta(L, bdec);
    rows.push({ L, dms, dx: round2(d.dx), dy: round2(d.dy) });
  }
  const sumX = round2(rows.reduce((s, r) => s + r.dx, 0));
  const sumY = round2(rows.reduce((s, r) => s + r.dy, 0));

  const qlines = rows
    .map((r, i) => `レグ${i + 1}: θ=${formatDms(r.dms)}  L=${fmt2(r.L)} m`)
    .join("\n");
  const question = `${qlines}\n\n各レグの緯距ΔX・経距ΔYと、合計ΣΔX・ΣΔYを求めよ。`;

  const alines = rows
    .map((r, i) => `レグ${i + 1}: ΔX=${fmt2(r.dx)}  ΔY=${fmt2(r.dy)}`)
    .join("\n");
  const answer = `${alines}\nΣΔX=${fmt2(sumX)}  ΣΔY=${fmt2(sumY)}`;

  const explanation =
    `① 使用公式\n` +
    `   緯距 ΔX = L × cosθ\n` +
    `   経距 ΔY = L × sinθ\n\n` +
    `② 数値代入（例：レグ1）\n` +
    `   ΔX = ${fmt2(rows[0].L)} × cos(${formatDms(rows[0].dms)})\n` +
    `   ΔY = ${fmt2(rows[0].L)} × sin(${formatDms(rows[0].dms)})\n\n` +
    `③ 途中計算\n` +
    `   各レグの ΔX・ΔY は解答のとおり\n\n` +
    `④ 最終答え\n` +
    `   ΣΔX=${fmt2(sumX)}  ΣΔY=${fmt2(sumY)}`;

  const blocks: { label: string; steps: string[] }[] = [];
  rows.forEach((r, i) => {
    blocks.push({
      label: `Step${i + 1} 緯距（レグ${i + 1}）`,
      steps: [fmt2(r.L), "×", "cos", formatDms(r.dms), "=", fmt2(r.dx)],
    });
    blocks.push({
      label: `Step${i + 1} 経距（レグ${i + 1}）`,
      steps: [fmt2(r.L), "×", "sin", formatDms(r.dms), "=", fmt2(r.dy)],
    });
  });
  const sxSteps: string[] = [];
  rows.forEach((r, i) => {
    if (i > 0) sxSteps.push("+");
    sxSteps.push(fmt2(r.dx));
  });
  sxSteps.push("=", fmt2(sumX));
  const sySteps: string[] = [];
  rows.forEach((r, i) => {
    if (i > 0) sySteps.push("+");
    sySteps.push(fmt2(r.dy));
  });
  sySteps.push("=", fmt2(sumY));
  blocks.push({ label: "合計 ΣΔX", steps: sxSteps });
  blocks.push({ label: "合計 ΣΔY", steps: sySteps });

  return {
    id: `T501-${uid()}`,
    category: "T501",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T502: 座標計算（起点＋開放トラバース 3〜8レグ）
//   表示値ベースで積み上げ
// ------------------------------------------------------------
function generateT502(): Problem {
  const n = randInt(3, 8);
  const X0 = rand2(-500, 500);
  const Y0 = rand2(-500, 500);
  const rows: { L: number; dms: Dms; dx: number; dy: number; X: number; Y: number }[] = [];
  let px = X0;
  let py = Y0;
  for (let i = 0; i < n; i++) {
    const L = rand2(10, 100);
    const dms = decimalToDms(randomBearingDecimal());
    const bdec = dmsToDecimal(dms);
    const d = bearingToDelta(L, bdec);
    const dx = round2(d.dx);
    const dy = round2(d.dy);
    px = round2(px + dx);
    py = round2(py + dy);
    rows.push({ L, dms, dx, dy, X: px, Y: py });
  }

  const qlines = rows
    .map((r, i) => `レグ${i + 1}: θ=${formatDms(r.dms)}  L=${fmt2(r.L)} m`)
    .join("\n");
  const question =
    `起点 P0(${fmt2(X0)}, ${fmt2(Y0)})\n${qlines}\n\n` +
    `各点 P1, P2, … の座標を求めよ。`;

  const alines = rows
    .map((r, i) => `P${i + 1}(${fmt2(r.X)}, ${fmt2(r.Y)})`)
    .join("\n");
  const answer = alines;

  const explanation =
    `① 使用公式\n` +
    `   ΔX = L × cosθ, ΔY = L × sinθ\n` +
    `   Xi = X(i-1) + ΔXi, Yi = Y(i-1) + ΔYi\n\n` +
    `② 数値代入（例：レグ1）\n` +
    `   ΔX1 = ${fmt2(rows[0].L)} × cos(${formatDms(rows[0].dms)}) = ${fmt2(rows[0].dx)}\n` +
    `   ΔY1 = ${fmt2(rows[0].L)} × sin(${formatDms(rows[0].dms)}) = ${fmt2(rows[0].dy)}\n\n` +
    `③ 途中計算\n` +
    `   X1 = ${fmt2(X0)} + ${fmt2(rows[0].dx)} = ${fmt2(rows[0].X)}\n` +
    `   Y1 = ${fmt2(Y0)} + ${fmt2(rows[0].dy)} = ${fmt2(rows[0].Y)}\n\n` +
    `④ 最終答え\n   ${alines.replace(/\n/g, "\n   ")}`;

  const blocks: { label: string; steps: string[] }[] = [];
  let bx = X0;
  let by = Y0;
  rows.forEach((r, i) => {
    blocks.push({
      label: `レグ${i + 1} ΔX`,
      steps: [fmt2(r.L), "×", "cos", formatDms(r.dms), "=", fmt2(r.dx)],
    });
    blocks.push({
      label: `レグ${i + 1} ΔY`,
      steps: [fmt2(r.L), "×", "sin", formatDms(r.dms), "=", fmt2(r.dy)],
    });
    blocks.push({
      label: `P${i + 1} 座標`,
      steps: [
        fmt2(bx), "+", fmt2(r.dx), "=", fmt2(r.X),
        "AC",
        fmt2(by), "+", fmt2(r.dy), "=", fmt2(r.Y),
      ],
    });
    bx = r.X;
    by = r.Y;
  });

  return {
    id: `T502-${uid()}`,
    category: "T502",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T503: 閉合差計算（閉合トラバース 4〜10レグ・誤差注入方式）
//   各レグ ΔX/ΔY は小数第3位で算出・表示し、その表示値で EX/EY/E を計算
// ------------------------------------------------------------

/** 閉合多角形ベースで辺ベクトルを作り、最終辺に微小誤差を注入して返す */
function generateClosedTraverse(n: number): { dx: number; dy: number }[] {
  const verts: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const slot = (2 * Math.PI) / n;
    const ang = i * slot + (Math.random() - 0.5) * slot * 0.6;
    const r = 20 + Math.random() * 60; // 20〜80
    verts.push({ x: r * Math.cos(ang), y: r * Math.sin(ang) });
  }
  const legs: { dx: number; dy: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % n];
    legs.push({ dx: b.x - a.x, dy: b.y - a.y }); // 多角形なので合計は0（閉合）
  }
  // 微小誤差ベクトルを最終辺に注入（丸め残差任せにしない）
  const mag = 0.01 + Math.random() * 0.27; // 0.01〜0.28
  const dir = Math.random() * 2 * Math.PI;
  legs[n - 1].dx += mag * Math.cos(dir);
  legs[n - 1].dy += mag * Math.sin(dir);
  return legs;
}

function generateT503(): Problem {
  for (;;) {
    const n = randInt(4, 10);
    const legs = generateClosedTraverse(n);

    const rows: { L: number; dms: Dms; dx: number; dy: number }[] = [];
    let ok = true;
    for (const v of legs) {
      const L = round2(Math.hypot(v.dx, v.dy));
      if (L < 3 || L > 200) { ok = false; break; }
      let bdeg = (Math.atan2(v.dy, v.dx) * 180) / Math.PI; // 北=dx, 東=dy
      bdeg = ((bdeg % 360) + 360) % 360;
      const dms = decimalToDms(bdeg);
      const bdec = dmsToDecimal(dms);
      const d = bearingToDelta(L, bdec);
      rows.push({ L, dms, dx: round3(d.dx), dy: round3(d.dy) }); // 3桁で算出・表示
    }
    if (!ok) continue;

    const EX = round3(rows.reduce((s, r) => s + r.dx, 0)); // 表示値(3桁)で合算
    const EY = round3(rows.reduce((s, r) => s + r.dy, 0));
    const E = round3(Math.hypot(EX, EY));
    if (!isFinite(E) || E < 0.001 || E > 0.3) continue; // 範囲条件

    const sumL = round2(rows.reduce((s, r) => s + r.L, 0));
    const ratioN = Math.floor(sumL / E);
    if (!isFinite(ratioN) || ratioN <= 0) continue;

    const qlines = rows
      .map((r, i) => `レグ${i + 1}: θ=${formatDms(r.dms)}  L=${fmt2(r.L)} m`)
      .join("\n");
    const question =
      `閉合トラバース（${n}レグ）\n${qlines}\n\n` +
      `緯距の閉合差EX・経距の閉合差EY・閉合誤差E・閉合比を求めよ。`;

    const tableHead = `No   ΔX         ΔY`;
    const tableBody = rows
      .map((r, i) => `${pad2(i + 1)}   ${fmt3(r.dx)}    ${fmt3(r.dy)}`)
      .join("\n");
    const answer =
      `${tableHead}\n${tableBody}\n\n` +
      `EX = ${fmt3(EX)}\n` +
      `EY = ${fmt3(EY)}\n` +
      `E  = ${fmt3(E)}\n` +
      `閉合比 = 1 : ${ratioN}`;

    const explanation =
      `① 使用公式\n` +
      `   ΔX=L·cosθ, ΔY=L·sinθ\n` +
      `   EX=ΣΔX, EY=ΣΔY\n` +
      `   E=√(EX²+EY²)\n` +
      `   閉合比 = 1 : floor(ΣL ÷ E)\n\n` +
      `② 数値代入\n` +
      `   各レグ ΔX/ΔY は解答の表のとおり（小数第3位）\n\n` +
      `③ 途中計算\n` +
      `   EX=${fmt3(EX)}, EY=${fmt3(EY)}\n` +
      `   ΣL=${fmt2(sumL)} m\n\n` +
      `④ 最終答え\n` +
      `   E=${fmt3(E)} / 閉合比 = 1 : ${ratioN}`;

    const blocks: { label: string; steps: string[] }[] = [];
    rows.forEach((r, i) => {
      blocks.push({
        label: `緯距 ${i + 1}`,
        steps: [fmt2(r.L), "×", "cos", formatDms(r.dms), "=", fmt3(r.dx)],
      });
      blocks.push({
        label: `経距 ${i + 1}`,
        steps: [fmt2(r.L), "×", "sin", formatDms(r.dms), "=", fmt3(r.dy)],
      });
    });
    const exSteps: string[] = [];
    rows.forEach((r, i) => {
      if (i > 0) exSteps.push("+");
      exSteps.push(fmt3(r.dx));
    });
    exSteps.push("=", fmt3(EX));
    const eySteps: string[] = [];
    rows.forEach((r, i) => {
      if (i > 0) eySteps.push("+");
      eySteps.push(fmt3(r.dy));
    });
    eySteps.push("=", fmt3(EY));
    blocks.push({ label: "緯距の閉合差 EX", steps: exSteps });
    blocks.push({ label: "経距の閉合差 EY", steps: eySteps });
    blocks.push({
      label: "閉合誤差 E",
      steps: ["√", "(", fmt3(EX), "x²", "+", fmt3(EY), "x²", ")", "=", fmt3(E)],
    });
    blocks.push({
      label: "閉合比 1 : n",
      steps: [fmt2(sumL), "÷", fmt3(E), "=", `${ratioN}`],
    });

    return {
      id: `T503-${uid()}`,
      category: "T503",
      question,
      answer,
      explanation,
      calculatorSteps: blocksToSteps(blocks),
      calculatorBlocks: blocks,
    };
  }
}
// ============================================================
// T504 夾角→方位角計算
//   既知方位角 ＋（右回り）/ −（左回り）夾角 → 次辺の方位角
//   表示はDMS、内部はDecimal Degree（表示DMSをDecimalへ戻して計算）
//   ※ decimalToDms / dmsToDecimal / formatDms は Phase3 で追加済みのものを再利用
// ============================================================

/** 方位角を 0°≦θ<360° に正規化（Decimal Degree） */
function normalizeBearing(dec: number): number {
  return ((dec % 360) + 360) % 360;
}
/** 右回り：旧方位角 ＋ 夾角（正規化） */
function addBearing(base: number, angle: number): number {
  return normalizeBearing(base + angle);
}
/** 左回り：旧方位角 − 夾角（正規化） */
function subtractBearing(base: number, angle: number): number {
  return normalizeBearing(base - angle);
}

function generateT504(): Problem {
  // 出題値は秒単位で生成して範囲を厳密化
  // 方位角: 0°00'00" 〜 359°59'59"
  const oldSec = randInt(0, 360 * 3600 - 1);
  // 夾角: 1°00'00" 〜 179°59'59"
  const angSec = randInt(1 * 3600, 179 * 3600 + 59 * 60 + 59);

  const dmsOld = decimalToDms(oldSec / 3600);
  const dmsAng = decimalToDms(angSec / 3600);
  const decOld = dmsToDecimal(dmsOld);
  const decAng = dmsToDecimal(dmsAng);

  const right = Math.random() < 0.5; // 約50%ずつ
  const rawDec = right ? decOld + decAng : decOld - decAng;
  const resultDec = right
    ? addBearing(decOld, decAng)
    : subtractBearing(decOld, decAng);
  const dmsResult = decimalToDms(resultDec);

  const dir = right ? "右回り" : "左回り";
  const op = right ? "＋" : "−";

  const question =
    `ABの方位角 = ${formatDms(dmsOld)}\n` +
    `点Bでの${dir}夾角 = ${formatDms(dmsAng)}\n\n` +
    `BCの方位角を求めよ。`;

  const answer = `BC方位角 = ${formatDms(dmsResult)}`;

  const needFix = rawDec >= 360 ? "−360°" : rawDec < 0 ? "+360°" : "（補正不要）";

  const explanation =
    `① 方位角の公式\n` +
    `   新方位角 = 旧方位角 ${op} 夾角（${dir}）\n\n` +
    `② DMS → Decimal 変換\n` +
    `   旧方位角 ${formatDms(dmsOld)} = ${decOld.toFixed(4)}°\n` +
    `   夾角 ${formatDms(dmsAng)} = ${decAng.toFixed(4)}°\n\n` +
    `③ ${right ? "加算" : "減算"}\n` +
    `   ${decOld.toFixed(4)} ${op} ${decAng.toFixed(4)} = ${rawDec.toFixed(4)}°\n\n` +
    `④ 0°〜360°への正規化\n` +
    `   ${needFix} → ${resultDec.toFixed(4)}°\n\n` +
    `⑤ Decimal → DMS 変換\n` +
    `   ${resultDec.toFixed(4)}° = ${formatDms(dmsResult)}\n\n` +
    `⑥ 最終答え\n` +
    `   BC方位角 = ${formatDms(dmsResult)}`;

  // 電卓再生（calculatorSteps のみ）：DMS→Decimal→加減算→360補正→結果
  const steps: string[] = [
    formatDms(dmsOld), "→", `${decOld.toFixed(4)}°`,
    right ? "+" : "−",
    formatDms(dmsAng), "→", `${decAng.toFixed(4)}°`,
    "=", `${rawDec.toFixed(4)}°`,
  ];
  if (rawDec >= 360) {
    steps.push("−", "360", "=", `${resultDec.toFixed(4)}°`);
  } else if (rawDec < 0) {
    steps.push("+", "360", "=", `${resultDec.toFixed(4)}°`);
  }
  steps.push("→", formatDms(dmsResult));

  return {
    id: `T504-${uid()}`,
    category: "T504",
    question,
    answer,
    explanation,
    calculatorSteps: steps,
  };
}
// ============================================================
// T507 座標面積法（求積表形式・倍面積経由）
//   2A = Σ X_i ( Y_{i+1} − Y_{i-1} )（添字は巡回）
//   A  = |2A| ÷ 2
//   ※ 既存 T701（直接シューレース）とは別。求積表の手順を訓練する。
//   面積レンジ 50〜10000㎡ / 点数 4〜6 / 単純多角形（自己交差なし）
// ============================================================

/** T507専用：重心まわり角度順配置で単純多角形を生成し、面積が範囲内のものを返す */
function generateT507Polygon(n: number): { x: number; y: number }[] {
  const cx = 100;
  const cy = 100;
  for (;;) {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < n; i++) {
      const slot = (2 * Math.PI) / n;
      const ang = i * slot + (Math.random() - 0.5) * slot * 0.6;
      const r = 6 + Math.random() * 74; // 6〜80
      pts.push({
        x: round2(cx + r * Math.cos(ang)),
        y: round2(cy + r * Math.sin(ang)),
      });
    }
    // 面積（巡回シューレース）で範囲判定
    let s = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      s += a.x * b.y - b.x * a.y;
    }
    const area = Math.abs(s) / 2;
    if (area >= 50 && area <= 10000) return pts;
  }
}

function generateT507(): Problem {
  const n = randInt(4, 6);
  const pts = generateT507Polygon(n);

  // 求積表：各点 X_i, (Y_{i+1} − Y_{i-1}), 積
  const rows = pts.map((p, i) => {
    const yNext = pts[(i + 1) % n].y;
    const yPrev = pts[(i - 1 + n) % n].y;
    const dY = round2(yNext - yPrev);
    const termExact = p.x * dY; // 厳密積（表示は丸め）
    return { x: p.x, y: p.y, dY, term: termExact };
  });

  const S = rows.reduce((acc, r) => acc + r.term, 0); // 厳密な符号付き合計
  const twoA = round2(Math.abs(S)); // 倍面積（表示）
  const area = round2(twoA / 2); // 面積（倍面積÷2で一貫）

  // 問題文
  const qpts = pts
    .map((p, i) => `P${i + 1}( ${fmt2(p.x)}, ${fmt2(p.y)} )`)
    .join("\n");
  const question =
    `次の座標で囲まれた土地の面積を、座標面積法（求積表）で求めよ。\n` +
    `（多角形は閉じている：Pn の次は P1）\n\n${qpts}`;

  // answer は最終面積のみ（倍面積は explanation に残す）
  const answer = `面積 A = ${fmt2(area)} ㎡`;

  // 求積表（等幅前提で簡易整形）
  const pad = (s: string, w: number) => s.padStart(w);
  const tableHead = `${pad("点", 4)} ${pad("X_i", 10)} ${pad("Y(i+1)-Y(i-1)", 14)} ${pad("X_i×(…)", 12)}`;
  const tableBody = rows
    .map((r, i) =>
      `${pad("P" + (i + 1), 4)} ${pad(fmt2(r.x), 10)} ${pad(fmt2(r.dY), 14)} ${pad(fmt2(round2(r.term)), 12)}`,
    )
    .join("\n");

  const explanation =
    `① 使用公式\n` +
    `   2A = Σ X_i ( Y_{i+1} − Y_{i-1} )\n` +
    `   A  = |2A| ÷ 2\n\n` +
    `② 求積表\n` +
    `${tableHead}\n${tableBody}\n` +
    `   合計（Σ）= ${fmt2(round2(S))}\n\n` +
    `③ 倍面積\n` +
    `   2A = |Σ| = ${fmt2(twoA)} ㎡\n\n` +
    `④ 面積\n` +
    `   A = 2A ÷ 2 = ${fmt2(area)} ㎡`;

  // 電卓ブロック：点ごとの項 → 合計 → 面積
  const blocks: { label: string; steps: string[] }[] = [];
  rows.forEach((r, i) => {
    const yNext = pts[(i + 1) % n].y;
    const yPrev = pts[(i - 1 + n) % n].y;
    blocks.push({
      label: `Step${i + 1}  P${i + 1}項`,
      steps: [
        fmt2(r.x), "×", "(", fmt2(yNext), "−", fmt2(yPrev), ")", "=",
        fmt2(round2(r.term)),
      ],
    });
  });
  const sumSteps: string[] = [];
  rows.forEach((r, i) => {
    if (i > 0) sumSteps.push("+");
    sumSteps.push(fmt2(round2(r.term)));
  });
  sumSteps.push("=", fmt2(round2(S)));
  blocks.push({ label: "合計 Σ", steps: sumSteps });
  blocks.push({
    label: "面積 A = |2A| ÷ 2",
    steps: ["Abs", "(", fmt2(round2(S)), ")", "÷", "2", "=", fmt2(area)],
  });

  return {
    id: `T507-${uid()}`,
    category: "T507",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}
// ============================================================
// T505 面積逆算（長方形：幅Wと面積Aから高さHを求める）
//   H = A ÷ W
//   W: 5.00〜100.00 / H: 5.00〜100.00 / A = W×H（小数第2位）
// ============================================================
function generateT505(): Problem {
  const W = rand2(5, 100);
  const H0 = rand2(5, 100);
  const A = round2(W * H0);
  const H = round2(A / W); // 表示値（W,A）から逆算（手計算一致）

  const question =
    `幅 W = ${fmt2(W)} m\n` +
    `面積 A = ${fmt2(A)} ㎡\n\n` +
    `高さ H を求めよ。`;

  const answer = `高さ = ${fmt2(H)} m`;

  const explanation =
    `① 使用公式\n` +
    `   H = A ÷ W\n\n` +
    `② 数値代入\n` +
    `   H = ${fmt2(A)} ÷ ${fmt2(W)}\n\n` +
    `③ 計算\n` +
    `   H = ${fmt2(H)}\n\n` +
    `④ 最終答え\n` +
    `   高さ = ${fmt2(H)} m`;

  const blocks: { label: string; steps: string[] }[] = [
    {
      label: "高さ H = A ÷ W",
      steps: [fmt2(A), "÷", fmt2(W), "=", fmt2(H)],
    },
  ];

  return {
    id: `T505-${uid()}`,
    category: "T505",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}
// ============================================================
// v2.0 追加モード（面積系）
//   T506 三斜求積 / T601 ヘロン面積 / T602 二辺夾角面積 / T603 台形面積
//   T508 三角形面積逆算 / T509 求積表逆算 / T510 倍面積計算
//   既存 round2/fmt2/uid/randInt/rand2/blocksToSteps/DMS系 を流用
// ============================================================

/** 有効な三角形（成立条件＋非退化）を生成 */
function heronTriangle(min: number, max: number): { a: number; b: number; c: number; area: number } {
  for (;;) {
    const a = rand2(min, max);
    const b = rand2(min, max);
    const c = rand2(min, max);
    if (a + b <= c || b + c <= a || a + c <= b) continue; // 三角形成立
    const s = (a + b + c) / 2;
    const prod = s * (s - a) * (s - b) * (s - c);
    if (prod <= 0) continue;
    const area = Math.sqrt(prod);
    if (area < 10) continue; // 極端に細い三角形を避ける
    return { a, b, c, area };
  }
}

/** ヘロンの公式による面積問題（T506/T601 共通） */
function heronProblem(category: string, min: number, max: number): Problem {
  const { a, b, c, area } = heronTriangle(min, max);
  const s = (a + b + c) / 2;
  const prod = s * (s - a) * (s - b) * (s - c);
  const A = round2(area);
  const sStr = fmt2(round2(s));
  const prodStr = fmt2(round2(prod));

  const question =
    `三角形の3辺\n` +
    ` a = ${fmt2(a)} m\n` +
    ` b = ${fmt2(b)} m\n` +
    ` c = ${fmt2(c)} m\n\n` +
    `面積を求めよ（ヘロンの公式）。`;

  const answer = `面積 = ${fmt2(A)} ㎡`;

  const explanation =
    `① 使用公式\n` +
    `   s = (a + b + c) ÷ 2\n` +
    `   A = √( s(s−a)(s−b)(s−c) )\n\n` +
    `② 数値代入\n` +
    `   s = (${fmt2(a)} + ${fmt2(b)} + ${fmt2(c)}) ÷ 2\n\n` +
    `③ 途中計算\n` +
    `   s = ${sStr}\n` +
    `   s(s−a)(s−b)(s−c) = ${prodStr}\n\n` +
    `④ 最終答え\n` +
    `   A = ${fmt2(A)} ㎡`;

  const blocks: { label: string; steps: string[] }[] = [
    {
      label: "半周長 s",
      steps: ["(", fmt2(a), "+", fmt2(b), "+", fmt2(c), ")", "÷", "2", "=", sStr],
    },
    {
      label: "ヘロン式 s(s−a)(s−b)(s−c)",
      steps: [
        sStr, "×", "(", sStr, "−", fmt2(a), ")",
        "×", "(", sStr, "−", fmt2(b), ")",
        "×", "(", sStr, "−", fmt2(c), ")",
        "=", prodStr,
      ],
    },
    {
      label: "面積 A",
      steps: ["√", "(", prodStr, ")", "=", fmt2(A)],
    },
  ];

  return {
    id: `${category}-${uid()}`,
    category,
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// T506 三斜求積（標準レンジ）
function generateT506(): Problem {
  return heronProblem("T506", 10, 100);
}
// T601 ヘロン面積（計算練習・広レンジ）
function generateT601(): Problem {
  return heronProblem("T601", 20, 300);
}

// ------------------------------------------------------------
// T602 二辺夾角面積  A = ½ · a · b · sinC
// ------------------------------------------------------------
function generateT602(): Problem {
  const a = rand2(10, 100);
  const b = rand2(10, 100);
  // 夾角 C: 10°00'00" 〜 170°00'00"（DMS表示・内部Decimal）
  const dmsC = decimalToDms(randInt(10 * 3600, 170 * 3600) / 3600);
  const decC = dmsToDecimal(dmsC);
  const sinC = Math.sin((decC * Math.PI) / 180);
  const halfAB = round2((a * b) / 2);
  const A = round2(0.5 * a * b * sinC);

  const question =
    ` a = ${fmt2(a)} m\n` +
    ` b = ${fmt2(b)} m\n` +
    ` 夾角 C = ${formatDms(dmsC)}\n\n` +
    `面積 A = ½ · a · b · sinC を求めよ。`;

  const answer = `面積 = ${fmt2(A)} ㎡`;

  const explanation =
    `① 使用公式\n` +
    `   A = ½ · a · b · sinC\n\n` +
    `② 数値代入\n` +
    `   A = ½ × ${fmt2(a)} × ${fmt2(b)} × sin(${formatDms(dmsC)})\n\n` +
    `③ 途中計算\n` +
    `   sinC = ${sinC.toFixed(6)}\n` +
    `   ½ab = ${fmt2(halfAB)}\n\n` +
    `④ 最終答え\n` +
    `   A = ${fmt2(A)} ㎡`;

  const blocks: { label: string; steps: string[] }[] = [
    { label: "sin C", steps: ["sin", formatDms(dmsC), "=", sinC.toFixed(6)] },
    { label: "½ab", steps: [fmt2(a), "×", fmt2(b), "÷", "2", "=", fmt2(halfAB)] },
    { label: "面積 A", steps: [fmt2(halfAB), "×", sinC.toFixed(6), "=", fmt2(A)] },
  ];

  return {
    id: `T602-${uid()}`,
    category: "T602",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T603 台形面積  A = (a + b) · h ÷ 2
// ------------------------------------------------------------
function generateT603(): Problem {
  const a = rand2(5, 100); // 上底
  const b = rand2(5, 100); // 下底
  const h = rand2(5, 100); // 高さ
  const sumAB = round2(a + b);
  const A = round2((a + b) * h / 2);

  const question =
    ` 上底 a = ${fmt2(a)} m\n` +
    ` 下底 b = ${fmt2(b)} m\n` +
    ` 高さ h = ${fmt2(h)} m\n\n` +
    `台形の面積 A = (a + b)·h ÷ 2 を求めよ。`;

  const answer = `面積 = ${fmt2(A)} ㎡`;

  const explanation =
    `① 使用公式\n` +
    `   A = (a + b) · h ÷ 2\n\n` +
    `② 数値代入\n` +
    `   A = (${fmt2(a)} + ${fmt2(b)}) × ${fmt2(h)} ÷ 2\n\n` +
    `③ 途中計算\n` +
    `   a + b = ${fmt2(sumAB)}\n\n` +
    `④ 最終答え\n` +
    `   A = ${fmt2(A)} ㎡`;

  const blocks: { label: string; steps: string[] }[] = [
    { label: "上底＋下底", steps: ["(", fmt2(a), "+", fmt2(b), ")", "=", fmt2(sumAB)] },
    { label: "面積 A", steps: [fmt2(sumAB), "×", fmt2(h), "÷", "2", "=", fmt2(A)] },
  ];

  return {
    id: `T603-${uid()}`,
    category: "T603",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T508 三角形面積逆算  H = 2A ÷ B
// ------------------------------------------------------------
function generateT508(): Problem {
  const B = rand2(5, 100); // 底辺
  const H0 = rand2(5, 100);
  const A = round2(0.5 * B * H0);
  const H = round2((2 * A) / B); // 表示値(A,B)から逆算

  const question =
    ` 面積 A = ${fmt2(A)} ㎡\n` +
    ` 底辺 B = ${fmt2(B)} m\n\n` +
    `三角形の高さ H を求めよ。`;

  const answer = `高さ = ${fmt2(H)} m`;

  const explanation =
    `① 使用公式\n` +
    `   H = 2A ÷ B\n\n` +
    `② 数値代入\n` +
    `   H = 2 × ${fmt2(A)} ÷ ${fmt2(B)}\n\n` +
    `③ 計算\n` +
    `   H = ${fmt2(H)}\n\n` +
    `④ 最終答え\n` +
    `   高さ = ${fmt2(H)} m`;

  const blocks: { label: string; steps: string[] }[] = [
    {
      label: "高さ H = 2A ÷ B",
      steps: ["2", "×", fmt2(A), "÷", fmt2(B), "=", fmt2(H)],
    },
  ];

  return {
    id: `T508-${uid()}`,
    category: "T508",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T509 求積表逆算  A = |2A| ÷ 2
// ------------------------------------------------------------
function generateT509(): Problem {
  const sign = Math.random() < 0.5 ? -1 : 1;
  const twoA = round2(sign * rand2(100, 20000));
  const A = round2(Math.abs(twoA) / 2);

  const question =
    ` 倍面積 2A = ${fmt2(twoA)} ㎡\n\n` +
    `面積 A = |2A| ÷ 2 を求めよ。`;

  const answer = `面積 = ${fmt2(A)} ㎡`;

  const explanation =
    `① 使用公式\n` +
    `   A = |2A| ÷ 2\n\n` +
    `② 数値代入\n` +
    `   A = |${fmt2(twoA)}| ÷ 2\n\n` +
    `③ 計算\n` +
    `   |2A| = ${fmt2(round2(Math.abs(twoA)))}\n\n` +
    `④ 最終答え\n` +
    `   A = ${fmt2(A)} ㎡`;

  const blocks: { label: string; steps: string[] }[] = [
    {
      label: "面積 A = |2A| ÷ 2",
      steps: ["Abs", "(", fmt2(twoA), ")", "÷", "2", "=", fmt2(A)],
    },
  ];

  return {
    id: `T509-${uid()}`,
    category: "T509",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}

// ------------------------------------------------------------
// T510 倍面積計算  2A = Σ項
// ------------------------------------------------------------
function generateT510(): Problem {
  const k = randInt(4, 6);
  const terms: number[] = [];
  for (let i = 0; i < k; i++) terms.push(rand2(-3000, 3000));
  const twoA = round2(terms.reduce((acc, t) => acc + t, 0));

  const qlines = terms
    .map((t, i) => ` 項${i + 1} = ${fmt2(t)}`)
    .join("\n");
  const question =
    `求積表の各項\n${qlines}\n\n` +
    `倍面積 2A = Σ項 を求めよ。`;

  const answer = `倍面積 2A = ${fmt2(twoA)} ㎡`;

  const explanation =
    `① 使用公式\n` +
    `   2A = Σ項\n\n` +
    `② 数値代入\n` +
    `   2A = ${terms.map((t) => fmt2(t)).join(" + ")}\n\n` +
    `③ 計算\n` +
    `   Σ = ${fmt2(twoA)}\n\n` +
    `④ 最終答え\n` +
    `   倍面積 2A = ${fmt2(twoA)} ㎡`;

  const sumSteps: string[] = [];
  terms.forEach((t, i) => {
    if (i > 0) sumSteps.push("+");
    sumSteps.push(fmt2(t));
  });
  sumSteps.push("=", fmt2(twoA));
  const blocks: { label: string; steps: string[] }[] = [
    { label: "倍面積 2A = Σ項", steps: sumSteps },
  ];

  return {
    id: `T510-${uid()}`,
    category: "T510",
    question,
    answer,
    explanation,
    calculatorSteps: blocksToSteps(blocks),
    calculatorBlocks: blocks,
  };
}
