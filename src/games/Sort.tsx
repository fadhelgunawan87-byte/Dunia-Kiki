import { useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import type { Bin } from '../activities';
import { Item, ItemId, ShapeHole } from '../art/items';
import { findDrop, shuffle } from '../logic';
import { praise, say } from '../sound';
import { color } from '../theme';
import { Draggable, DropSpot, useLayout, useWobble } from '../ui/kit';
import { BIN_NAME, ITEM_NAME, nameOf } from '../names';
import type { GameProps } from '../screens/Play';

// S13: drag each thing to the bin that takes it. Wrong bin: wobble, spring back, "coba lagi".

function BinArt({ bin, size }: { bin: Bin; size: number }) {
  const { item, paint, shape } = bin.look;
  if (shape) return <ShapeHole shape={shape} size={size} />;
  if (item) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Item id={item} size={size} />
        {paint && (
          <Svg width={size * 0.36} height={size * 0.36} viewBox="0 0 40 40" style={{ position: 'absolute', bottom: size * 0.1 }}>
            <Circle cx={20} cy={20} r={17} fill={paint} stroke="#fff" strokeWidth={4} />
          </Svg>
        )}
      </View>
    );
  }
  // a plate in the bin's colour
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx={50} cy={56} rx={46} ry={34} fill="#fff" stroke={paint} strokeWidth={8} />
      <Ellipse cx={50} cy={56} rx={30} ry={20} fill={paint} opacity={0.25} />
    </Svg>
  );
}

function BinView({ bin, x, y, size, wobble }: { bin: Bin; x: number; y: number; size: number; wobble: Animated.AnimatedInterpolation<string> }) {
  return (
    <Animated.View accessibilityLabel={`Tempat ${nameOf(BIN_NAME, bin.id)}`} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: [{ rotate: wobble }] }}>
      <BinArt bin={bin} size={size} />
    </Animated.View>
  );
}

export function Sort({ bins, items, onDone }: GameProps & { bins: readonly Bin[]; items: readonly ItemId[] }) {
  const [size, onLayout] = useLayout();
  const order = useMemo(() => shuffle(items.map((id, i) => ({ id, i }))), [items]);
  const [placed, setPlaced] = useState<Map<number, string>>(new Map()); // item index -> bin id
  const wobbles = [useWobble(), useWobble(), useWobble(), useWobble()];

  useEffect(() => {
    if (placed.size === items.length) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
  }, [placed, items.length, onDone]);

  // landscape: things in a row along the top; upright: in rows of three, bins across the bottom
  const tall = size.h > size.w;
  const binSize = tall ? Math.min((size.w - 32) / bins.length - 12, size.h * 0.22, 220) : Math.min(size.w / (bins.length + 1), size.h * 0.36, 220);
  const itemSize = tall ? Math.min(120, (size.w - 32) / 3 - 24, size.h * 0.12) : Math.min(size.w / (items.length + 2), size.h * 0.2, 120);
  const binY = size.h - binSize / 2 - 24;
  // landscape: spread the things from 88px in from each side (the top buttons end at 80), so none sits under one
  const pad = 88 + itemSize / 2, step = items.length > 1 ? (size.w - 2 * pad) / (items.length - 1) : 0;
  const binX = (k: number) => (tall ? 16 + ((size.w - 32) / bins.length) * (k + 0.5) : (size.w / (bins.length + 1)) * (k + 1));
  const targets = bins.map((b, k) => ({ id: b.id, x: binX(k), y: binY, accepts: b.accepts }));

  return (
    <View style={styles.fill} onLayout={onLayout}>
      {size.w > 0 && (
        <>
          {bins.map((b, k) => <BinView key={b.id} bin={b} x={binX(k)} y={binY} size={binSize} wobble={wobbles[k][0]} />)}
          {bins.map((b, k) => <DropSpot key={`s${b.id}`} x={binX(k)} y={binY} w={binSize} h={binSize} label={`Taruh di tempat ${nameOf(BIN_NAME, b.id)}`} />)}
          {/* things already sorted sit on their bin, a little smaller */}
          {[...placed.entries()].map(([i, binId], n) => {
            const k = bins.findIndex(b => b.id === binId);
            const inBin = [...placed.entries()].filter(([, b]) => b === binId).findIndex(([j]) => j === i);
            const ox = ((inBin % 3) - 1) * binSize * 0.22, oy = -binSize * 0.12 - Math.floor(inBin / 3) * binSize * 0.12;
            return (
              <View key={`p${i}-${n}`} pointerEvents="none" style={{ position: 'absolute', left: binX(k) + ox - itemSize * 0.35, top: binY + oy - itemSize * 0.35 }}>
                <Item id={items[i]} size={itemSize * 0.7} />
              </View>
            );
          })}
          {order.map(({ id, i }, k) => {
            if (placed.has(i)) return null;
            const x = tall ? 16 + ((size.w - 32) / 3) * ((k % 3) + 0.5) : items.length > 1 ? pad + step * k : size.w / 2;
            const y = tall ? 130 + Math.floor(k / 3) * (itemSize + 28) + itemSize / 2 : 110 + (k % 2) * Math.min(80, size.h * 0.12);
            return (
              <Draggable
                key={`d${i}`}
                label={nameOf(ITEM_NAME, id)}
                x={x}
                y={y}
                size={itemSize}
                hint={placed.size === 0 && k === 0}
                onDrop={p => {
                  const hit = findDrop(p, targets, id, binSize * 0.6);
                  if (!hit) return null;
                  const kk = bins.findIndex(b => b.id === hit.target.id);
                  if (!hit.ok) { wobbles[kk][1](); say('again'); return 'wrong'; }
                  return { to: { x: hit.target.x, y: hit.target.y - binSize * 0.12 }, then: () => { praise(); setPlaced(m => new Map(m).set(i, hit.target.id)); } };
                }}
              >
                <Item id={id} size={itemSize} />
              </Draggable>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color['tile-sort'] },
});
