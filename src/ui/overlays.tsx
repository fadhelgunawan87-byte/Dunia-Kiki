import { ComponentRef, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Kiki, starPath } from '../art/Kiki';
import { sfx, say } from '../sound';
import { color, radius, shadow, text } from '../theme';
import { IconButton, PrimaryButton, useBounce, useReduceMotion } from './kit';

// ---------- S17: celebration ----------

const CONFETTI = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#ff9770'];

const makeConfetti = () => Array.from({ length: 28 }, (_, i) => ({
  left: Math.random() * 100, delay: Math.random() * 900, size: 12 + Math.random() * 14, c: CONFETTI[i % CONFETTI.length], star: i % 3 === 0,
}));

function Confetti() {
  const [pieces] = useState(makeConfetti);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => <Piece key={i} {...p} />)}
    </View>
  );
}

function Piece({ left, delay, size, c, star }: { left: number; delay: number; size: number; c: string; star: boolean }) {
  const y = useState(() => new Animated.Value(-40))[0];
  useEffect(() => {
    const a = Animated.timing(y, { toValue: 900, duration: 2600, delay, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [y, delay]);
  return (
    <Animated.View style={{ position: 'absolute', left: `${left}%`, transform: [{ translateY: y }, { rotate: `${left * 7}deg` }] }}>
      <Svg width={size} height={size} viewBox="0 0 20 20">
        {star ? <Path d={starPath(10, 10, 10, 4)} fill={c} /> : <Rect x={2} y={5} width={16} height={10} rx={3} fill={c} />}
      </Svg>
    </Animated.View>
  );
}

/** Dialog card that keeps >= 12px from every screen edge: tighter padding on small phones. */
function useCard() {
  const { width, height } = useWindowDimensions();
  const tight = width < 420 || height < 420;
  return { tight, width, height, card: [styles.card, { padding: tight ? 16 : 24, minWidth: Math.min(360, width - 24) }] };
}

export function Celebration({ onReplay, onExit }: { onReplay: () => void; onExit: () => void }) {
  const bounce = useBounce(true, 24, 600);
  const still = useReduceMotion();
  const { height, card } = useCard();
  useEffect(() => {
    sfx('success');
    const t = setTimeout(() => say('done'), 700);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={[StyleSheet.absoluteFill, styles.dim]} accessibilityViewIsModal>
      {!still && <Confetti />}
      <View style={[card, shadow.pop]}>
        <Animated.View style={{ transform: [{ translateY: bounce }] }}>
          <Kiki size={Math.min(180, height * 0.32, height - 240)} mood="wow" />
        </Animated.View>
        <Text style={text('display')}>Hore!</Text>
        <View style={[styles.row, { alignItems: 'center' }]}>
          <IconButton icon="home" label="Kembali ke menu" onPress={onExit} size={72} />
          <IconButton icon="replay" label="Main lagi" onPress={onReplay} size={112} bg={color.accent} tint={color['on-accent']} />
        </View>
      </View>
    </View>
  );
}

// ---------- S06: parent gate ----------

const WORDS = ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
const HOLD_MS = 2000;

function makePuzzle() {
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5).slice(0, 3);
  return { target: nums[Math.floor(Math.random() * 3)], options: nums };
}

/** Hold a number, named in words, for 2 s. A two-year-old can neither read the word nor wait. */
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [round, setRound] = useState(0);
  const [{ target, options }, setPuzzle] = useState(makePuzzle);
  const progress = useState(() => new Animated.Value(0))[0];
  const anim = useRef<Animated.CompositeAnimation | null>(null);
  const [holding, setHolding] = useState<number | null>(null);
  const first = useRef<ComponentRef<typeof Pressable>>(null);
  const instruction = useRef<ComponentRef<typeof Text>>(null);
  const { tight, width, card } = useCard();
  const gap = tight ? 16 : 24, num = Math.min(104, (width - 24 - (tight ? 32 : 48) - 2 * gap) / 3);

  // Focus starts inside the gate, and again after a wrong answer swaps the numbers.
  // Web: keyboard focus on the first number. Phones: TalkBack/VoiceOver reads the instruction first.
  useEffect(() => {
    if (Platform.OS === 'web') { first.current?.focus(); return; }
    const t = setTimeout(() => instruction.current && AccessibilityInfo.sendAccessibilityEvent(instruction.current, 'focus'), 300);
    return () => clearTimeout(t);
  }, [round]);

  const start = (n: number) => {
    setHolding(n);
    progress.setValue(0);
    anim.current = Animated.timing(progress, { toValue: 1, duration: HOLD_MS, useNativeDriver: false });
    anim.current.start(({ finished }) => {
      if (!finished) return;
      if (n === target) { sfx('match'); onPass(); }
      else { sfx('wrong'); setRound(r => r + 1); setPuzzle(makePuzzle()); setHolding(null); }
    });
  };
  const stop = () => { anim.current?.stop(); setHolding(null); progress.setValue(0); };

  // Escape closes the gate on web, like any dialog
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <View style={[StyleSheet.absoluteFill, styles.dim]} accessibilityViewIsModal>
      <View style={[card, shadow.pop, { gap: tight ? 10 : 16 }]}>
        <Text style={text('lg')}>Untuk orang tua</Text>
        <Text ref={instruction} style={[text('base', color['text-muted']), { textAlign: 'center' }]}>
          Tekan dan tahan angka <Text style={{ color: color.text, fontWeight: '900' }}>{WORDS[target - 1].toUpperCase()}</Text> selama 2 detik.
        </Text>
        <View style={[styles.row, { gap }]}>
          {options.map((n, i) => (
            <Pressable
              key={`${round}-${n}`}
              ref={i === 0 ? first : undefined}
              accessibilityRole="button"
              accessibilityLabel={`Angka ${n}`}
              onPressIn={() => start(n)}
              onPressOut={stop}
              style={[styles.num, { width: num, height: num }, holding === n && { borderColor: color.accent }]}
            >
              {holding === n && (
                <Animated.View style={[styles.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
              )}
              <Text style={text('display')}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <PrimaryButton label="Batal" icon="close" onPress={onCancel} style={{ backgroundColor: color['text-muted'] }} />
      </View>
    </View>
  );
}

// ---------- portrait: ask to turn the phone ----------

function TurnPhone() {
  const still = useReduceMotion();
  const turn = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (still) { turn.setValue(1); return; }
    const a = Animated.loop(Animated.sequence([
      Animated.delay(500),
      Animated.timing(turn, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      Animated.delay(900),
      Animated.timing(turn, { toValue: 0, duration: 0, useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [still, turn]);
  return (
    <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] }) }] }}>
      <Svg width={76} height={76} viewBox="0 0 40 40">
        <Rect x={11} y={3} width={18} height={34} rx={4} fill={color.surface} stroke={color.text} strokeWidth={2.4} />
        <Circle cx={20} cy={32} r={1.8} fill={color.text} />
      </Svg>
    </Animated.View>
  );
}

/** The games are laid out for a landscape screen. Upright, ask to turn the phone; a parent can carry on anyway. */
export function RotateHint({ onSkip }: { onSkip: () => void }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.rotate]} accessibilityViewIsModal>
      <Kiki size={150} mood="wow" />
      <TurnPhone />
      <Text style={[text('xl'), { textAlign: 'center' }]}>Putar HP ke samping</Text>
      <Text style={[text('base', color['text-muted']), { textAlign: 'center' }]}>Dunia Kiki dimainkan dengan layar mendatar.</Text>
      <PrimaryButton label="Tetap main tegak" onPress={onSkip} style={{ backgroundColor: color['text-muted'], marginTop: 8 }} />
    </View>
  );
}

// ---------- S07: time's up ----------

export function TimeUp({ onUnlock }: { onUnlock: () => void }) {
  useEffect(() => { say('timeup'); }, []);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color.overlay, alignItems: 'center', justifyContent: 'center', gap: 16 }]} accessibilityViewIsModal>
      <Svg width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', top: 40, right: 80 }}>
        <Path d="M62 12 A38 38 0 1 0 88 66 A30 30 0 1 1 62 12 Z" fill="#fee440" />
      </Svg>
      {[[80, 60], [200, 120], [620, 80], [500, 40], [720, 200]].map(([x, y], i) => (
        <Svg key={i} width={24} height={24} viewBox="0 0 20 20" style={{ position: 'absolute', left: x, top: y }}>
          <Path d={starPath(10, 10, 10, 4)} fill="#fee440" />
        </Svg>
      ))}
      <Kiki size={160} mood="sleepy" outfit={{ top: 'pyjama' }} />
      <Text style={text('xl', color['on-accent'])}>Waktunya istirahat!</Text>
      <Text style={text('base', color['on-accent'])}>Waktu main habis. Sampai jumpa lagi.</Text>
      <PrimaryButton label="Buka (orang tua)" icon="lock" onPress={onUnlock} />
    </View>
  );
}

export function Dot({ on }: { on: boolean }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={on ? 7 : 5} fill={on ? color.accent : color['heart-off']} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  rotate: { backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32, zIndex: 200 },
  dim: { backgroundColor: 'rgba(43,33,64,.55)', alignItems: 'center', justifyContent: 'center', padding: 12, zIndex: 100 },
  card: { backgroundColor: color.surface, borderRadius: radius.lg, padding: 24, alignItems: 'center', minWidth: 360 },
  row: { flexDirection: 'row', gap: 24, marginTop: 8 },
  num: {
    borderRadius: radius.md, borderWidth: 4, borderColor: color.border, backgroundColor: color.bg,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: color['tile-jigsaw'] },
});
