import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Activity, MECHANICS } from '../activities';
import { KikiG } from '../art/Kiki';
import { ItemG } from '../art/items';
import { LINEART, SCENES, at } from '../art/scenes';
import { sfx } from '../sound';
import { color, radius, shadow, text } from '../theme';

/** Small picture of an activity, 160x120. Children choose by picture, never by label. */
export function ActivityArt({ a }: { a: Activity }) {
  const c = a.content;
  let el;
  switch (c.kind) {
    case 'pairs':
      el = (
        <G>
          <Rect x={18} y={20} width={56} height={76} rx={10} fill="#fff" />
          <Rect x={86} y={24} width={56} height={76} rx={10} fill="#fff" transform="rotate(8 114 62)" />
          {at(22, 34, 0.48, <ItemG id={c.set[0]} />)}
          {at(92, 40, 0.48, <ItemG id={c.set[0]} />)}
        </G>
      );
      break;
    case 'jigsaw':
      el = (
        <G>
          {at(8, 10, 0.48, SCENES[c.scene]())}
          <Rect x={8} y={10} width={144} height={96} fill="none" stroke="#fff" strokeWidth={3} />
          <Path d="M104 58 H152 V106 H104 Z" fill="rgba(255,255,255,.75)" />
        </G>
      );
      break;
    case 'colouring':
      el = (
        <G>
          <Rect x={14} y={8} width={132} height={100} rx={8} fill="#fff" />
          {at(14, 8, 0.33, LINEART[c.page]())}
          <Path d="M108 110 L148 60" stroke="#ef476f" strokeWidth={12} strokeLinecap="round" />
        </G>
      );
      break;
    case 'sort':
      el = (
        <G>
          {at(50, 50, 0.6, c.bins[0].look.item ? <ItemG id={c.bins[0].look.item} /> : <Circle cx={50} cy={60} r={40} fill={c.bins[0].look.paint ?? '#fff'} />)}
          {at(10, 4, 0.45, <ItemG id={c.items[0]} />)}
          {at(100, 8, 0.42, <ItemG id={c.items[1]} />)}
        </G>
      );
      break;
    case 'bubbles':
      el = (
        <G>
          {[[40, 70, 26], [96, 46, 30], [128, 90, 16], [70, 26, 14]].map(([x, y, r]) => (
            <G key={x}><Circle cx={x} cy={y} r={r} fill="#e0f7ff" stroke="#70d6ff" strokeWidth={3} /><Circle cx={x - r / 3} cy={y - r / 3} r={r / 5} fill="#fff" /></G>
          ))}
        </G>
      );
      break;
    case 'jump':
      el = (
        <G>
          <Path d="M20 100 Q80 130 140 100" fill="none" stroke="#ef476f" strokeWidth={5} />
          {at(46, 8, 0.36, <KikiG mood="wow" />)}
        </G>
      );
      break;
    case 'colours':
      el = <G>{(['blob_red', 'blob_yellow', 'blob_blue'] as const).map((b, i) => at(6 + i * 50, 28 + (i % 2) * 12, 0.5, <ItemG id={b} />, b))}</G>;
      break;
    case 'bedtime':
      el = (
        <G>
          <Rect x={0} y={0} width={160} height={120} fill="#3d3b8e" />
          {at(104, 6, 0.42, <ItemG id="moon" />)}
          {at(30, 26, 0.42, <KikiG mood="sleepy" outfit={{ top: 'pyjama' }} />)}
        </G>
      );
      break;
    case 'dressup':
      el = c.variant === 'rain'
        ? <G>{at(32, 18, 0.45, <KikiG outfit={{ top: 'raincoat', shoes: 'boots', held: 'umbrella' }} />)}{[20, 50, 130, 146].map(x => <Path key={x} d={`M${x} ${20 + (x % 30)} l-4 12`} stroke="#4cc9f0" strokeWidth={4} strokeLinecap="round" />)}</G>
        : <G>{at(36, 18, 0.45, <KikiG outfit={{ hat: 'party', acc: 'bowtie' }} />)}</G>;
      break;
  }
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 120">
      {el}
    </Svg>
  );
}

export function ActivityTile({
  a, width, fav, onOpen, onFav,
}: { a: Activity; width: number; fav: boolean; onOpen: () => void; onFav: () => void }) {
  const pop = useState(() => new Animated.Value(1))[0];
  const tile = color[MECHANICS[a.mechanic].tile as keyof typeof color];
  const toggle = () => {
    sfx(fav ? 'tap' : 'star');
    Animated.sequence([
      Animated.timing(pop, { toValue: 1.4, duration: 120, useNativeDriver: false }),
      Animated.spring(pop, { toValue: 1, useNativeDriver: false }),
    ]).start();
    onFav();
  };
  return (
    <View style={{ width }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a.title}
        onPress={() => { sfx('tap'); onOpen(); }}
        style={({ pressed }) => [styles.tile, shadow.card, { backgroundColor: tile, height: width * 0.78 }, pressed && { transform: [{ scale: 0.95 }] }]}
      >
        <View style={styles.art}><ActivityArt a={a} /></View>
        <Text numberOfLines={1} style={[text('sm'), styles.label]}>{a.title}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={fav ? `Hapus ${a.title} dari favorit` : `Jadikan ${a.title} favorit`}
        accessibilityState={{ selected: fav }}
        onPress={toggle}
        hitSlop={12}
        style={styles.heart}
      >
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Svg width={34} height={34} viewBox="0 0 24 24">
            <Path
              d="M12 20 C5 15 3 11 4.5 8 C6 5 10 5 12 8 C14 5 18 5 19.5 8 C21 11 19 15 12 20 Z"
              fill={fav ? color['heart-on'] : '#fff'}
              stroke={fav ? color['heart-on'] : color['heart-off']}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
          </Svg>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, padding: 8, borderWidth: 3, borderColor: '#fff' },
  art: { flex: 1, borderRadius: radius.sm, overflow: 'hidden' },
  label: { textAlign: 'center', marginTop: 4 },
  heart: {
    position: 'absolute', top: -10, right: -10, width: 52, height: 52, borderRadius: 26, backgroundColor: color.surface,
    alignItems: 'center', justifyContent: 'center', ...shadow.card,
  },
});
