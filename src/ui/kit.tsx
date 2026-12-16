import { ComponentRef, createContext, ReactNode, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, LayoutChangeEvent, PanResponder, Platform, Pressable, StyleProp, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { sfx } from '../sound';
import { color, radius, shadow, text, touch } from '../theme';
import type { Point } from '../logic';

// ---------- icons: original glyphs, 24x24 ----------

const GLYPH = {
  back: 'M15 5 L8 12 L15 19',
  prev: 'M15 5 L8 12 L15 19',
  next: 'M9 5 L16 12 L9 19',
  home: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10',
  search: 'M10.5 4 A6.5 6.5 0 1 1 10.4 4 Z M15.5 15.5 L20 20',
  heart: 'M12 20 C5 15 3 11 4.5 8 C6 5 10 5 12 8 C14 5 18 5 19.5 8 C21 11 19 15 12 20 Z',
  sound: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 Q18 12 16 15 M18.5 7 Q22 12 18.5 17',
  check: 'M5 12.5 L10 17 L19 7',
  undo: 'M9 7 L4 11 L9 15 M4 11 H14 A5 5 0 0 1 14 21 H10',
  trash: 'M5 7 H19 M9 7 V4 H15 V7 M7 7 L8 20 H16 L17 7',
  camera: 'M4 8 H8 L10 5 H14 L16 8 H20 V19 H4 Z M12 10 A3.5 3.5 0 1 1 11.9 10 Z',
  replay: 'M19 12 A7 7 0 1 1 16.5 6.6 M19 4 V9 H14',
  close: 'M6 6 L18 18 M18 6 L6 18',
  play: 'M8 5 L19 12 L8 19 Z',
  lock: 'M7 11 V8 A5 5 0 0 1 17 8 V11 M5 11 H19 V20 H5 Z',
};
export type GlyphName = keyof typeof GLYPH;

export function Glyph({ name, size = 32, c = color.text, filled = false }: { name: GlyphName; size?: number; c?: string; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={GLYPH[name]} fill={filled ? c : 'none'} stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Gear({ size, c }: { size: number; c: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {Array.from({ length: 8 }, (_, i) => (
        <Rect key={i} x={10.5} y={2} width={3} height={5} rx={1} fill={c} transform={`rotate(${i * 45} 12 12)`} />
      ))}
      <Circle cx={12} cy={12} r={6.5} fill="none" stroke={c} strokeWidth={2.6} />
      <Circle cx={12} cy={12} r={2.2} fill={c} />
    </Svg>
  );
}

export function IconButton({
  icon, label, onPress, size = touch.min, tint = color.text, bg = color.surface, filled, style, disabled,
}: {
  icon: GlyphName | 'settings'; label: string; onPress: () => void; size?: number; tint?: string; bg?: string; filled?: boolean;
  style?: StyleProp<ViewStyle>; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => { sfx('tap'); onPress(); }}
      hitSlop={8}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' },
        shadow.card,
        pressed && { transform: [{ scale: 0.92 }] },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {icon === 'settings' ? <Gear size={size * 0.52} c={tint} /> : <Glyph name={icon} size={size * 0.5} c={tint} filled={filled} />}
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, icon, style }: { label: string; onPress: () => void; icon?: GlyphName; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => { sfx('tap'); onPress(); }}
      style={({ pressed }) => [styles.primary, shadow.card, pressed && { transform: [{ scale: 0.95 }] }, style]}
    >
      {icon && <Glyph name={icon} size={28} c={color['on-accent']} filled={icon === 'play'} />}
      <Text style={text('lg', color['on-accent'])}>{label}</Text>
    </Pressable>
  );
}

export function Banner({ label }: { label: string }) {
  const narrow = useWindowDimensions().width < 600;
  return (
    <View style={[styles.banner, narrow && { paddingHorizontal: 20 }]}>
      <Text style={text(narrow ? 'lg' : 'xl', color['on-accent'])}>{label}</Text>
    </View>
  );
}

/** Screen taller than wide: a phone held upright. Only on web; the app itself is locked to landscape. */
export function useTall() {
  const { width, height } = useWindowDimensions();
  return height > width;
}

// ---------- layout ----------

/**
 * Content that an overlay covers. While `hidden`, screen readers skip it and, on web, `inert`
 * takes it out of keyboard focus, so Tab cannot reach buttons behind a modal.
 */
export function Behind({ hidden, children }: { hidden: boolean; children: ReactNode }) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = ref.current as unknown as { inert?: boolean } | null; // a DOM node on web
    if (el) el.inert = hidden;
  }, [hidden]);
  return (
    <View
      ref={ref}
      style={{ flex: 1 }}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      accessibilityElementsHidden={hidden}
    >
      {children}
    </View>
  );
}

