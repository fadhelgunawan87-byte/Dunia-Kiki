import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { SCENES } from '../art/scenes';
import { jigsawEdges, mulberry32, pieceSides, piecePath, shuffle } from '../logic';
import { praise } from '../sound';
import { color, radius } from '../theme';
import { Draggable, DropSpot, useLayout } from '../ui/kit';
import type { GameProps } from '../screens/Play';

// S11: drag pieces with real knobs onto a faint copy of the picture.

const SW = 300, SH = 200;

type Scene = keyof typeof SCENES;

function PieceSvg({ scene, r, c, cw, ch, m, path, s, clip }: { scene: Scene; r: number; c: number; cw: number; ch: number; m: number; path: string; s: number; clip: string }) {
  return (
    <Svg width={(cw + 2 * m) * s} height={(ch + 2 * m) * s} viewBox={`${c * cw - m} ${r * ch - m} ${cw + 2 * m} ${ch + 2 * m}`}>
      <Defs>
        <ClipPath id={clip}><Path d={path} /></ClipPath>
      </Defs>
      <G clipPath={`url(#${clip})`}>{SCENES[scene]()}</G>
      <Path d={path} fill="none" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    </Svg>
  );
}

export function Jigsaw({ scene, cols, rows, seed, onDone }: GameProps & { scene: Scene; cols: number; rows: number; seed: number }) {
  const [size, onLayout] = useLayout();
  const [placed, setPlaced] = useState<Set<number>>(new Set());
  const n = cols * rows;
  const cw = SW / cols, ch = SH / rows, m = Math.max(cw, ch) * 0.3;

  const pieces = useMemo(() => {
    const rand = mulberry32(seed);
    const e = jigsawEdges(cols, rows, rand);
    return Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      return { i, r, c, path: piecePath(r, c, cw, ch, pieceSides(r, c, cols, rows, e)) };
    });
  }, [cols, rows, seed, n, cw, ch]);
  const order = useMemo(() => shuffle(pieces.map(p => p.i), mulberry32(seed * 7 + 1)), [pieces, seed]);

  useEffect(() => {
    if (placed.size === n) {
      const t = setTimeout(onDone, 900);
      return () => clearTimeout(t);
    }
  }, [placed, n, onDone]);

  // board on the left, tray on the right; upright: board on top, tray under it
  const tall = size.h > size.w;
  const boardW = tall ? Math.min(size.w - 32, size.h * 0.42 * 1.5) : Math.min(size.w * 0.58, (size.h - 140) * 1.5);
  const s = boardW / SW;
  const bx = tall ? (size.w - boardW) / 2 : 40 + (size.w * 0.6 - 40 - boardW) / 2;
  const by = tall ? 92 : (size.h - SH * s) / 2 + 20;
  const tray = tall
    ? { x: 16, y: by + SH * s + 24, w: size.w - 32, h: size.h - (by + SH * s + 24) - 16 }
    : { x: bx + boardW + 24, y: 90, w: size.w - (bx + boardW + 24) - 16, h: size.h - 120 };
  // tray: the column count that gives the biggest pieces, up to full size
  const fit = (cols: number) => Math.min(1, (tray.h - 20) / Math.ceil(n / cols) / ((ch + 2 * m) * s), tray.w / cols / ((cw + 2 * m) * s));
  const trayCols = [1, 2, 3, 4].reduce((a, b) => (fit(b) > fit(a) ? b : a));
  const trayRows = Math.ceil(n / trayCols);
  const rest = fit(trayCols);

  return (
    <View style={styles.fill} onLayout={onLayout}>
      {size.w > 0 && (
        <>
          <View accessibilityLabel="Papan puzzle" style={[styles.board, { left: bx - 8, top: by - 8, width: SW * s + 16, height: SH * s + 16 }]} />
          <Svg style={{ position: 'absolute', left: bx, top: by }} width={SW * s} height={SH * s} viewBox={`0 0 ${SW} ${SH}`}>
            <G opacity={placed.size === n ? 1 : 0.22}>{SCENES[scene]()}</G>
            {placed.size < n && pieces.map(p => <Path key={p.i} d={p.path} fill="none" stroke="#fff" strokeWidth={1.5} strokeDasharray="4 4" />)}
            <Rect x={0} y={0} width={SW} height={SH} fill="none" stroke="#fff" strokeWidth={2} />
          </Svg>
          {pieces.filter(p => placed.has(p.i)).map(p => (
            <View key={`p${p.i}`} pointerEvents="none" style={{ position: 'absolute', left: bx + (p.c * cw - m) * s, top: by + (p.r * ch - m) * s }}>
              {placed.size < n && <PieceSvg scene={scene} r={p.r} c={p.c} cw={cw} ch={ch} m={m} path={p.path} s={s} clip={`jp-${scene}-${p.i}`} />}
            </View>
          ))}
          {pieces.filter(p => !placed.has(p.i)).map(p => (
            <DropSpot
              key={`s${p.i}`}
              x={bx + (p.c + 0.5) * cw * s}
              y={by + (p.r + 0.5) * ch * s}
              w={cw * s}
              h={ch * s}
              label={`Kotak baris ${p.r + 1} kolom ${p.c + 1}`}
            />
          ))}
          {order.map((idx, k) => {
            const p = pieces[idx];
            if (placed.has(p.i)) return null;
            const tc = k % trayCols, tr = Math.floor(k / trayCols);
            const hx = tray.x + (tray.w / trayCols) * (tc + 0.5);
            const hy = tray.y + (tray.h / trayRows) * (tr + 0.5);
            const tx = bx + (p.c * cw + cw / 2) * s, ty = by + (p.r * ch + ch / 2) * s;
            return (
              <Draggable
                key={`d${p.i}`}
                label={`Potongan puzzle ${p.i + 1}`}
                x={hx}
                y={hy}
                w={(cw + 2 * m) * s}
                h={(ch + 2 * m) * s}
                restScale={rest}
                onDrop={pt => (Math.hypot(pt.x - tx, pt.y - ty) < Math.min(cw, ch) * s * 0.5 + 30
                  ? { to: { x: tx, y: ty }, then: () => { praise(); setPlaced(x => new Set([...x, p.i])); } }
                  : null)}
              >
                <PieceSvg scene={scene} r={p.r} c={p.c} cw={cw} ch={ch} m={m} path={p.path} s={s} clip={`jd-${scene}-${p.i}`} />
              </Draggable>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color['tile-jigsaw'] },
  board: { position: 'absolute', backgroundColor: 'rgba(255,255,255,.35)', borderRadius: radius.sm },
});
