import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Kiki, starPath } from '../art/Kiki';
import { Item, PAINT, PaintKey } from '../art/items';
import { ropeAtFeet, ropePhase, shuffle } from '../logic';
import { praise, say, sfx } from '../sound';
import { color } from '../theme';
import { useBounce, useLayout, useReduceMotion, useWobble } from '../ui/kit';
import { COLOUR_NAME } from '../names';
import type { GameProps } from '../screens/Play';

/** Progress as stars along the top. */
export function Stars({ n, total }: { n: number; total: number }) {
  // landscape: one row between the top buttons; upright: under them, in two rows when there are many
  const { width, height } = useWindowDimensions();
  const tall = height > width;
  const perRow = tall && total > 8 ? Math.ceil(total / 2) : total;
  const s = Math.max(20, Math.min(40, Math.floor((width - (tall ? 32 : 200)) / perRow - 5)));
  return (
    <View style={[styles.stars, tall && styles.starsTall]} pointerEvents="none" accessibilityLabel={`${n} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <Svg key={i} width={s} height={s} viewBox="0 0 20 20">
          <Path d={i < n ? starPath(10, 10, 9.2, 4) : starPath(10, 10, 7.2, 3.2)} fill={i < n ? '#ffd23f' : 'rgba(255,255,255,.85)'} stroke={color.text} strokeOpacity={i < n ? 1 : 0.7} strokeWidth={1.4} strokeLinejoin="round" />
        </Svg>
      ))}
    </View>
  );
}

// ---------- S14a: bubbles ----------

const BUBBLE_TINTS = ['#9fdcf5', '#ffc6e0', '#c8f7c5', '#fff1a8', '#d8c8ff'];
type B = { id: number; x: number; r: number; tint: string; dur: number };

export function Bubbles({ goal, onDone }: GameProps & { goal: number }) {
  const [size, onLayout] = useLayout();
  const [list, setList] = useState<B[]>([]);
  const [popped, setPopped] = useState(0);
  const next = useRef(0);

  useEffect(() => {
    if (!size.w) return;
    const spawn = () => setList(l => (l.length >= 6 ? l : [...l, {
      id: next.current++, x: 80 + Math.random() * (size.w - 160), r: 40 + Math.random() * 30,
      tint: BUBBLE_TINTS[next.current % BUBBLE_TINTS.length], dur: 5200 + Math.random() * 2500,
    }]));
    spawn();
    const t = setInterval(spawn, 850);
    return () => clearInterval(t);
  }, [size.w]);

  useEffect(() => {
    if (popped >= goal) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
  }, [popped, goal, onDone]);

  const remove = (id: number) => setList(l => l.filter(b => b.id !== id));
  return (
    <View style={[styles.fill, { backgroundColor: '#bde0fe' }]} onLayout={onLayout}>
      <Stars n={Math.min(popped, goal)} total={goal} />
      {size.h > 0 && list.map(b => (
        <Bubble key={b.id} b={b} h={size.h} onGone={() => remove(b.id)} onPop={() => { setPopped(p => p + 1); if ((popped + 1) % 5 === 0) praise(); }} />
      ))}
    </View>
  );
}

function Bubble({ b, h, onGone, onPop }: { b: B; h: number; onGone: () => void; onPop: () => void }) {
  const y = useState(() => new Animated.Value(h + b.r))[0];
  const pop = useState(() => new Animated.Value(0))[0];
  const sway = useState(() => new Animated.Value(0))[0];
  const done = useRef(false);
  const still = useReduceMotion();
  useEffect(() => {
    const rise = Animated.timing(y, { toValue: -b.r * 2, duration: b.dur, easing: Easing.linear, useNativeDriver: false });
    rise.start(({ finished }) => finished && !done.current && onGone());
    const s = Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 1, duration: 900, useNativeDriver: false }),
      Animated.timing(sway, { toValue: -1, duration: 900, useNativeDriver: false }),
    ]));
    if (!still) s.start();
    return () => { rise.stop(); s.stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = () => {
    if (done.current) return;
    done.current = true;
    sfx('pop');
    onPop();
    Animated.timing(pop, { toValue: 1, duration: 220, useNativeDriver: false }).start(onGone);
  };
  return (
    <Animated.View
      style={{
        position: 'absolute', left: b.x - b.r, width: b.r * 2, height: b.r * 2,
        opacity: pop.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [
          { translateY: y },
          { translateX: sway.interpolate({ inputRange: [-1, 1], outputRange: [-14, 14] }) },
          { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) },
        ],
      }}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Gelembung" onPressIn={tap} style={{ flex: 1 }}>
        <Svg width={b.r * 2} height={b.r * 2} viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={46} fill={b.tint} opacity={0.55} stroke="#fff" strokeWidth={4} />
          <Circle cx={34} cy={32} r={10} fill="#fff" opacity={0.9} />
          <Circle cx={66} cy={70} r={5} fill="#fff" opacity={0.6} />
        </Svg>
      </Pressable>
    </Animated.View>
  );
}

// ---------- S14b: jump rope ----------

const PERIOD = 1900;
const AIR_MS = 750;

export function JumpRope({ goal, onDone }: GameProps & { goal: number }) {
  const [size, onLayout] = useLayout();
  const [phase, setPhase] = useState(1);
  const [hops, setHops] = useState(0);
  const jump = useState(() => new Animated.Value(0))[0];
  const airUntil = useRef(0);
  const hopsRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const start = Date.now();
    let prev = 0;
    const tick = () => {
      const t = Date.now() - start;
      setPhase(ropePhase(t, PERIOD));
      if (ropeAtFeet(prev, t, PERIOD) && hopsRef.current < goal) {
        if (Date.now() < airUntil.current) {
          hopsRef.current += 1;
          setHops(hopsRef.current);
          sfx('star');
          if (hopsRef.current % 3 === 0) praise();
        } else {
          sfx('tap');
        }
      }
      prev = t;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [goal]);

  useEffect(() => {
    if (hops >= goal) {
      const t = setTimeout(onDone, 600);
      return () => clearTimeout(t);
    }
  }, [hops, goal, onDone]);

  const hop = () => {
    if (Date.now() < airUntil.current) return;
    airUntil.current = Date.now() + AIR_MS;
    sfx('jump');
    Animated.sequence([
      Animated.timing(jump, { toValue: -110, duration: AIR_MS / 2, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      Animated.timing(jump, { toValue: 0, duration: AIR_MS / 2, easing: Easing.in(Easing.quad), useNativeDriver: false }),
    ]).start();
  };

  const kikiSize = Math.min(size.h * 0.42, 260);
  const feetY = size.h - 70;
  const headY = feetY - kikiSize * 0.95;
  const handY = feetY - kikiSize * 0.55;
  const x1 = size.w / 2 - kikiSize * 1.1, x2 = size.w / 2 + kikiSize * 1.1;
  const cy = feetY + 30 + (headY - 90 - (feetY + 30)) * phase; // control point: under the feet at 0, over the head at 1
  const rope = `M${x1} ${handY} Q${size.w / 2} ${2 * cy - handY} ${x2} ${handY}`;
  const front = phase < 0.35;
  const ropeSvg = (
    <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h} pointerEvents="none">
      <Path d={rope} fill="none" stroke="#ef476f" strokeWidth={8} strokeLinecap="round" />
    </Svg>
  );

  return (
    <Pressable style={[styles.fill, { backgroundColor: color['tile-motor'] }]} onPressIn={hop} onLayout={onLayout} accessibilityLabel="Ketuk untuk melompat" accessibilityRole="button">
      <Stars n={hops} total={goal} />
      {size.w > 0 && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h} pointerEvents="none">
            <Rect x={0} y={feetY + 10} width={size.w} height={size.h} fill="#8fd18c" />
            <Rect x={x1 - 14} y={handY - 10} width={28} height={feetY - handY + 20} rx={10} fill="#8d6e63" />
            <Rect x={x2 - 14} y={handY - 10} width={28} height={feetY - handY + 20} rx={10} fill="#8d6e63" />
          </Svg>
          {!front && ropeSvg}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: size.w / 2 - kikiSize / 2, top: feetY - kikiSize * 0.92, transform: [{ translateY: jump }] }}>
            <Kiki size={kikiSize} mood={hops > 0 ? 'wow' : 'happy'} outfit={{ shoes: 'sneakers' }} />
          </Animated.View>
          {front && ropeSvg}
        </>
      )}
    </Pressable>
  );
}

// ---------- S14c: colours (tap the colour you hear) ----------

const COLOURS: PaintKey[] = ['red', 'yellow', 'green', 'blue', 'purple', 'orange'];

/** The colour asked for, as a balloon Kiki holds: the game still works with the narrator off. */
function Balloon({ c, size }: { c: string; size: number }) {
  return (
    <Svg width={size} height={size * 1.6} viewBox="0 0 60 96">
      <Path d="M30 63 Q24 74 32 84 Q37 91 30 96" fill="none" stroke="#655877" strokeWidth={1.5} />
      <Path d="M26.5 63 L33.5 63 L30 57 Z" fill={c} />
      <Ellipse cx={30} cy={30} rx={25} ry={29} fill={c} stroke="rgba(43,33,64,.25)" strokeWidth={1.5} />
      <Ellipse cx={21} cy={19} rx={5} ry={8} fill="#fff" opacity={0.45} />
    </Svg>
  );
}

export function Colours({ rounds, onDone }: GameProps & { rounds: number }) {
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const plan = useMemo(() => {
    const targets = shuffle(COLOURS).slice(0, rounds);
    return targets.map(t => ({ target: t, options: shuffle([t, ...shuffle(COLOURS.filter(c => c !== t)).slice(0, 2)]) }));
  }, [rounds]);
  const wob = [useWobble(), useWobble(), useWobble()];
  const cur = plan[Math.min(round, plan.length - 1)];
  const [size, onLayout] = useLayout();
  const float = useBounce(true, 6, 1600);
  const tall = size.h > size.w;
  const kiki = tall ? Math.max(90, Math.min(170, size.w * 0.42)) : Math.max(90, Math.min(200, size.h * 0.3));
  const blob = tall ? Math.min(150, (size.w - 72) / 3) : Math.max(90, Math.min(190, size.h * 0.42, (size.w - kiki - 160) / 3 - 30));

  useEffect(() => {
    if (round >= rounds) { onDone(); return; }
    const t = setTimeout(() => say(`q_${cur.target}` as const), round === 0 ? 1900 : 500);
    return () => clearTimeout(t);
  }, [round, rounds, cur.target, onDone]);

  const pick = (c: PaintKey, k: number) => {
    if (locked || round >= rounds) return;
    if (c === cur.target) {
      setLocked(true);
      sfx('match');
      praise();
      setTimeout(() => { setLocked(false); setRound(r => r + 1); }, 1300);
    } else {
      sfx('wrong');
      wob[k][1]();
      say('again');
    }
  };

  return (
    <View style={[styles.fill, styles.center, { backgroundColor: '#fff4e0' }, tall && { justifyContent: 'flex-start', paddingTop: 150 }]} onLayout={onLayout}>
      <Stars n={round} total={rounds} />
      {size.w > 0 && <View style={{ flexDirection: 'row', gap: tall ? 20 : 30, paddingLeft: tall ? 0 : kiki + 40 }}>
        {cur.options.map((c, k) => (
          <Animated.View key={`${round}-${c}`} style={{ transform: [{ rotate: wob[k][0] }] }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Warna ${COLOUR_NAME[c]}`} onPress={() => pick(c, k)} style={({ pressed }) => pressed && { transform: [{ scale: 0.92 }] }}>
              <Item id={`blob_${c}`} size={blob} />
            </Pressable>
          </Animated.View>
        ))}
      </View>}
      {size.w > 0 && (
        <View
          style={{ position: 'absolute', bottom: 10, left: 24, alignItems: 'center' }}
          pointerEvents="none"
          accessible
          accessibilityLabel={`Kiki memegang balon ${COLOUR_NAME[cur.target]}`}
        >
          <Animated.View key={round} style={{ transform: [{ translateY: float }], marginBottom: -kiki * 0.42, marginLeft: kiki * 0.7 }}>
            <Balloon c={PAINT[cur.target]} size={kiki * 0.75} />
          </Animated.View>
          <Kiki size={kiki} mood="wow" />
        </View>
      )}
      <View style={{ position: 'absolute', bottom: 0, right: 0, opacity: 0.35 }} pointerEvents="none">
        <Svg width={260} height={130} viewBox="0 0 100 50">
          {Object.values(PAINT).map((p, i) => <Path key={p} d={`M${6 + i * 6} 50 A${44 - i * 6} ${44 - i * 6} 0 0 1 ${94 - i * 6} 50`} fill="none" stroke={p} strokeWidth={6} />)}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  stars: { position: 'absolute', top: 22, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 4, zIndex: 5 },
  starsTall: { top: 84, flexWrap: 'wrap', paddingHorizontal: 16 },
});