/** Size of a view, for games that place everything in their own coordinates. */
export function useLayout() {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (Math.abs(width - size.w) > 1 || Math.abs(height - size.h) > 1) setSize({ w: width, h: height });
  };
  return [size, onLayout] as const;
}

// ---------- reduce motion ----------

const motion = { reduce: false, subs: new Set<() => void>() };
const setReduce = (v: boolean) => { motion.reduce = v; motion.subs.forEach(f => f()); };
AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);

/** The system "Reduce motion" setting. When on, decorative loops (bounce, confetti, rain) stay still. */
export function useReduceMotion() {
  return useSyncExternalStore(f => { motion.subs.add(f); return () => { motion.subs.delete(f); }; }, () => motion.reduce, () => false);
}

// ---------- tap to place ----------
// Every drag also works without dragging (WCAG 2.5.7): tap a thing to pick it up, then tap where it goes.

type Picked = { key: string; place: (p: Point) => void } | null;
const PickCtx = createContext<{ picked: Picked; setPicked: (p: Picked | ((cur: Picked) => Picked)) => void }>({ picked: null, setPicked: () => {} });

/** Wraps one game round so at most one thing is picked up at a time. */
export function PickArea({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<Picked>(null);
  return <PickCtx.Provider value={{ picked, setPicked }}>{children}</PickCtx.Provider>;
}

/** A place a picked-up thing can go, centred on (x, y). Shown with a dashed outline only while something is picked up. */
export function DropSpot({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  const { picked } = useContext(PickCtx);
  if (!picked) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => picked.place({ x, y })}
      style={[styles.spot, { left: x - w / 2, top: y - h / 2, width: w, height: h }]}
    />
  );
}

// ---------- drag ----------

export type DropResult = { to: Point; then: () => void } | 'wrong' | null;

/**
 * Something a child drags. Centre starts at (x, y) in the parent's coordinates.
 * onDrop gets the centre where it was let go: snap to `to` and call `then`, or spring home.
 */
