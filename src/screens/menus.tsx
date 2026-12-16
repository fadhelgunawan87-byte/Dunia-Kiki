import { useEffect, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { ACTIVITIES, Activity, MECHANICS, Mechanic } from '../activities';
import { Kiki } from '../art/Kiki';
import { HubBackdrop } from '../art/scenes';
import { formatLeft, timerLeft } from '../logic';
import { say, sfx } from '../sound';
import { useStore } from '../store';
import { color, radius, shadow, text } from '../theme';
import { Banner, IconButton, useBounce, useLayout, useTall } from '../ui/kit';
import { Dot } from '../ui/overlays';
import { ActivityArt, ActivityTile, Heart } from '../ui/Tile';

const PAGE = 6;

function Backdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
      <HubBackdrop />
    </Svg>
  );
}

// ---------- S01 ----------

export function TitleScreen({ onPlay }: { onPlay: () => void }) {
  const bounce = useBounce(true, 18, 900);
  const tall = useTall();
  useEffect(() => { say('hello'); }, []);
  return (
    <View style={styles.fill}>
      <Backdrop />
      <View style={[styles.titleRow, tall && { flexDirection: 'column', gap: 24 }]}>
        <Animated.View style={{ transform: [{ translateY: bounce }] }}>
          <Kiki size={tall ? 220 : 260} outfit={{ hat: 'party' }} />
        </Animated.View>
        <View style={{ alignItems: 'center', gap: 24 }}>
          <Text style={[text('display'), styles.logo]}>Dunia Kiki</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ayo main"
            onPress={() => { sfx('tap'); onPlay(); }}
            style={({ pressed }) => [styles.bigPlay, shadow.pop, pressed && { transform: [{ scale: 0.94 }] }]}
          >
            <View style={styles.playTriangle} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ---------- shared grid ----------

function Grid({ list, page, onOpen }: { list: readonly Activity[]; page: number; onOpen: (a: Activity) => void }) {
  const [size, onLayout] = useLayout();
  const cols = size.w < size.h ? 2 : 3, rows = PAGE / cols;
  const gap = size.h < 280 ? 14 : size.w < 400 ? 16 : 24;
  const tileW = Math.max(80, (size.w - gap * (cols - 1)) / cols);
  const tileH = Math.max(70, Math.min((size.h - gap * (rows - 1)) / rows - 6, tileW * 0.78));
  const items = list.slice(page * PAGE, page * PAGE + PAGE);
  return (
    <View style={styles.gridArea} onLayout={onLayout}>
      {size.w > 0 && (
        <View style={[styles.grid, { width: tileW * cols + gap * (cols - 1), gap }]}>
          {items.map(a => (
            <ActivityTile key={a.id} a={a} width={tileW} height={tileH} onOpen={() => onOpen(a)} />
          ))}
        </View>
      )}
    </View>
  );
}

function Paged({ list, page, setPage, onOpen }: { list: readonly Activity[]; page: number; setPage: (p: number) => void; onOpen: (a: Activity) => void }) {
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const p = Math.min(page, pages - 1);
  const go = (d: number) => { sfx('whoosh'); setPage((p + d + pages) % pages); };
  const tall = useTall();
  const dots = <View style={styles.dots}>{Array.from({ length: pages }, (_, i) => <Dot key={i} on={i === p} />)}</View>;
  if (tall) {
    return (
      <View style={[styles.paged, { flexDirection: 'column' }]}>
        <Grid list={list} page={p} onOpen={onOpen} />
        <View style={styles.pagedNav}>
          <IconButton icon="prev" label="Halaman sebelumnya" onPress={() => go(-1)} size={64} disabled={pages < 2} />
          {dots}
          <IconButton icon="next" label="Halaman berikutnya" onPress={() => go(1)} size={64} disabled={pages < 2} />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.paged}>
      <IconButton icon="prev" label="Halaman sebelumnya" onPress={() => go(-1)} size={72} disabled={pages < 2} style={{ alignSelf: 'center' }} />
      <View style={{ flex: 1 }}>
        <Grid list={list} page={p} onOpen={onOpen} />
        {dots}
      </View>
      <IconButton icon="next" label="Halaman berikutnya" onPress={() => go(1)} size={72} disabled={pages < 2} style={{ alignSelf: 'center' }} />
    </View>
  );
}

// ---------- S02 ----------

export function HubScreen({
  page, setPage, onOpen, onHome, onFavourites, onSearch, onSettings,
}: {
  page: number; setPage: (p: number) => void; onOpen: (a: Activity) => void;
  onHome: () => void; onFavourites: () => void; onSearch: () => void; onSettings: () => void;
}) {
  const { timerEndsAt } = useStore();
  const left = useTimeLeft(timerEndsAt);
  const tall = useTall();
  const pill = left != null && (
    <View style={styles.timerPill} accessibilityLabel={`Sisa waktu ${formatLeft(left)}`}>
      <Text style={text('sm')}>⏱ {formatLeft(left)}</Text>
    </View>
  );
  return (
    <View style={styles.fill}>
      <Backdrop />
      <View style={[styles.bar, tall && styles.barTall]}>
        <IconButton icon="home" label="Layar awal" onPress={onHome} />
        <IconButton icon="heart" label="Favoritku" onPress={onFavourites} tint={color['heart-on']} filled />
        <View style={{ flex: 1 }} />
        {!tall && pill}
        <IconButton icon="search" label="Cari permainan" onPress={onSearch} />
        <IconButton icon="settings" label="Pengaturan orang tua" onPress={onSettings} />
      </View>
      {tall && pill && <View style={{ alignItems: 'center', paddingTop: 8 }}>{pill}</View>}
      <Paged list={ACTIVITIES} page={page} setPage={setPage} onOpen={onOpen} />
    </View>
  );
}

// ---------- S03 ----------

export function FavouritesScreen({ onOpen, onBack }: { onOpen: (a: Activity) => void; onBack: () => void }) {
  const { favourites } = useStore();
  const [page, setPage] = useState(0);
  const tall = useTall();
  const list = favourites.map(id => ACTIVITIES.find(a => a.id === id)).filter((a): a is Activity => !!a);
  return (
    <View style={styles.fill}>
      <Backdrop />
      <View style={[styles.bar, tall && styles.barTall]}>
        <IconButton icon="back" label="Kembali" onPress={onBack} />
        <View style={{ flex: 1 }}><Banner label="Favoritku" /></View>
        {!tall && <View style={{ width: 64 }} />}
      </View>
      {list.length ? (
        <Paged list={list} page={page} setPage={setPage} onOpen={onOpen} />
      ) : (
        <View style={styles.empty}>
          <Kiki size={180} mood="sad" />
          <Text style={[text('lg'), styles.center]}>Belum ada favorit.</Text>
          <Text style={[text('base', color['text-muted']), styles.center]}>Orang tua bisa memilih favorit di Pengaturan.</Text>
        </View>
      )}
    </View>
  );
}

// ---------- S04: search by kind, with pictures ----------

export function SearchScreen({ onOpen, onBack }: { onOpen: (a: Activity) => void; onBack: () => void }) {
  const [kind, setKind] = useState<Mechanic>('pairs');
  const tall = useTall();
  const [page, setPage] = useState(0);
  const list = ACTIVITIES.filter(a => a.mechanic === kind);
  return (
    <View style={styles.fill}>
      <Backdrop />
      <View style={[styles.bar, tall && styles.barTall]}>
        <IconButton icon="back" label="Kembali" onPress={onBack} />
        <ScrollView horizontal contentContainerStyle={{ gap: 12, paddingHorizontal: 8 }} style={{ flex: 1 }}>
          {(Object.keys(MECHANICS) as Mechanic[]).map(m => {
            const sample = ACTIVITIES.find(a => a.mechanic === m)!;
            const on = m === kind;
            return (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityLabel={MECHANICS[m].label}
                aria-selected={on}
                onPress={() => { sfx('tap'); setKind(m); setPage(0); }}
                style={[styles.chip, { backgroundColor: color[MECHANICS[m].tile as keyof typeof color], borderColor: on ? color.accent : '#fff' }]}
              >
                <View style={{ width: 56, height: 42 }}><ActivityArt a={sample} /></View>
                <Text style={text('sm')}>{MECHANICS[m].label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <Paged list={list} page={page} setPage={setPage} onOpen={onOpen} />
    </View>
  );
}

// ---------- S05 ----------

const TIMER_OPTIONS: (number | null)[] = [null, 5, 10, 15, 20, 30];

/** Parents choose the favourites; children only open them. */
function FavouritePicker() {
  const { favourites, toggleFavourite } = useStore();
  return (
    <View style={[styles.panel, styles.wide, shadow.card]}>
      <Text style={text('lg')}>Favorit</Text>
      <Text style={text('sm', color['text-muted'])}>Permainan yang dipilih muncul di Favoritku (tombol hati di menu).</Text>
      <View style={styles.wrap}>
        {ACTIVITIES.map(a => {
          const on = favourites.includes(a.id);
          return (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              accessibilityLabel={on ? `Hapus ${a.title} dari favorit` : `Jadikan ${a.title} favorit`}
              aria-selected={on}
              onPress={() => { sfx(on ? 'tap' : 'star'); toggleFavourite(a.id); }}
              style={[styles.opt, styles.favOpt, on && { borderColor: color['heart-on'] }]}
            >
              <Heart on={on} size={24} />
              <Text style={text('base')}>{a.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const PRIVACY_URL = 'https://fadhelgunawan87-byte.github.io/Dunia-Kiki/privasi.html';

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, setSettings, timerEndsAt, startTimer } = useStore();
  const left = useTimeLeft(timerEndsAt);
  const tall = useTall();
  const row = (label: string, key: 'sound' | 'music' | 'voice') => (
    <View style={styles.setRow}>
      <Text style={text('base')}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={settings[key]}
        onValueChange={v => setSettings({ [key]: v })}
        trackColor={{ true: color.accent, false: color['heart-off'] }}
        thumbColor="#fff"
      />
    </View>
  );
  return (
    <View style={[styles.fill, { backgroundColor: color.bg }]}>
      <View style={[styles.bar, tall && styles.barTall]}>
        <IconButton icon="back" label="Kembali" onPress={onBack} />
        <View style={{ flex: 1 }}><Banner label="Pengaturan" /></View>
        {!tall && <View style={{ width: 64 }} />}
      </View>
      <ScrollView contentContainerStyle={styles.settings}>
        <View style={[styles.panel, shadow.card]}>
          <Text style={text('lg')}>Batas waktu main</Text>
          <Text style={text('sm', color['text-muted'])}>
            {left == null ? 'Mati. Anak bisa main tanpa batas.' : `Aplikasi terkunci dalam ${formatLeft(left)}.`}
          </Text>
          <View style={styles.wrap}>
            {TIMER_OPTIONS.map(m => {
              const on = m === settings.timerMinutes && (m == null) === (timerEndsAt == null);
              return (
                <Pressable
                  key={String(m)}
                  accessibilityRole="button"
                  accessibilityLabel={m ? `${m} menit` : 'Mati'}
                  aria-selected={on}
                  onPress={() => { sfx('tap'); setSettings({ timerMinutes: m }); startTimer(m); }}
                  style={[styles.opt, on && { backgroundColor: color.accent, borderColor: color.accent }]}
                >
                  <Text style={text('base', on ? color['on-accent'] : color.text)}>{m ? `${m} menit` : 'Mati'}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={text('sm', color['text-muted'])}>Memilih waktu langsung memulai hitungan. Saat habis, aplikasi terkunci sampai dibuka orang tua.</Text>
        </View>
        <View style={[styles.panel, shadow.card]}>
          <Text style={text('lg')}>Suara</Text>
          {row('Efek suara', 'sound')}
          {row('Musik', 'music')}
          {row('Suara narator', 'voice')}
        </View>
        <FavouritePicker />
        <View style={[styles.panel, shadow.card]}>
          <Text style={text('lg')}>Tentang</Text>
          <Text style={text('sm', color['text-muted'])}>
            Dunia Kiki: 24 permainan untuk anak 2 tahun ke atas. Tanpa iklan, tanpa internet, tanpa pelacakan. Semua data hanya disimpan di perangkat ini.
          </Text>
          {/* parents only: Settings is behind the parental gate; opens in the browser */}
          <Pressable accessibilityRole="link" accessibilityLabel="Kebijakan privasi" onPress={() => Linking.openURL(PRIVACY_URL)} style={styles.link}>
            <Text style={[text('base', color.accent), { textDecorationLine: 'underline' }]}>Kebijakan privasi</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

export function useTimeLeft(endsAt: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt == null) return;
    const tick = () => setNow(Date.now());
    const t0 = setTimeout(tick, 0); // refresh at once: `now` may be stale when a timer starts
    const t = setInterval(tick, 1000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [endsAt]);
  return timerLeft(endsAt, now);
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { textAlign: 'center' },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 48 },
  logo: { color: color.accent, textShadowColor: '#fff', textShadowRadius: 8 },
  bigPlay: { width: 140, height: 140, borderRadius: 70, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  playTriangle: {
    position: 'absolute', left: 52, width: 0, height: 0, borderTopWidth: 32, borderBottomWidth: 32, borderLeftWidth: 50,
    borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: '#fff',
  },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingTop: 16 },
  paged: { flex: 1, flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  gridArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 4 },
  pagedNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  barTall: { gap: 10, paddingHorizontal: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 48 },
  timerPill: { backgroundColor: color.surface, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 4 },
  settings: { padding: 24, gap: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  panel: { backgroundColor: color.surface, borderRadius: radius.md, padding: 20, gap: 12, width: 400, maxWidth: '100%' },
  setRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  wide: { width: 816 },
  favOpt: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12 },
  opt: { paddingHorizontal: 16, minHeight: 56, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 3, borderColor: color.border, backgroundColor: color.bg },
});
