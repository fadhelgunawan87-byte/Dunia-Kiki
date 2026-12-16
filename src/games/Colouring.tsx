import { ComponentRef, memo, useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { ItemG, ItemId, Item } from '../art/items';
import { LINEART, at } from '../art/scenes';
import { saveArt } from '../saveArt';
import { say, sfx } from '../sound';
import { color, radius, shadow } from '../theme';
import { IconButton, useLayout } from '../ui/kit';
import { ITEM_NAME, nameOf, PAINT_NAME } from '../names';
import type { GameProps } from '../screens/Play';

// S12: colour under the line art with brush, marker, crayon or eraser; stamp stickers; undo, clear, save.

const VW = 400, VH = 300;
type Tool = 'brush' | 'marker' | 'crayon' | 'eraser';
type Op =
  | { kind: 'stroke'; tool: Tool; c: string; pts: number[] }
  | { kind: 'stamp'; id: ItemId; x: number; y: number };

const PALETTE = ['#e63946', '#ff7f11', '#ffc300', '#8ac926', '#2a9d4b', '#4cc9f0', '#1d7bd8', '#8e44c9', '#ff70a6', '#8d6e63', '#2b2140', '#ffd6a5'];
const STICKERS: ItemId[] = ['s_star', 's_heart', 'flower', 'sun', 'butterfly', 'rainbow'];
const WIDTH: Record<Tool, number> = { brush: 24, marker: 9, crayon: 15, eraser: 34 };
const MAX_PTS = 600; // per stroke, so a long scribble stays cheap to draw

function pathOf(pts: number[]) {
  if (pts.length < 2) return '';
  let d = `M${pts[0]} ${pts[1]}`;
  if (pts.length === 2) return d + ` L${pts[0] + 0.1} ${pts[1]}`; // a tap draws a dot
  for (let i = 2; i < pts.length; i += 2) d += ` L${pts[i]} ${pts[i + 1]}`;
  return d;
}

function StrokeEl({ op }: { op: Extract<Op, { kind: 'stroke' }> }) {
  return (
    <Path
      d={pathOf(op.pts)}
      fill="none"
      stroke={op.tool === 'eraser' ? '#ffffff' : op.c}
      strokeWidth={WIDTH[op.tool]}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={op.tool === 'crayon' ? 0.7 : 1}
      strokeDasharray={op.tool === 'crayon' ? '1 2.5' : undefined}
    />
  );
}

const Done = memo(function Done({ ops }: { ops: Op[] }) {
  return (
    <G>
      {ops.map((op, i) => (op.kind === 'stroke'
        ? <StrokeEl key={i} op={op} />
        : <G key={i}>{at(op.x - 35, op.y - 35, 0.7, <ItemG id={op.id} />)}</G>))}
    </G>
  );
});

function ToolIcon({ tool, c, size }: { tool: Tool; c: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {tool === 'brush' && <G><Rect x={17} y={4} width={6} height={20} rx={3} fill="#b5835a" /><Path d="M14 24 H26 Q26 36 20 38 Q14 36 14 24 Z" fill={c} /></G>}
      {tool === 'marker' && <G><Rect x={13} y={4} width={14} height={22} rx={3} fill="#6c757d" /><Path d="M15 26 H25 L22 36 H18 Z" fill={c} /></G>}
      {tool === 'crayon' && <G><Rect x={14} y={6} width={12} height={22} rx={2} fill={c} /><Rect x={14} y={12} width={12} height={4} fill="rgba(0,0,0,.25)" /><Path d="M14 28 H26 L20 38 Z" fill={c} /></G>}
      {tool === 'eraser' && <G transform="rotate(-30 20 20)"><Rect x={8} y={12} width={24} height={16} rx={3} fill="#ff9fb2" /><Rect x={8} y={12} width={9} height={16} rx={3} fill="#e0e0e0" /></G>}
    </Svg>
  );
}

export function Colouring({ page, onDone }: GameProps & { page: keyof typeof LINEART; id: string }) {
  const [size, onLayout] = useLayout();
  const [ops, setOps] = useState<Op[]>([]);
  const [cur, setCur] = useState<number[] | null>(null);
  const [tool, setTool] = useState<Tool>('brush');
  const [c, setC] = useState(PALETTE[0]);
  const [sticker, setSticker] = useState<ItemId | null>(null);
  const [flash, setFlash] = useState(false);
  const cleared = useRef<Op[] | null>(null);
  const canvasRef = useRef<ComponentRef<typeof View>>(null);
  const st = useRef({ tool, c, sticker, scale: 1, sx: 0, sy: 0, pts: [] as number[] });

  // Landscape: canvas between the tool rail (left), sticker tray (right) and palette (bottom).
  // Small landscape phones (colours would be < 44px wide between rail and tray): the palette takes the full width
  // and the rail, tray and canvas sit above it, the tools 2x2.
  // Upright: actions under the top buttons, then the canvas, a row of tools, a row of stickers, the palette in two rows.
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const tall = size.h > size.w;
  const landTool = clamp((size.h - 100) / 4 - 12, 48, 76), landStick = clamp((size.h - 100) / 3 - 10, 44, 72);
  const between = size.w - landTool - 32 - landStick * 2 - 42;
  const compact = !tall && between / PALETTE.length < 44;
  // each colour's touch area is its whole slot, edge to edge and >= 48px tall; the dot sits in the middle
  const pitch = Math.min(58, tall ? Math.floor((size.w - 32) / 6) : (compact ? size.w - 32 : between) / PALETTE.length);
  const swatch = clamp(pitch - 6, 28, compact ? 40 : 50); // compact: keep the palette row 48px tall, the rest is for the canvas
  const slotH = Math.max(48, swatch * 1.2);
  const side = size.h - 108 - slotH; // compact: height for the rail, tray and canvas, from y 84 to above the palette
  const toolSize = tall ? clamp((size.w - 68) / 4, 44, 64) : compact ? clamp((side - 12) / 2, 44, 64) : landTool;
  // stickers upright and on small landscape phones: the touch area is the whole cell, edge to edge, the card in the middle
  const cell = tall ? (size.w - 16) / 6 : compact ? (size.h - 104 - slotH) / 3 : landStick;
  const cellH = tall ? 60 : cell, edge = tall || compact;
  const stickSize = edge ? Math.min(cell - 8, 64) : landStick;
  const railW = (compact ? toolSize * 2 + 12 : toolSize) + 32, trayW = cell * 2 + (edge ? 32 : 42);
  const stickTop = size.h - 8 - 2 * slotH - 12 - cellH, toolTop = stickTop - 12 - toolSize; // upright rows
  const canvasTop = tall ? 160 : 84;
  const availW = tall ? size.w - 44 : size.w - railW - trayW - 16;
  const availH = tall ? toolTop - 24 - canvasTop : compact ? side - 12 : size.h - 84 - swatch - 40;
  const cw = Math.max(0, Math.min(availW, (availH * VW) / VH));
  const ch = (cw * VH) / VW;
  const canvasLeft = tall ? (size.w - cw - 12) / 2 : railW + (availW - cw) / 2;
  useEffect(() => {
    Object.assign(st.current, { tool, c, sticker, scale: VW / Math.max(cw, 1) });
  });

  function commit() {
    const s = st.current;
    if (s.sticker || !s.pts.length) return;
    const pts = s.pts;
    s.pts = [];
    cleared.current = null;
    setOps(o => [...o, { kind: 'stroke', tool: s.tool, c: s.c, pts }]);
    setCur(null);
  }

  // eslint-disable-next-line react-hooks/refs -- handlers read refs only when a gesture fires, not during render
  const [responder] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => {
      const s = st.current;
      const x = e.nativeEvent.locationX * s.scale, y = e.nativeEvent.locationY * s.scale;
      s.sx = x; s.sy = y;
      if (s.sticker) {
        sfx('star');
        cleared.current = null;
        setOps(o => [...o, { kind: 'stamp', id: s.sticker!, x, y }]);
        s.pts = [];
        return;
      }
      s.pts = [Math.round(x), Math.round(y)];
      setCur(s.pts);
    },
    onPanResponderMove: (_e, g) => {
      const s = st.current;
      if (s.sticker || !s.pts.length || s.pts.length >= MAX_PTS * 2) return;
      const x = Math.round(s.sx + g.dx * s.scale), y = Math.round(s.sy + g.dy * s.scale);
      const lx = s.pts[s.pts.length - 2], ly = s.pts[s.pts.length - 1];
      if (Math.abs(x - lx) + Math.abs(y - ly) < 3) return;
      s.pts = [...s.pts, x, y];
      setCur(s.pts);
    },
    onPanResponderRelease: () => commit(),
    onPanResponderTerminate: () => commit(),
  }));

  const undo = () => {
    if (!ops.length && cleared.current) { setOps(cleared.current); cleared.current = null; return; }
    setOps(o => o.slice(0, -1));
  };
  const clear = () => { if (ops.length) { cleared.current = ops; setOps([]); sfx('whoosh'); } };
  const save = async () => {
    sfx('shutter');
    setFlash(true);
    setTimeout(() => setFlash(false), 250);
    try {
      if (await saveArt(canvasRef.current)) say('saved');
    } catch {}
  };

  return (
    <View style={styles.fill} onLayout={onLayout}>
      {cw > 0 && (
        <>
          <View style={tall ? [styles.rowTall, { top: toolTop }] : [styles.rail, { top: 84 }, compact && { width: toolSize * 2 + 12, flexDirection: 'row', flexWrap: 'wrap' }]}>
            {(['brush', 'marker', 'crayon', 'eraser'] as Tool[]).map(t => (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityLabel={{ brush: 'Kuas', marker: 'Spidol', crayon: 'Krayon', eraser: 'Penghapus' }[t]}
                aria-selected={!sticker && tool === t}
                onPress={() => { sfx('tap'); setTool(t); setSticker(null); }}
                style={[styles.tool, shadow.card, { width: toolSize, height: toolSize }, !sticker && tool === t && styles.on]}
              >
                <ToolIcon tool={t} c={c} size={toolSize * 0.7} />
              </Pressable>
            ))}
          </View>

          <View style={[styles.canvasWrap, shadow.card, { width: cw + 12, height: ch + 12, left: canvasLeft, top: canvasTop + (availH - ch) / 2 }]}>
            <View ref={canvasRef} collapsable={false} style={{ width: cw, height: ch }} {...responder.panHandlers} accessibilityLabel="Kanvas mewarnai">
              <Svg width={cw} height={ch} viewBox={`0 0 ${VW} ${VH}`} pointerEvents="none">
                <Rect x={0} y={0} width={VW} height={VH} fill="#ffffff" />
                <Done ops={ops} />
                {cur && <StrokeEl op={{ kind: 'stroke', tool, c, pts: cur }} />}
                {LINEART[page]()}
              </Svg>
              {flash && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: 0.8 }]} />}
            </View>
          </View>

          <View style={tall ? [styles.rowTall, { top: stickTop, gap: 0, left: 8, right: 8 }] : [styles.tray, { top: 84, width: cell * 2 + (edge ? 0 : 10) }, edge && { gap: 0 }]}>
            {STICKERS.map(s => (
              <Pressable
                key={s}
                accessibilityRole="button"
                accessibilityLabel={`Stiker ${nameOf(ITEM_NAME, s)}`}
                aria-selected={sticker === s}
                onPress={() => { sfx('tap'); setSticker(sticker === s ? null : s); }}
                style={{ width: cell, height: cellH, alignItems: 'center', justifyContent: 'center' }}
              >
                <View style={[styles.sticker, shadow.card, { width: stickSize, height: stickSize }, sticker === s && styles.on]}>
                  <Item id={s} size={stickSize * 0.66} />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={[styles.palette, tall ? { left: 16, right: 16, height: 2 * slotH, flexWrap: 'wrap' } : { left: compact ? 16 : railW, right: compact ? 16 : trayW, height: slotH + 8 }]}>
            {PALETTE.map(p => (
              <Pressable
                key={p}
                accessibilityRole="button"
                accessibilityLabel={`Warna ${nameOf(PAINT_NAME, p)}`}
                aria-selected={c === p}
                onPress={() => { sfx('tap'); setC(p); setSticker(null); if (tool === 'eraser') setTool('brush'); }}
                style={{ width: pitch, height: slotH, alignItems: 'center', justifyContent: 'center' }}
              >
                <Svg width={c === p ? swatch * 1.2 : swatch} height={c === p ? swatch * 1.2 : swatch} viewBox="0 0 60 60">
                  <Circle cx={30} cy={30} r={26} fill={p} stroke={c === p ? color.accent : '#fff'} strokeWidth={c === p ? 6 : 4} />
                </Svg>
              </Pressable>
            ))}
          </View>

          <View style={[styles.actions, tall && { top: 84 }]}>
            <IconButton icon="undo" label="Urungkan" onPress={undo} />
            <IconButton icon="trash" label="Hapus semua" onPress={clear} />
            <IconButton icon="camera" label="Simpan gambar" onPress={save} />
            <IconButton icon="check" label="Selesai" onPress={onDone} bg={color.accent} tint={color['on-accent']} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color['tile-colouring'] },
  rail: { position: 'absolute', left: 16, gap: 12 },
  rowTall: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'center', gap: 12 },
  tool: { borderRadius: radius.md, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff' },
  on: { borderColor: color.accent, transform: [{ scale: 1.08 }] },
  canvasWrap: { position: 'absolute', padding: 6, borderRadius: radius.sm, backgroundColor: '#fff' },
  tray: { position: 'absolute', right: 16, gap: 10, flexDirection: 'row', flexWrap: 'wrap' },
  sticker: { borderRadius: radius.md, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff' },
  palette: { position: 'absolute', bottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  actions: { position: 'absolute', top: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 14 },
});
