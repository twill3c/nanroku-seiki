/**
 * ヒーローの図(F-01 / N-03)。
 *
 * 写真素材を持たない方針(N-02)なので、トップの主図は式で描く。
 * 題材は「基板の配線 × 八ヶ岳南麓の等高線」— 会社が作っているものと、
 * 会社が居る場所を一枚に重ねる。
 *
 * 乱数を使わない。線形合同法の擬似乱数を種から回すので、サーバでの静的書き出しと
 * ブラウザでの再描画が必ず一致する(一致しなければハイドレーション不整合になる)。
 */

export const HERO_VIEWBOX = { w: 1200, h: 520 } as const;

/** 配線を載せる格子。実際の基板と同じく、線はこの目に乗る */
const GRID = 8;

export type Point = { x: number; y: number };

export type Trace = {
  /** SVG の d 属性 */
  d: string;
  points: Point[];
  /** 線幅。信号線と電源線を描き分ける */
  width: number;
  /** ビア(層を貫く穴)の位置 */
  via: Point[];
};

/** 線形合同法。Math.random を使わないための最小の擬似乱数(N-03) */
function lcg(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function snap(v: number, max: number): number {
  const g = Math.round(v / GRID) * GRID;
  return Math.min(max, Math.max(0, g));
}

/**
 * 2 点を直交と 45 度だけで結ぶ。基板の配線は鋭角に曲げない(酸だまり・
 * インピーダンス不連続を避けるため)ので、その約束をそのまま形にしている。
 *
 * 長い方の軸で差を詰めてから、残りを 45 度で消化する。格子に乗った整数同士なので
 * |dx| と |dy| は厳密に一致し、丸め誤差で 45 度が崩れない。
 */
function route(a: Point, b: Point): Point[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  const mid: Point =
    adx >= ady
      ? { x: a.x + Math.sign(dx) * (adx - ady), y: a.y }
      : { x: a.x, y: a.y + Math.sign(dy) * (ady - adx) };

  const out: Point[] = [a];
  for (const p of [mid, b]) {
    const last = out[out.length - 1];
    if (p.x !== last.x || p.y !== last.y) out.push(p);
  }
  return out;
}

function toPath(points: Point[]): string {
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`)
    .join(" ");
}

const TRACE_COUNT = 16;

/**
 * 配線。左の端子列から右の端子列へ、途中に一つ経由点を置いて引く。
 * 経由点があることで、まっすぐ束ねただけの縞に見えなくなる。
 */
export function heroTraces(seed: number): Trace[] {
  const rnd = lcg(seed);
  const { w, h } = HERO_VIEWBOX;
  const traces: Trace[] = [];

  for (let i = 0; i < TRACE_COUNT; i++) {
    // 端子は上下に均等に散らす。乱数は「ゆらぎ」にだけ使い、骨格は式で決める。
    const lane = (i + 0.5) / TRACE_COUNT;
    const start: Point = {
      x: snap(rnd() * 40, w),
      y: snap(lane * h + (rnd() - 0.5) * 24, h),
    };
    const waypoint: Point = {
      x: snap(w * (0.28 + rnd() * 0.4), w),
      y: snap(lane * h + (rnd() - 0.5) * 140, h),
    };
    const end: Point = {
      x: snap(w - rnd() * 40, w),
      y: snap(lane * h + (rnd() - 0.5) * 40, h),
    };

    const points = [...route(start, waypoint), ...route(waypoint, end).slice(1)];
    // 電源線は 4 本に 1 本。太さで役割を描き分ける。
    traces.push({
      d: toPath(points),
      points,
      width: i % 4 === 0 ? 3 : 1.5,
      via: [waypoint],
    });
  }

  return traces;
}

export type Contour = { d: string; level: number };

const CONTOUR_COUNT = 7;

/**
 * 等高線。八ヶ岳南麓は火山の裾野なので、北(上)の山から南(下)へ
 * 扇のように張り出す帯として描く。上が北の地図と同じ向きである。
 *
 * - 山に近いほど急なので線が詰まり、下るほど間が開く(u の 2 次式)
 * - 尾根と沢は斜面に沿って下るので、うねりの位相は全部の線で共有する
 */
export function contourBands(seed: number): Contour[] {
  const rnd = lcg(seed + 101);
  const { w, h } = HERO_VIEWBOX;
  const bands: Contour[] = [];

  const f1 = 3.2 + rnd() * 1.2;
  const f2 = 7.4 + rnd() * 2.2;
  const p1 = rnd() * Math.PI * 2;
  const p2 = rnd() * Math.PI * 2;

  for (let k = 0; k < CONTOUR_COUNT; k++) {
    const u = k / (CONTOUR_COUNT - 1);
    const base = h * (0.04 + 0.45 * u + 0.36 * u * u);
    const fan = 64 + k * 5;

    const pts: string[] = [];
    for (let x = 0; x <= w; x += 20) {
      const t = x / w;
      const y =
        base +
        fan * Math.sin(t * Math.PI) +
        (6 + k) * Math.sin(t * Math.PI * f1 + p1) +
        (3 + k * 0.5) * Math.sin(t * Math.PI * f2 + p2);
      pts.push(`${x} ${Math.round(y * 100) / 100}`);
    }

    bands.push({
      d: `M${pts.join(" L")}`,
      level: CONTOUR_COUNT - k,
    });
  }

  return bands;
}
