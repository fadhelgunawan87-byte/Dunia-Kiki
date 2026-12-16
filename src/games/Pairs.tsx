import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Item, ItemId } from '../art/items';
import { starPath } from '../art/Kiki';
import { dealPairs, gridFor } from '../logic';
import { praise, sfx } from '../sound';
import { color, radius, shadow } from '../theme';
import { useLayout } from '../ui/kit';
import { ITEM_NAME, nameOf } from '../names';
import type { GameProps } from '../screens/Play';

// S10: flip two cards, keep them open when they match. No timer, no fail.

export function Pairs({ set, pairs, onDone }: GameProps & { set: readonly ItemId[]; pairs: number }) {
  const deck = useMemo(() => dealPairs(set, pairs) as ItemId[], [set, pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [size, onLayout] = useLayout();
  const busy = useRef(false);

  // upright: the grid turns on its side, and the room left for the top buttons moves from the sides to the top
  const tall = size.h > size.w;
  const g = gridFor(deck.length);
  const { cols, rows } = tall ? { cols: g.rows, rows: g.cols } : g;
  const gap = 16;
  const cardH = Math.min((size.h - (tall ? 200 : 120) - gap * (rows - 1)) / rows, ((size.w - (tall ? 32 : 200) - gap * (cols - 1)) / cols) * 1.25);
  const cardW = cardH / 1.25;

  useEffect(() => {
    if (matched.size === deck.length && deck.length) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
  }, [matched, deck.length, onDone]);

  const flip = (i: number) => {
    if (busy.current || open.includes(i) || matched.has(i)) return;
    sfx('flip');
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    busy.current = true;
    const [a, b] = next;
    if (deck[a] === deck[b]) {
      setTimeout(() => {
        sfx('match');
        praise();
        setMatched(m => new Set([...m, a, b]));
        setOpen([]);
        busy.current = false;
      }, 450);
    } else {
      setTimeout(() => { setOpen([]); busy.current = false; }, 1100);
    }
  };

  return (
    <View style={styles.fill} onLayout={onLayout}>
      {cardH > 0 && (
        <View style={[styles.grid, { width: cols * cardW + (cols - 1) * gap, gap }]}>
          {deck.map((id, i) => (
            <Card key={i} id={id} w={cardW} h={cardH} up={open.includes(i) || matched.has(i)} done={matched.has(i)} onPress={() => flip(i)} />
          ))}
        </View>
      )}
    </View>
  );
}

function Card({ id, w, h, up, done, onPress }: { id: ItemId; w: number; h: number; up: boolean; done: boolean; onPress: () => void }) {
  const turn = useState(() => new Animated.Value(up ? 1 : 0))[0];
  const bump = useState(() => new Animated.Value(1))[0];
  const [face, setFace] = useState(up);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    // squash to zero width, swap the face, grow back
    Animated.timing(turn, { toValue: 0.5, duration: 110, useNativeDriver: false }).start(() => {
      setFace(up);
      Animated.timing(turn, { toValue: up ? 1 : 0, duration: 110, useNativeDriver: false }).start();
    });
  }, [up, turn]);
  useEffect(() => {
    if (done) Animated.sequence([
      Animated.timing(bump, { toValue: 1.12, duration: 140, useNativeDriver: false }),
      Animated.spring(bump, { toValue: 1, useNativeDriver: false }),
    ]).start();
  }, [done, bump]);
  const scaleX = turn.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 1] });
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={face ? `Kartu ${nameOf(ITEM_NAME, id)}` : 'Kartu tertutup'} onPress={onPress}>
      <Animated.View style={[styles.card, shadow.card, { width: w, height: h, transform: [{ scaleX }, { scale: bump }] }, face ? styles.face : styles.back, done && styles.done]}>
        {face ? (
          <Item id={id} size={w * 0.8} />
        ) : (
          <Svg width={w * 0.7} height={w * 0.7} viewBox="0 0 100 100">
            <Rect x={6} y={6} width={88} height={88} rx={16} fill="none" stroke="rgba(255,255,255,.4)" strokeWidth={4} strokeDasharray="6 8" />
            <Path d={starPath(50, 52, 30, 13)} fill="#ffd23f" />
          </Svg>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color['tile-pairs'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  card: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 4 },
  back: { backgroundColor: color.accent, borderColor: '#fff' },
  face: { backgroundColor: '#fff', borderColor: '#fff' },
  done: { borderColor: '#06d6a0' },
});
