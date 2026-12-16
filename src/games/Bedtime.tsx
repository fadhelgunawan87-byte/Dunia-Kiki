import { ReactNode, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Kiki, Outfit, starPath } from '../art/Kiki';
import { ClothingIcon, Item } from '../art/items';
import { praise, say, sfx } from '../sound';
import { Draggable, DropSpot, useBounce, useLayout } from '../ui/kit';
import type { GameProps } from '../screens/Play';
import { Stars } from './Motor';

// S15: bath, pyjamas, teeth, story, lights off. One thing on screen at a time.

type Step = 'bath' | 'pyjama' | 'teeth' | 'story' | 'light' | 'night';
const STEPS: Step[] = ['bath', 'pyjama', 'teeth', 'story', 'light', 'night'];

export function Bedtime({ onDone }: GameProps) {
  const [size, onLayout] = useLayout();
  const [step, setStep] = useState<Step>('bath');
  const [busy, setBusy] = useState(false);
  const [outfit, setOutfit] = useState<Outfit>({});
  const [bubbles, setBubbles] = useState(false);
  const bounce = useBounce(!busy && (step === 'story' || step === 'light'), 10, 800);

  const advance = (to: Step, voice: Parameters<typeof say>[0] | null, wait = 1400) => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setStep(to);
      if (voice) say(voice);
    }, wait);
  };

  useEffect(() => {
    if (step !== 'night') return;
    say('bed_night');
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [step, onDone]);

  // upright, the width is what limits Kiki and the thing to drag
  const tall = size.h > size.w;
  const kikiSize = Math.min(size.h * 0.55, 300, size.w * 0.6);
  const kx = size.w * (tall ? 0.34 : 0.38), ky = size.h * 0.55;
  // the window sits below the home button (and, upright, below the stars row)
  const winY = tall ? 140 : Math.max(size.h * 0.12, 92), winH = size.h * (tall ? 0.14 : 0.26);
  const itemX = size.w * (tall ? 0.8 : 0.78), itemY = size.h * 0.55, itemSize = Math.min(150, size.h * 0.28, size.w * 0.3);
  const near = (p: { x: number; y: number }) => Math.hypot(p.x - kx, p.y - ky) < kikiSize * 0.55;
  const dark = step === 'night';

  const dragStep = (label: string, child: ReactNode, onHit: () => void) => (
    <Draggable
      key={step}
      label={label}
      x={itemX}
      y={itemY}
      size={itemSize}
      hint
      onDrop={p => (near(p) ? { to: { x: kx + kikiSize * 0.15, y: ky - kikiSize * 0.05 }, then: onHit } : null)}
    >
      {child}
    </Draggable>
  );

  return (
    <View style={[styles.fill, { backgroundColor: dark ? '#1b1a3a' : '#cdb4f6' }]} onLayout={onLayout}>
      <Stars n={STEPS.indexOf(step)} total={5} />
      {size.w > 0 && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h} pointerEvents="none">
            {/* window with the moon, the bed */}
            <Rect x={size.w * 0.06} y={winY} width={size.w * 0.16} height={winH} rx={10} fill={dark ? '#0d0c24' : '#2d2a6e'} stroke="#fff" strokeWidth={6} />
            <Path d={starPath(size.w * 0.11, winY + winH * 0.3, 9, 4)} fill="#fee440" />
            <Path d={starPath(size.w * 0.18, winY + winH * 0.7, 6, 3)} fill="#fee440" />
            <Rect x={0} y={size.h * 0.82} width={size.w} height={size.h * 0.18} fill={dark ? '#2a2850' : '#9d8ce0'} />
            <Rect x={kx - kikiSize * 0.75} y={ky + kikiSize * 0.25} width={kikiSize * 1.5} height={kikiSize * 0.32} rx={16} fill={dark ? '#3d3b6e' : '#ff9fb2'} />
            <Rect x={kx - kikiSize * 0.8} y={ky + kikiSize * 0.05} width={kikiSize * 0.18} height={kikiSize * 0.55} rx={10} fill={dark ? '#4a3f35' : '#b5835a'} />
            {dark && [[0.3, 0.1], [0.5, 0.2], [0.7, 0.08], [0.85, 0.3], [0.62, 0.35]].map(([x, y], i) => (
              <Path key={i} d={starPath(size.w * x, size.h * y, 10, 4)} fill="#fee440" />
            ))}
          </Svg>
          <View accessibilityLabel="Kiki" pointerEvents="none" style={{ position: 'absolute', left: kx - kikiSize / 2, top: ky - kikiSize / 2, width: kikiSize, height: kikiSize }}>
            <Kiki size={kikiSize} mood={dark || step === 'light' ? 'sleepy' : 'happy'} outfit={outfit} bubbles={bubbles} />
          </View>
          <DropSpot x={kx} y={ky} w={kikiSize * 0.8} h={kikiSize * 0.95} label="Berikan ke Kiki" />

          {!busy && step === 'bath' && dragStep('Spons', <Item id="sponge" size={itemSize} />, () => {
            sfx('splash');
            setBubbles(true);
            praise();
            advance('pyjama', 'bed_pyjama', 1800);
          })}
          {!busy && step === 'pyjama' && dragStep('Piyama', <ClothingIcon slot="top" kind="pyjama" size={itemSize} />, () => {
            setBubbles(false);
            setOutfit({ top: 'pyjama', shoes: 'slippers' });
            praise();
            advance('teeth', 'bed_teeth');
          })}
          {!busy && step === 'teeth' && dragStep('Sikat gigi', <Item id="toothbrush" size={itemSize} />, () => {
            sfx('scrub');
            setOutfit(o => ({ ...o, held: 'toothbrush' }));
            setTimeout(() => setOutfit(o => ({ ...o, held: undefined })), 1500);
            advance('story', 'bed_story', 1800);
          })}
          {!busy && step === 'story' && (
            <Tap label="Buku cerita" x={itemX} y={itemY} size={itemSize} bounce={bounce} onPress={() => {
              sfx('flip');
              setOutfit(o => ({ ...o, held: 'book' }));
              say('bed_story_text');
              setBusy(true);
              setTimeout(() => { setOutfit(o => ({ ...o, held: undefined })); setBusy(false); setStep('light'); say('bed_light'); }, 6200);
            }}>
              <Item id="book" size={itemSize} />
            </Tap>
          )}
          {!busy && step === 'light' && (
            <Tap label="Lampu" x={itemX} y={itemY} size={itemSize} bounce={bounce} onPress={() => { sfx('click'); setStep('night'); }}>
              <Item id="lamp" size={itemSize} />
            </Tap>
          )}
        </>
      )}
    </View>
  );
}

function Tap({ label, x, y, size, bounce, onPress, children }: { label: string; x: number; y: number; size: number; bounce: Animated.Value; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }}>
      <Animated.View style={{ transform: [{ translateY: bounce }] }}>{children}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
});
