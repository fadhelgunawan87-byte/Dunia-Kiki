// Pure game logic. No React, no RN: tested with `node --test tests/`.

export type Rand = () => number;

/** Seeded PRNG so puzzles and tests are repeatable. */
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: readonly T[], rand: Rand = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick `pairs` keys and return each twice, shuffled. */
export function dealPairs(keys: readonly string[], pairs: number, rand: Rand = Math.random): string[] {
  const picked = shuffle(keys, rand).slice(0, Math.min(pairs, keys.length));
  return shuffle([...picked, ...picked], rand);
}

/** Grid for `n` cards, landscape: fewest empty cells first, then as square as possible. */
export function gridFor(n: number): { cols: number; rows: number } {
  let best = { cols: n, rows: 1 };
  const cost = (g: { cols: number; rows: number }) => (g.cols * g.rows - n) * 100 + (g.cols - g.rows);
  for (let rows = 1; rows <= n; rows++) {
    const g = { cols: Math.ceil(n / rows), rows };
    if (g.cols < rows) break;
    if (cost(g) < cost(best)) best = g;
  }
  return best;
}

export type Point = { x: number; y: number };
export type Target = { id: string; x: number; y: number; accepts: readonly string[] | '*' };

/**
 * Nearest target within `radius` of `p`. `ok` says whether it takes `key`.
 * Null when nothing is near: the item springs home without a "wrong" sound.
 */
export function findDrop(p: Point, targets: readonly Target[], key: string, radius: number): { target: Target; ok: boolean } | null {
  let best: Target | null = null;
  let bestD = radius;
  for (const t of targets) {
    const d = Math.hypot(t.x - p.x, t.y - p.y);
    if (d <= bestD) { best = t; bestD = d; }
  }
  if (!best) return null;
  return { target: best, ok: best.accepts === '*' || best.accepts.includes(key) };
}

/** Screen timer. Wall clock on purpose: it survives the app being killed. */
export function timerLeft(endsAt: number | null, now: number): number | null {
  if (endsAt == null) return null;
  return Math.max(0, endsAt - now);
}

export function formatLeft(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- jigsaw ----------

/** Knob directions for inner edges. h[r][c]: edge under piece (r,c). v[r][c]: edge right of piece (r,c). +1 = knob points down/right. */
export function jigsawEdges(cols: number, rows: number, rand: Rand) {
  const h = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, () => (rand() < 0.5 ? 1 : -1)));
  const v = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, () => (rand() < 0.5 ? 1 : -1)));
  return { h, v };
}

/** Knob sign (+1 out, -1 in, 0 flat) for each side of piece (r,c), clockwise from top. */
export function pieceSides(r: number, c: number, cols: number, rows: number, e: ReturnType<typeof jigsawEdges>) {
  const top = r === 0 ? 0 : -e.h[r - 1][c];
  const right = c === cols - 1 ? 0 : e.v[r][c];
  const bottom = r === rows - 1 ? 0 : e.h[r][c];
  const left = c === 0 ? 0 : -e.v[r][c - 1];
  return [top, right, bottom, left] as const;
}

const KNOB: [number, number][][] = [
  [[0.37, 0]],
  [[0.4, 0.1], [0.28, 0.28], [0.5, 0.28]],
  [[0.72, 0.28], [0.6, 0.1], [0.63, 0]],
];

function edgePath(x0: number, y0: number, x1: number, y1: number, k: number): string {
  if (k === 0) return `L${x1} ${y1}`;
  const L = Math.hypot(x1 - x0, y1 - y0);
  const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
  const nx = dy, ny = -dx; // outward normal for a clockwise walk (y down)
  const at = ([t, u]: [number, number]) => {
    const px = x0 + t * L * dx + u * k * L * nx;
    const py = y0 + t * L * dy + u * k * L * ny;
    return `${+px.toFixed(2)} ${+py.toFixed(2)}`;
  };
  return `L${at(KNOB[0][0])} C${KNOB[1].map(at).join(' ')} C${KNOB[2].map(at).join(' ')} L${x1} ${y1}`;
}

/** Closed outline of piece (r,c) in image coordinates. Piece cell is w x h. */
export function piecePath(r: number, c: number, w: number, h: number, sides: readonly number[]): string {
  const x = c * w, y = r * h;
  return [
    `M${x} ${y}`,
    edgePath(x, y, x + w, y, sides[0]),
    edgePath(x + w, y, x + w, y + h, sides[1]),
    edgePath(x + w, y + h, x, y + h, sides[2]),
    edgePath(x, y + h, x, y, sides[3]),
    'Z',
  ].join(' ');
}

// ---------- jump rope ----------

/** Rope height 0 (bottom, at the feet) .. 1 (top) for a time in a cycle of `period` ms. */
export function ropePhase(t: number, period: number): number {
  const p = (t % period) / period;
  return (1 + Math.cos(2 * Math.PI * p)) / 2; // 1 at p=0, 0 at p=.5
}

/** The rope passes the feet once per cycle, half way through. */
export function ropeAtFeet(prevT: number, t: number, period: number): boolean {
  const half = period / 2;
  const a = Math.floor((prevT - half) / period);
  const b = Math.floor((t - half) / period);
  return b > a;
}