export function Draggable({
  x, y, size, w = size, h = size, restScale = 1, onDrop, children, label, hint,
}: {
  x: number; y: number; size?: number; w?: number; h?: number; restScale?: number;
  onDrop: (p: Point) => DropResult; children: ReactNode; label: string; hint?: boolean;
}) {
  const pan = useState(() => new Animated.ValueXY())[0];
  const scale = useState(() => new Animated.Value(restScale))[0];
  const [dragging, setDragging] = useState(false);
  const busy = useRef(false);
  const drop = useRef(onDrop);
  const home = useRef({ x, y });
  const key = useId();
  const { picked, setPicked } = useContext(PickCtx);
  const isPicked = picked?.key === key;
  const tapped = useRef(() => {});
  useEffect(() => {
    drop.current = onDrop;
    home.current = { x, y };
    tapped.current = toggle;
  });
  // let go of the pick if this thing leaves the screen
  useEffect(() => () => setPicked(cur => (cur?.key === key ? null : cur)), [key, setPicked]);

  const still = useReduceMotion();
  const nudge = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!hint || still || isPicked) { nudge.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(nudge, { toValue: 1, duration: 500, useNativeDriver: false }),
      Animated.timing(nudge, { toValue: 0, duration: 500, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [hint, still, isPicked, nudge]);

  /** `byTap`: placed with a tap on a DropSpot, so a miss says so instead of silently springing back. */
  function finish(p: Point | null, byTap = false) {
    const r = p ? drop.current(p) : null;
    Animated.spring(scale, { toValue: r && r !== 'wrong' ? 1 : restScale, useNativeDriver: false }).start();
    if (r && r !== 'wrong') {
      busy.current = true;
      setPicked(cur => (cur?.key === key ? null : cur));
      sfx('snap');
      Animated.spring(pan, { toValue: { x: r.to.x - home.current.x, y: r.to.y - home.current.y }, friction: 7, useNativeDriver: false }).start(() => {
        setDragging(false);
        r.then();
      });
    } else {
      if (r === 'wrong' || (byTap && !r)) sfx('wrong');
      Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start(() => setDragging(false));
    }
  }

  function toggle() {
    if (busy.current) return;
    sfx('tap');
    setPicked(isPicked ? null : { key, place: p => finish(p, true) });
  }

  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => !busy.current,
      onMoveShouldSetPanResponder: () => !busy.current,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        sfx('tap');
        setDragging(true);
        Animated.spring(scale, { toValue: Math.max(1.05, restScale * 1.12), useNativeDriver: false }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_e, g) => {
        if (Math.hypot(g.dx, g.dy) >= 10) return finish({ x: home.current.x + g.dx, y: home.current.y + g.dy });
        finish(null); // a tap, not a drag: pick it up (or put it back)
        tapped.current();
      },
      onPanResponderTerminate: () => finish(null),
    }),
  );

  return (
    <Animated.View
      accessible
      focusable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Ketuk, lalu ketuk tujuannya"
      aria-selected={isPicked}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={e => e.nativeEvent.actionName === 'activate' && toggle()}
      onKeyDown={e => {
        if (e.nativeEvent.key === 'Enter' || e.nativeEvent.key === ' ') { e.preventDefault(); toggle(); }
      }}
      {...responder.panHandlers}
      style={{
        position: 'absolute', left: x - w! / 2, top: y - h! / 2, width: w, height: h, zIndex: dragging ? 50 : 10,
        transform: [
          { translateX: pan.x },
          { translateY: Animated.add(pan.y, nudge.interpolate({ inputRange: [0, 1], outputRange: [0, -10] })) },
          { scale },
        ],
      }}
    >
      {isPicked && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.picked, { borderWidth: 6 / restScale }]} />}
      {children}
    </Animated.View>
  );
}

/** Gentle wobble for a target that got the wrong thing. */
export function useWobble() {
  const v = useState(() => new Animated.Value(0))[0];
  const go = () => {
    v.setValue(0);
    Animated.sequence([10, -10, 6, -6, 0].map(toValue => Animated.timing(v, { toValue, duration: 60, useNativeDriver: false }))).start();
  };
  return [v.interpolate({ inputRange: [-10, 10], outputRange: ['-6deg', '6deg'] }), go] as const;
}

/** Bounce loop for idle characters. */
export function useBounce(on = true, height = 12, ms = 700) {
  const v = useState(() => new Animated.Value(0))[0];
  const still = useReduceMotion();
  useEffect(() => {
    if (!on || still) { v.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: -height, duration: ms / 2, useNativeDriver: false }),
      Animated.timing(v, { toValue: 0, duration: ms / 2, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [on, still, v, height, ms]);
  return v;
}

const styles = StyleSheet.create({
  primary: {
    minHeight: touch.min, paddingHorizontal: 32, borderRadius: radius.pill, backgroundColor: color.accent,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  spot: {
    position: 'absolute', zIndex: 5, borderRadius: radius.md, borderWidth: 5, borderStyle: 'dashed',
    borderColor: color.accent, backgroundColor: 'rgba(255,255,255,.35)',
  },
  picked: { borderRadius: radius.md, borderColor: color.accent, backgroundColor: 'rgba(255,255,255,.55)' },
  banner: { alignSelf: 'center', paddingHorizontal: 32, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: color.accent },
});
