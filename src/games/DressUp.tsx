import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import { Acc, Hat, Kiki, Outfit, Shoes, Top } from '../art/Kiki';
import { ClothingIcon, Item } from '../art/items';
import { praise, say, sfx } from '../sound';
import { color, radius, shadow } from '../theme';
import { Draggable, DropSpot, IconButton, useLayout, useReduceMotion } from '../ui/kit';
import { CLOTHES_NAME, nameOf } from '../names';
import type { GameProps } from '../screens/Play';

// S16: drag clothes onto Kiki. "rain": raincoat, boots and umbrella make the rain stop.

type Slot = 'hat' | 'top' | 'shoes' | 'acc' | 'held';
type Piece = { slot: Slot; kind: string };

const WARDROBE: Record<Exclude<Slot, 'held'>, string[]> = {
  hat: ['cap', 'beanie', 'party', 'crown', 'flower'] satisfies Hat[],
  top: ['tee_red', 'tee_blue', 'stripes', 'dots'] satisfies Top[],
  shoes: ['sneakers', 'slippers', 'boots'] satisfies Shoes[],
  acc: ['glasses', 'bowtie', 'scarf'] satisfies Acc[],
};
const TAB_ICON: Record<Exclude<Slot, 'held'>, Piece> = {
  hat: { slot: 'hat', kind: 'party' }, top: { slot: 'top', kind: 'tee_red' }, shoes: { slot: 'shoes', kind: 'sneakers' }, acc: { slot: 'acc', kind: 'glasses' },
};
const RAIN: Piece[] = [{ slot: 'top', kind: 'raincoat' }, { slot: 'shoes', kind: 'boots' }, { slot: 'held', kind: 'umbrella' }];

function Rain() {
  const y = useState(() => new Animated.Value(0))[0];
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    const a = Animated.loop(Animated.timing(y, { toValue: 1, duration: 700, easing: Easing.linear, useNativeDriver: false }));
    a.start();
    return () => a.stop();
  }, [y, still]);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-60, 0] }) }] }]}>
      <Svg width="100%" height="120%">
        {Array.from({ length: 60 }, (_, i) => {
          const x = ((i * 137) % 100), yy = ((i * 61) % 100);
          return <Line key={i} x1={`${x}%`} y1={`${yy}%`} x2={`${x - 0.6}%`} y2={`${yy + 4}%`} stroke="#9fdcf5" strokeWidth={4} strokeLinecap="round" />;
        })}
      </Svg>
    </Animated.View>
  );
}

export function DressUp({ variant, onDone }: GameProps & { variant: 'play' | 'rain' }) {
  const [size, onLayout] = useLayout();
  const [outfit, setOutfit] = useState<Outfit>({});
  const [tab, setTab] = useState<Exclude<Slot, 'held'>>('hat');
  const rain = variant === 'rain';
  const dressed = rain && RAIN.every(p => (outfit as Record<string, string | undefined>)[p.slot] === p.kind);

  useEffect(() => {
    if (!dressed) return;
    say('rain_done');
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [dressed, onDone]);

  const kikiSize = Math.min(size.h * 0.62, 340);
  const kx = size.w * (rain ? 0.4 : 0.5), ky = size.h * 0.47;
  const tray: Piece[] = rain ? RAIN.filter(p => (outfit as Record<string, string | undefined>)[p.slot] !== p.kind) : WARDROBE[tab].map(kind => ({ slot: tab, kind }));
  const itemSize = Math.min(110, size.h * 0.2);
  const tabSize = Math.max(48, Math.min(76, (size.h - 110) / 4 - 14));

  const wear = (p: Piece) => {
    sfx('snap');
    setOutfit(o => ({ ...o, [p.slot]: p.kind }));
    if (rain || Object.keys(outfit).length % 2 === 0) praise();
  };

  return (
    <View style={[styles.fill, { backgroundColor: rain ? (dressed ? '#bde0fe' : '#9aa5b1') : color['tile-dressup'] }]} onLayout={onLayout}>
      {rain && !dressed && <Rain />}
      {rain && dressed && (
        <View style={{ position: 'absolute', right: 40, top: 40 }} pointerEvents="none"><Item id="rainbow" size={260} /></View>
      )}
      {size.w > 0 && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h} pointerEvents="none">
            <Rect x={0} y={ky + kikiSize * 0.42} width={size.w} height={size.h} fill={rain ? '#6c8a5c' : '#f4c66a'} />
          </Svg>
          <View accessibilityLabel="Kiki" pointerEvents="none" style={{ position: 'absolute', left: kx - kikiSize / 2, top: ky - kikiSize / 2, width: kikiSize, height: kikiSize }}>
            <Kiki size={kikiSize} outfit={outfit} mood={rain && !dressed ? 'sad' : 'happy'} />
          </View>
          <DropSpot x={kx} y={ky} w={kikiSize * 0.8} h={kikiSize * 0.95} label="Pakaikan ke Kiki" />
          {!rain && (
            <View style={styles.tabs}>
              {(Object.keys(WARDROBE) as (keyof typeof WARDROBE)[]).map(t => (
                <Pressable
                  key={t}
                  accessibilityRole="button"
                  accessibilityLabel={{ hat: 'Topi', top: 'Baju', shoes: 'Sepatu', acc: 'Aksesori' }[t]}
                  aria-selected={t === tab}
                  onPress={() => { sfx('tap'); setTab(t); }}
                  style={[styles.tab, shadow.card, { width: tabSize, height: tabSize }, t === tab && { borderColor: color.accent }]}
                >
                  <ClothingIcon slot={TAB_ICON[t].slot} kind={TAB_ICON[t].kind} size={tabSize * 0.74} />
                </Pressable>
              ))}
            </View>
          )}
          {!rain && (
            <View style={styles.tools}>
              <IconButton icon="undo" label="Lepas semua" onPress={() => setOutfit({})} />
              <IconButton icon="check" label="Selesai" onPress={onDone} size={80} bg={color.accent} tint={color['on-accent']} />
            </View>
          )}
          {tray.map((p, k) => {
            const x = rain ? size.w * 0.8 : size.w / 2 + (k - (tray.length - 1) / 2) * (itemSize + 24);
            const y = rain ? size.h * (0.25 + RAIN.indexOf(p) * 0.25) : size.h - itemSize / 2 - 16;
            return (
              <Draggable
                key={`${tab}-${p.kind}`}
                label={nameOf(CLOTHES_NAME, p.kind)}
                x={x}
                y={y}
                size={itemSize}
                hint={rain && k === 0}
                onDrop={pt => (Math.hypot(pt.x - kx, pt.y - ky) < kikiSize * 0.6 ? { to: { x: kx, y: ky }, then: () => wear(p) } : null)}
              >
                <View style={[styles.slot, shadow.card]}>
                  <ClothingIcon slot={p.slot} kind={p.kind} size={itemSize * 0.86} />
                </View>
              </Draggable>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  tabs: { position: 'absolute', left: 16, top: 90, gap: 14 },
  tab: { borderRadius: radius.md, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff' },
  tools: { position: 'absolute', right: 16, top: 90, gap: 14, alignItems: 'center' },
  slot: { flex: 1, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,.85)', alignItems: 'center', justifyContent: 'center' },
});
