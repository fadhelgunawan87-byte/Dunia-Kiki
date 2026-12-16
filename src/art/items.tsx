import { ReactElement } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { AccG, HatG, ShoesG, TopG, Umbrella, starPath } from './Kiki';
import type { Acc, Hat, Shoes, Top } from './Kiki';

// Every item is an original drawing in a 100x100 box.

const INK = '#2b2140';
export const PAINT = {
  red: '#e63946',
  yellow: '#ffc300',
  green: '#2a9d4b',
  blue: '#1d7bd8',
  purple: '#8e44c9',
  orange: '#ff7f11',
} as const;
export type PaintKey = keyof typeof PAINT;

const eyes = (y = 42, dx = 12, r = 5) => (
  <G>
    <Circle cx={50 - dx} cy={y} r={r} fill={INK} />
    <Circle cx={50 + dx} cy={y} r={r} fill={INK} />
    <Circle cx={51 - dx} cy={y - 2} r={r / 3} fill="#fff" />
    <Circle cx={51 + dx} cy={y - 2} r={r / 3} fill="#fff" />
  </G>
);
const smile = (y = 56) => <Path d={`M42 ${y} Q50 ${y + 7} 58 ${y}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;

const leaf = (c: string) => (
  <G>
    <Path d="M50 92 Q12 60 30 26 Q50 6 70 26 Q88 60 50 92 Z" fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={2} />
    <Path d="M50 90 L50 24 M50 50 L36 38 M50 64 L64 50 M50 76 L38 66" stroke="rgba(0,0,0,.25)" strokeWidth={3} strokeLinecap="round" />
  </G>
);

const shapePath: Record<string, string> = {
  circle: 'M50 14 A36 36 0 1 1 49.9 14 Z',
  square: 'M18 18 H82 V82 H18 Z',
  triangle: 'M50 12 L88 84 H12 Z',
  star: starPath(50, 52, 40, 17),
  heart: 'M50 86 C10 58 12 22 34 20 C44 19 50 28 50 34 C50 28 56 19 66 20 C88 22 90 58 50 86 Z',
  diamond: 'M50 8 L86 50 L50 92 L14 50 Z',
};
export const shapeColour: Record<string, string> = {
  circle: PAINT.red, square: PAINT.blue, triangle: PAINT.green, star: PAINT.yellow, heart: '#ff5d8f', diamond: PAINT.purple,
};

const button = (shape: string) => (
  <G>
    <Path d={shapePath[shape]} fill={shapeColour[shape]} stroke="rgba(0,0,0,.25)" strokeWidth={3} strokeLinejoin="round" />
    <Circle cx={44} cy={shape === 'triangle' ? 60 : 46} r={4.5} fill="rgba(0,0,0,.35)" />
    <Circle cx={56} cy={shape === 'triangle' ? 60 : 46} r={4.5} fill="rgba(0,0,0,.35)" />
    <Circle cx={44} cy={shape === 'triangle' ? 72 : 58} r={4.5} fill="rgba(0,0,0,.35)" />
    <Circle cx={56} cy={shape === 'triangle' ? 72 : 58} r={4.5} fill="rgba(0,0,0,.35)" />
  </G>
);

const blob = (c: string) => (
  <Path
    d="M50 10 C66 10 70 24 82 26 C96 30 92 48 88 56 C84 66 94 78 80 86 C68 92 60 84 50 88 C38 92 28 92 20 82 C10 70 18 60 14 50 C10 36 18 24 30 22 C38 20 40 10 50 10 Z"
    fill={c}
  />
);

type ItemDef = { el: ReactElement; vb?: string };

export const ITEMS = {
  // animals
  cat: { el: <G><Path d="M22 40 L28 12 L44 30 Z M78 40 L72 12 L56 30 Z" fill="#ff9f43" /><Circle cx={50} cy={52} r={32} fill="#ff9f43" />{eyes(48)}<Path d="M46 58 L54 58 L50 63 Z" fill="#ff6b9d" /><Path d="M20 58 H36 M20 64 H36 M64 58 H80 M64 64 H80" stroke={INK} strokeWidth={2} /></G> },
  dog: { el: <G><Ellipse cx={22} cy={48} rx={11} ry={22} fill="#8d6e63" /><Ellipse cx={78} cy={48} rx={11} ry={22} fill="#8d6e63" /><Circle cx={50} cy={50} r={30} fill="#d7b49e" />{eyes(44)}<Ellipse cx={50} cy={60} rx={8} ry={6} fill={INK} />{smile(66)}</G> },
  fish: { el: <G><Path d="M70 50 L94 30 L94 70 Z" fill="#ff7f11" /><Ellipse cx={46} cy={50} rx={34} ry={24} fill="#ffb347" /><Circle cx={30} cy={44} r={5} fill={INK} /><Path d="M48 34 Q56 50 48 66" fill="none" stroke="#ff7f11" strokeWidth={4} /></G> },
  frog: { el: <G><Circle cx={32} cy={30} r={13} fill="#4caf50" /><Circle cx={68} cy={30} r={13} fill="#4caf50" /><Ellipse cx={50} cy={56} rx={38} ry={28} fill="#5cc45f" />{eyes(30, 18, 6)}<Path d="M30 60 Q50 76 70 60" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" /></G> },
  cow: { el: <G><Path d="M20 28 Q14 14 26 18 M80 28 Q86 14 74 18" stroke="#c9a66b" strokeWidth={6} strokeLinecap="round" fill="none" /><Ellipse cx={50} cy={46} rx={30} ry={28} fill="#fff" stroke="#ddd" strokeWidth={2} /><Ellipse cx={36} cy={32} rx={10} ry={8} fill={INK} />{eyes(42)}<Ellipse cx={50} cy={66} rx={22} ry={14} fill="#ffb3c6" /><Circle cx={43} cy={66} r={3} fill={INK} /><Circle cx={57} cy={66} r={3} fill={INK} /></G> },
  bee: { el: <G><Ellipse cx={34} cy={30} rx={14} ry={10} fill="#d6f3ff" /><Ellipse cx={66} cy={30} rx={14} ry={10} fill="#d6f3ff" /><Ellipse cx={50} cy={56} rx={34} ry={26} fill="#ffc300" /><Rect x={40} y={31} width={9} height={50} fill={INK} /><Rect x={60} y={33} width={9} height={46} fill={INK} /><Circle cx={26} cy={52} r={5} fill={INK} /></G> },
  owl: { el: <G><Ellipse cx={50} cy={54} rx={34} ry={38} fill="#8d6e63" /><Path d="M18 24 L30 34 M82 24 L70 34" stroke="#8d6e63" strokeWidth={8} /><Circle cx={36} cy={44} r={13} fill="#fff" /><Circle cx={64} cy={44} r={13} fill="#fff" /><Circle cx={36} cy={44} r={6} fill={INK} /><Circle cx={64} cy={44} r={6} fill={INK} /><Path d="M45 56 L55 56 L50 64 Z" fill="#ffc300" /><Ellipse cx={50} cy={78} rx={18} ry={12} fill="#d7b49e" /></G> },
  pig: { el: <G><Path d="M24 30 L30 14 L40 28 Z M76 30 L70 14 L60 28 Z" fill="#ff8fab" /><Circle cx={50} cy={52} r={32} fill="#ffb3c6" />{eyes(44)}<Ellipse cx={50} cy={60} rx={13} ry={9} fill="#ff8fab" /><Circle cx={45} cy={60} r={3} fill={INK} /><Circle cx={55} cy={60} r={3} fill={INK} /></G> },
  // fruit
  apple: { el: <G><Path d="M50 30 C30 18 10 32 16 58 C22 82 38 90 50 84 C62 90 78 82 84 58 C90 32 70 18 50 30 Z" fill={PAINT.red} /><Path d="M50 30 Q48 18 54 10" stroke="#6d4c41" strokeWidth={4} fill="none" strokeLinecap="round" /><Ellipse cx={64} cy={18} rx={10} ry={5} transform="rotate(-20 64 18)" fill="#5cc45f" /><Ellipse cx={32} cy={46} rx={5} ry={9} fill="rgba(255,255,255,.5)" /></G> },
  banana: { el: <G><Path d="M18 30 Q22 76 74 80 Q88 80 86 72 Q44 66 32 26 Z" fill="#ffd60a" stroke="#e0b100" strokeWidth={2} /><Path d="M18 30 L14 22" stroke="#6d4c41" strokeWidth={5} strokeLinecap="round" /></G> },
  orange: { el: <G><Circle cx={50} cy={54} r={34} fill={PAINT.orange} /><Circle cx={50} cy={54} r={34} fill="none" stroke="#e06c00" strokeWidth={2} /><Ellipse cx={58} cy={18} rx={10} ry={5} fill="#5cc45f" /><Circle cx={38} cy={44} r={4} fill="rgba(255,255,255,.45)" /></G> },
  grapes: { el: <G>{[[38, 34], [62, 34], [50, 46], [26, 46], [74, 46], [38, 58], [62, 58], [50, 70], [44, 82]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={12} fill={PAINT.purple} stroke="#6c2d9c" strokeWidth={2} />)}<Path d="M50 22 L52 8" stroke="#6d4c41" strokeWidth={4} /></G> },
  strawberry: { el: <G><Path d="M50 90 C20 70 16 34 30 28 Q50 22 70 28 C84 34 80 70 50 90 Z" fill="#ef233c" />{[[38, 44], [56, 42], [46, 58], [64, 58], [52, 72], [36, 62]].map(([x, y]) => <Ellipse key={`${x}${y}`} cx={x} cy={y} rx={2} ry={3} fill="#ffe066" />)}<Path d="M30 28 L40 18 L50 26 L60 16 L70 28 Q50 34 30 28 Z" fill="#2a9d4b" /></G> },
  pear: { el: <G><Path d="M50 18 C40 18 38 34 34 44 C20 60 22 88 50 88 C78 88 80 60 66 44 C62 34 60 18 50 18 Z" fill="#a7c957" stroke="#6a994e" strokeWidth={2} /><Path d="M50 18 L52 6" stroke="#6d4c41" strokeWidth={4} strokeLinecap="round" /></G> },
  watermelon: { el: <G><Path d="M8 40 A42 42 0 0 0 92 40 Z" fill="#2a9d4b" /><Path d="M14 40 A36 36 0 0 0 86 40 Z" fill="#ff4d6d" />{[[34, 52], [50, 58], [66, 52], [42, 66], [58, 66]].map(([x, y]) => <Ellipse key={`${x}${y}`} cx={x} cy={y} rx={2.5} ry={4} fill={INK} />)}</G> },
  cherry: { el: <G><Path d="M34 64 Q40 30 62 14 Q60 40 70 60" stroke="#2a9d4b" strokeWidth={4} fill="none" /><Circle cx={32} cy={70} r={16} fill="#d00000" /><Circle cx={70} cy={66} r={16} fill="#d00000" /><Circle cx={27} cy={64} r={4} fill="rgba(255,255,255,.5)" /></G> },
  tomato: { el: <G><Circle cx={50} cy={56} r={34} fill="#e63946" /><Path d="M34 26 L42 32 L50 20 L58 32 L66 26 L60 38 Q50 42 40 38 Z" fill="#2a9d4b" /><Ellipse cx={36} cy={50} rx={5} ry={8} fill="rgba(255,255,255,.45)" /></G> },
  broccoli: { el: <G><Path d="M42 56 L40 90 H60 L58 56 Z" fill="#90be6d" />{[[34, 40], [50, 30], [66, 40], [42, 54], [58, 54], [50, 44]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={15} fill="#2a9d4b" />)}</G> },
  carrot: { el: <G><Path d="M30 30 L70 30 L52 94 Q50 98 48 94 Z" fill={PAINT.orange} /><Path d="M38 44 H48 M44 60 H54 M46 74 H54" stroke="#e06c00" strokeWidth={3} strokeLinecap="round" /><Path d="M50 30 L40 8 M50 30 L50 6 M50 30 L60 8" stroke="#2a9d4b" strokeWidth={6} strokeLinecap="round" /></G> },
  corn: { el: <G><Ellipse cx={50} cy={50} rx={20} ry={38} fill="#ffd60a" />{[30, 42, 54, 66].map(y => <Line key={y} x1={34} y1={y} x2={66} y2={y} stroke="#e0b100" strokeWidth={2} />)}<Path d="M30 60 Q20 90 50 92 Q34 70 38 50 Z M70 60 Q80 90 50 92 Q66 70 62 50 Z" fill="#5cc45f" /></G> },
  // vehicles
  car: { el: <G><Path d="M10 62 L16 44 Q20 36 30 36 L42 22 H66 L80 36 Q90 38 92 50 L92 62 Z" fill="#ef476f" /><Rect x={46} y={26} width={18} height={12} fill="#d6f3ff" /><Path d="M30 36 L44 26 V38 Z" fill="#d6f3ff" /><Circle cx={30} cy={66} r={11} fill={INK} /><Circle cx={74} cy={66} r={11} fill={INK} /><Circle cx={30} cy={66} r={4} fill="#ccc" /><Circle cx={74} cy={66} r={4} fill="#ccc" /></G> },
  bus: { el: <G><Rect x={8} y={20} width={84} height={50} rx={8} fill="#ffc300" />{[16, 36, 56].map(x => <Rect key={x} x={x} y={28} width={16} height={16} rx={3} fill="#d6f3ff" />)}<Rect x={76} y={28} width={10} height={30} rx={2} fill="#d6f3ff" /><Circle cx={26} cy={72} r={10} fill={INK} /><Circle cx={72} cy={72} r={10} fill={INK} /></G> },
  boat: { el: <G><Path d="M50 14 L50 58 L80 58 Z" fill="#fff" stroke="#ccc" strokeWidth={2} /><Path d="M46 22 L20 58 H46 Z" fill="#ef476f" /><Path d="M10 62 H90 L76 82 H24 Z" fill="#118ab2" /><Path d="M4 90 Q16 84 28 90 T52 90 T76 90 T100 90" fill="none" stroke="#4cc9f0" strokeWidth={4} /></G> },
  plane: { el: <G><Ellipse cx={50} cy={50} rx={42} ry={11} fill="#f1f1f1" stroke="#b8c1cc" strokeWidth={2} /><Path d="M44 50 L28 20 H40 L62 50 Z M44 52 L28 82 H40 L62 52 Z" fill="#1d7bd8" /><Path d="M10 46 L4 30 H12 L22 46 Z" fill="#1d7bd8" />{[56, 66, 76].map(x => <Circle key={x} cx={x} cy={47} r={3} fill="#4cc9f0" />)}</G> },
  rocket: { el: <G><Path d="M50 6 C70 22 72 50 66 72 H34 C28 50 30 22 50 6 Z" fill="#f1f1f1" stroke="#b8c1cc" strokeWidth={2} /><Circle cx={50} cy={36} r={9} fill="#4cc9f0" stroke="#1d7bd8" strokeWidth={3} /><Path d="M34 56 L18 78 L34 72 Z M66 56 L82 78 L66 72 Z" fill="#ef476f" /><Path d="M40 72 L50 96 L60 72 Z" fill="#ff9f1c" /></G> },
  train: { el: <G><Rect x={40} y={30} width={50} height={40} rx={6} fill="#2a9d4b" /><Rect x={10} y={44} width={34} height={26} rx={4} fill="#2a9d4b" /><Rect x={16} y={26} width={10} height={18} fill={INK} /><Rect x={50} y={38} width={16} height={14} rx={2} fill="#d6f3ff" /><Circle cx={24} cy={74} r={9} fill={INK} /><Circle cx={56} cy={74} r={9} fill={INK} /><Circle cx={78} cy={74} r={9} fill={INK} /><Circle cx={18} cy={14} r={6} fill="#ddd" /></G> },
  // toys
  ball: { el: <G><Circle cx={50} cy={50} r={38} fill="#ef476f" /><Path d="M12 50 Q50 24 88 50" fill="none" stroke="#fff" strokeWidth={6} /><Path d="M12 50 Q50 76 88 50" fill="none" stroke="#ffd23f" strokeWidth={6} /></G> },
  block: { el: <G><Path d="M50 12 L86 30 L50 48 L14 30 Z" fill="#ffd23f" /><Path d="M14 30 L50 48 L50 90 L14 72 Z" fill="#118ab2" /><Path d="M86 30 L50 48 L50 90 L86 72 Z" fill="#ef476f" /><Path d="M26 50 L38 56 L38 72 L26 66 Z" fill="#fff" opacity={0.6} /></G> },
  teddy: { el: <G><Circle cx={26} cy={24} r={12} fill="#c68b59" /><Circle cx={74} cy={24} r={12} fill="#c68b59" /><Circle cx={50} cy={46} r={28} fill="#c68b59" /><Ellipse cx={50} cy={58} rx={12} ry={9} fill="#e8c39e" />{eyes(40)}<Circle cx={50} cy={54} r={4} fill={INK} /><Ellipse cx={50} cy={86} rx={24} ry={12} fill="#c68b59" /></G> },
  duck: { el: <G><Ellipse cx={52} cy={66} rx={36} ry={22} fill="#ffd23f" /><Circle cx={34} cy={38} r={18} fill="#ffd23f" /><Path d="M14 38 L2 44 L16 46 Z" fill="#ff8c42" /><Circle cx={30} cy={34} r={4} fill={INK} /><Path d="M60 60 Q74 52 84 62" fill="none" stroke="#e0a800" strokeWidth={4} strokeLinecap="round" /></G> },
  kite: { el: <G><Path d="M50 6 L80 40 L50 74 L20 40 Z" fill="#9b5de5" /><Path d="M50 6 L50 74 M20 40 L80 40" stroke="#fff" strokeWidth={3} /><Path d="M50 74 Q40 84 50 90 T52 98" fill="none" stroke={INK} strokeWidth={2} /><Path d="M46 84 L54 86 L48 90 Z" fill="#ef476f" /></G> },
  drum: { el: <G><Rect x={18} y={36} width={64} height={42} fill="#ef476f" /><Ellipse cx={50} cy={78} rx={32} ry={10} fill="#c9184a" /><Ellipse cx={50} cy={36} rx={32} ry={10} fill="#f1f1f1" stroke="#ccc" strokeWidth={2} /><Path d="M18 40 L40 76 L60 40 L82 76" fill="none" stroke="#ffd23f" strokeWidth={3} /><Path d="M58 30 L86 6 M42 30 L18 8" stroke="#8d6e63" strokeWidth={5} strokeLinecap="round" /></G> },
  // shapes (pairs + stickers)
  s_circle: { el: <Path d={shapePath.circle} fill={shapeColour.circle} /> },
  s_square: { el: <Path d={shapePath.square} fill={shapeColour.square} /> },
  s_triangle: { el: <Path d={shapePath.triangle} fill={shapeColour.triangle} /> },
  s_star: { el: <Path d={shapePath.star} fill={shapeColour.star} /> },
  s_heart: { el: <Path d={shapePath.heart} fill={shapeColour.heart} /> },
  s_diamond: { el: <Path d={shapePath.diamond} fill={shapeColour.diamond} /> },
  // buttons (sort by shape)
  btn_circle: { el: button('circle') },
  btn_square: { el: button('square') },
  btn_triangle: { el: button('triangle') },
  btn_star: { el: button('star') },
  // leaves (sort by colour)
  leaf_red: { el: leaf('#e63946') },
  leaf_yellow: { el: leaf('#ffc300') },
  leaf_green: { el: leaf('#2a9d4b') },
  leaf_orange: { el: leaf('#ff7f11') },
  // colour blobs (rainbow game)
  blob_red: { el: blob(PAINT.red) },
  blob_yellow: { el: blob(PAINT.yellow) },
  blob_green: { el: blob(PAINT.green) },
  blob_blue: { el: blob(PAINT.blue) },
  blob_purple: { el: blob(PAINT.purple) },
  blob_orange: { el: blob(PAINT.orange) },
  // stickers
  sun: { el: <G>{Array.from({ length: 8 }, (_, i) => <Line key={i} x1={50} y1={50} x2={50 + 44 * Math.cos((i * Math.PI) / 4)} y2={50 + 44 * Math.sin((i * Math.PI) / 4)} stroke="#ffb703" strokeWidth={6} strokeLinecap="round" />)}<Circle cx={50} cy={50} r={26} fill="#ffd23f" />{eyes(46, 9, 4)}{smile(56)}</G> },
  cloud: { el: <G><Circle cx={34} cy={56} r={18} fill="#fff" /><Circle cx={54} cy={44} r={24} fill="#fff" /><Circle cx={72} cy={58} r={16} fill="#fff" /><Rect x={30} y={56} width={46} height={18} fill="#fff" /><Path d="M16 66 Q20 76 34 74 H72 Q86 74 88 62" fill="none" stroke="#c9d6e3" strokeWidth={3} /></G> },
  rainbow: { el: <G>{['#e63946', '#ff7f11', '#ffc300', '#2a9d4b', '#1d7bd8', '#8e44c9'].map((c, i) => <Path key={c} d={`M${8 + i * 6} 78 A${42 - i * 6} ${42 - i * 6} 0 0 1 ${92 - i * 6} 78`} fill="none" stroke={c} strokeWidth={6} />)}</G> },
  flower: { el: <G><Path d="M50 56 V96" stroke="#2a9d4b" strokeWidth={5} /><Ellipse cx={64} cy={80} rx={12} ry={6} fill="#5cc45f" />{Array.from({ length: 6 }, (_, i) => <Circle key={i} cx={50 + 20 * Math.cos((i * Math.PI) / 3)} cy={40 + 20 * Math.sin((i * Math.PI) / 3)} r={13} fill="#ff70a6" />)}<Circle cx={50} cy={40} r={12} fill="#ffd23f" /></G> },
  butterfly: { el: <G><Ellipse cx={30} cy={36} rx={20} ry={24} fill="#70d6ff" /><Ellipse cx={70} cy={36} rx={20} ry={24} fill="#70d6ff" /><Ellipse cx={34} cy={70} rx={14} ry={16} fill="#ff70a6" /><Ellipse cx={66} cy={70} rx={14} ry={16} fill="#ff70a6" /><Rect x={46} y={26} width={8} height={56} rx={4} fill={INK} /><Path d="M48 26 L40 12 M52 26 L60 12" stroke={INK} strokeWidth={3} /></G> },
  // bedtime
  sponge: { el: <G><Rect x={14} y={30} width={72} height={44} rx={12} fill="#ffd23f" />{[[30, 44], [52, 40], [70, 52], [40, 60], [62, 64]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={4} fill="#e0a800" />)}<Circle cx={80} cy={24} r={8} fill="#e0f7ff" stroke="#9fdcf5" strokeWidth={2} /><Circle cx={90} cy={12} r={5} fill="#e0f7ff" stroke="#9fdcf5" strokeWidth={2} /></G> },
  toothbrush: { el: <G transform="rotate(-35 50 50)"><Rect x={8} y={46} width={70} height={10} rx={5} fill="#4cc9f0" /><Rect x={70} y={34} width={22} height={16} rx={3} fill="#fff" stroke="#b8c1cc" strokeWidth={2} /><Path d="M74 34 V28 M80 34 V26 M86 34 V28" stroke="#4cc9f0" strokeWidth={3} /></G> },
  book: { el: <G><Path d="M8 24 L50 32 L92 24 L92 80 L50 88 L8 80 Z" fill="#6d28d9" /><Path d="M14 28 L48 35 L48 82 L14 76 Z" fill="#fff" /><Path d="M86 28 L52 35 L52 82 L86 76 Z" fill="#fff" /><Path d={starPath(68, 52, 10, 4)} fill="#ffd23f" /><Circle cx={30} cy={52} r={8} fill="#ffd23f" /></G> },
  lamp: { el: <G><Path d="M30 14 H70 L82 48 H18 Z" fill="#ffd166" stroke="#e0a800" strokeWidth={2} /><Rect x={46} y={48} width={8} height={30} fill="#8d6e63" /><Ellipse cx={50} cy={84} rx={24} ry={8} fill="#8d6e63" /></G> },
  moon: { el: <G><Path d="M62 12 A38 38 0 1 0 88 66 A30 30 0 1 1 62 12 Z" fill="#fee440" /></G> },
  // containers (targets drawn as items too)
  basket: { el: <G><Path d="M24 40 Q50 0 76 40" fill="none" stroke="#a0522d" strokeWidth={6} /><Path d="M8 40 H92 L82 88 H18 Z" fill="#d2a679" stroke="#a0522d" strokeWidth={3} />{[56, 72].map(y => <Line key={y} x1={14} y1={y} x2={86} y2={y} stroke="#a0522d" strokeWidth={3} />)}</G> },
  toybox: { el: <G><Rect x={8} y={36} width={84} height={54} rx={6} fill="#ef476f" /><Rect x={4} y={26} width={92} height={16} rx={5} fill="#c9184a" /><Path d={starPath(50, 64, 14, 6)} fill="#ffd23f" /></G> },
} satisfies Record<string, ItemDef>;

export type ItemId = keyof typeof ITEMS;

// clothing icons cut from Kiki's own parts
const teeClip = 'M28 112 L60 100 Q100 116 140 100 L172 112 L162 146 L148 140 L148 200 L52 200 L52 140 L38 146 Z';
export function ClothingIcon({ slot, kind, size }: { slot: 'hat' | 'top' | 'shoes' | 'acc' | 'held'; kind: string; size: number }) {
  let vb = '0 0 200 200';
  let el: ReactElement;
  if (slot === 'hat') { vb = '40 -10 150 80'; el = <HatG kind={kind as Hat} />; }
  else if (slot === 'shoes') { vb = '40 150 120 46'; el = <ShoesG kind={kind as Shoes} />; }
  else if (slot === 'acc') { vb = kind === 'glasses' ? '50 66 100 52' : kind === 'scarf' ? '40 110 120 70' : '66 110 68 46'; el = <AccG kind={kind as Acc} />; }
  else if (slot === 'held') { vb = '84 -8 130 176'; el = <Umbrella />; }
  else {
    vb = '20 96 160 108';
    const id = `tee-${kind}`;
    el = (
      <G>
        <Defs><ClipPath id={id}><Path d={teeClip} /></ClipPath></Defs>
        <G clipPath={`url(#${id})`}><TopG kind={kind as Top} /></G>
        <Path d={teeClip} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth={3} />
      </G>
    );
  }
  return <Svg width={size} height={size} viewBox={square(vb)}>{el}</Svg>;
}

/** Widen a viewBox to a square so icons are never squashed. */
function square(vb: string) {
  const [x, y, w, h] = vb.split(' ').map(Number);
  const m = Math.max(w, h);
  return `${x - (m - w) / 2} ${y - (m - h) / 2} ${m} ${m}`;
}

export function ItemG({ id }: { id: ItemId }) {
  return ITEMS[id].el;
}

export function Item({ id, size }: { id: ItemId; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {ITEMS[id].el}
    </Svg>
  );
}

/** Hole a shaped button fits into: dashed outline. */
export function ShapeHole({ shape, size }: { shape: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d={shapePath[shape]} fill="rgba(43,33,64,.10)" stroke={shapeColour[shape]} strokeWidth={4} strokeDasharray="8 6" strokeLinejoin="round" />
    </Svg>
  );
}

