import { ReactElement, ReactNode } from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { KikiG, Outfit, starPath, Mood } from './Kiki';
import { ItemG, ItemId } from './items';

// Jigsaw scenes are drawn in a 300x200 box. Colouring pages in 400x300.

const INK = '#2b2140';

export const at = (x: number, y: number, s: number, el: ReactNode, key?: string | number) => (
  <G key={key} transform={`translate(${x} ${y}) scale(${s})`}>{el}</G>
);
const item = (id: ItemId, x: number, y: number, s: number) => at(x, y, s, <ItemG id={id} />, `${id}${x}${y}`);
const kiki = (x: number, y: number, s: number, outfit: Outfit = {}, mood: Mood = 'happy') => at(x, y, s, <KikiG outfit={outfit} mood={mood} />, 'kiki');

const sky = (c: string) => <Rect x={0} y={0} width={300} height={200} fill={c} />;
const hills = (c1: string, c2: string) => (
  <G>
    <Path d="M0 130 Q70 90 150 120 T300 110 V200 H0 Z" fill={c1} />
    <Path d="M0 160 Q90 130 180 155 T300 150 V200 H0 Z" fill={c2} />
  </G>
);
const tree = (x: number, y: number) => (
  <G key={`tree${x}`}>
    <Rect x={x - 6} y={y} width={12} height={40} fill="#8d6e63" />
    <Circle cx={x} cy={y - 8} r={24} fill="#3e8e41" />
    <Circle cx={x - 16} cy={y + 4} r={16} fill="#4caf50" />
    <Circle cx={x + 16} cy={y + 2} r={16} fill="#4caf50" />
  </G>
);

export const SCENES: Record<string, () => ReactElement> = {
  park: () => (
    <G>
      {sky('#bde0fe')}
      {item('sun', 236, 12, 0.5)}
      {item('cloud', 30, 14, 0.6)}
      {item('cloud', 120, 26, 0.45)}
      {hills('#8bd17c', '#6abf69')}
      {tree(60, 104)}
      {tree(260, 118)}
      {kiki(110, 70, 0.55, { held: 'ball', top: 'tee_red' })}
      {item('flower', 200, 150, 0.4)}
      {item('flower', 20, 156, 0.35)}
    </G>
  ),
  garden: () => (
    <G>
      {sky('#caf0f8')}
      {item('rainbow', 170, 10, 1.1)}
      <Rect x={0} y={130} width={300} height={70} fill="#80c47c" />
      {Array.from({ length: 13 }, (_, i) => <Rect key={i} x={i * 24} y={104} width={12} height={40} rx={4} fill="#f4e3c1" stroke="#d9c39a" strokeWidth={2} />)}
      <Rect x={0} y={116} width={300} height={8} fill="#f4e3c1" />
      {[20, 70, 210, 256].map((x, i) => item('flower', x, 120 + (i % 2) * 14, 0.5))}
      {item('butterfly', 60, 40, 0.4)}
      {item('butterfly', 220, 64, 0.32)}
      {kiki(112, 82, 0.5, { hat: 'flower', top: 'dots' })}
    </G>
  ),
  beach: () => (
    <G>
      {sky('#a2d2ff')}
      {item('sun', 20, 10, 0.55)}
      <Rect x={0} y={90} width={300} height={60} fill="#4cc9f0" />
      <Path d="M0 94 Q20 88 40 94 T80 94 T120 94 T160 94 T200 94 T240 94 T280 94 T320 94" fill="none" stroke="#fff" strokeWidth={3} />
      {item('boat', 196, 44, 0.6)}
      <Path d="M0 140 Q150 120 300 140 V200 H0 Z" fill="#ffe8a3" />
      {item('fish', 30, 110, 0.3)}
      {item('ball', 230, 150, 0.36)}
      {kiki(90, 86, 0.5, { acc: 'glasses', top: 'stripes' })}
    </G>
  ),
  night: () => (
    <G>
      {sky('#22223b')}
      {item('moon', 220, 12, 0.6)}
      {[[30, 20], [80, 44], [130, 16], [180, 50], [270, 90], [20, 80], [150, 70]].map(([x, y], i) => <Path key={i} d={starPath(x, y, 7, 3)} fill="#fee440" />)}
      <Rect x={0} y={150} width={300} height={50} fill="#4a4e69" />
      <Path d="M150 80 L210 120 H90 Z" fill="#c9184a" />
      <Rect x={100} y={120} width={100} height={50} fill="#f2e9e4" />
      <Rect x={140} y={140} width={20} height={30} fill="#8d6e63" />
      <Rect x={110} y={128} width={20} height={16} fill="#ffd166" />
      <Rect x={170} y={128} width={20} height={16} fill="#ffd166" />
      {kiki(20, 110, 0.4, { top: 'pyjama' }, 'sleepy')}
    </G>
  ),
  farm: () => (
    <G>
      {sky('#bde0fe')}
      {item('cloud', 200, 10, 0.6)}
      {hills('#a7c957', '#90be6d')}
      <Path d="M30 140 V90 L70 60 L110 90 V140 Z" fill="#c1121f" />
      <Path d="M30 90 L70 60 L110 90" fill="none" stroke="#fff" strokeWidth={4} />
      <Rect x={56} y={104} width={28} height={36} fill="#fff" />
      <Path d="M56 104 L84 140 M84 104 L56 140" stroke="#c1121f" strokeWidth={3} />
      {item('cow', 130, 104, 0.55)}
      {item('pig', 236, 130, 0.45)}
      {kiki(178, 92, 0.45, { hat: 'cap' })}
    </G>
  ),
};

// ---------- colouring pages: outlines only, 400x300 ----------

const ln = { fill: 'none', stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const LINEART: Record<string, () => ReactElement> = {
  kiki: () => (
    <G>
      {at(90, 20, 1.2, <KikiG line />)}
      <Path d="M30 290 Q120 260 200 280 T380 270" {...ln} />
      <Circle cx={340} cy={60} r={30} {...ln} />
    </G>
  ),
  house: () => (
    <G>
      <Path d="M80 140 L200 50 L320 140" {...ln} />
      <Rect x={100} y={130} width={200} height={140} {...ln} />
      <Rect x={180} y={190} width={44} height={80} {...ln} />
      <Rect x={120} y={160} width={44} height={40} {...ln} />
      <Rect x={240} y={160} width={44} height={40} {...ln} />
      <Line x1={142} y1={160} x2={142} y2={200} {...ln} />
      <Line x1={262} y1={160} x2={262} y2={200} {...ln} />
      <Rect x={262} y={64} width={26} height={44} {...ln} />
      <Circle cx={60} cy={60} r={30} {...ln} />
      <Path d="M10 280 H390" {...ln} />
    </G>
  ),
  car: () => (
    <G>
      <Path d="M40 210 L54 160 Q60 140 90 138 L130 90 H260 L310 138 Q350 142 360 170 L360 210 Z" {...ln} />
      <Path d="M140 100 H200 V140 H110 Z" {...ln} />
      <Path d="M212 100 H254 L290 140 H212 Z" {...ln} />
      <Circle cx={110} cy={216} r={32} {...ln} />
      <Circle cx={290} cy={216} r={32} {...ln} />
      <Circle cx={110} cy={216} r={12} {...ln} />
      <Circle cx={290} cy={216} r={12} {...ln} />
      <Path d="M10 260 H390" {...ln} />
    </G>
  ),
  fish: () => (
    <G>
      <Ellipse cx={180} cy={150} rx={110} ry={74} {...ln} />
      <Path d="M286 150 L370 90 L370 210 Z" {...ln} />
      <Circle cx={124} cy={130} r={14} {...ln} />
      <Path d="M190 90 Q220 150 190 210" {...ln} />
      <Path d="M150 180 Q170 196 196 186" {...ln} />
      <Circle cx={60} cy={70} r={12} {...ln} />
      <Circle cx={36} cy={40} r={8} {...ln} />
      <Path d="M40 290 Q20 250 44 220 Q64 190 44 160" {...ln} />
      <Path d="M330 290 Q350 250 326 230" {...ln} />
    </G>
  ),
};

// ---------- hub background ----------

export function HubBackdrop() {
  return (
    <G>
      <Rect x={0} y={0} width={400} height={240} fill="#d8f1ff" />
      {at(20, 20, 0.7, <ItemG id="cloud" />)}
      {at(300, 30, 0.6, <ItemG id="cloud" />)}
      {at(180, 6, 0.45, <ItemG id="cloud" />)}
      <Path d="M0 170 Q100 130 200 160 T400 150 V240 H0 Z" fill="#b5e48c" />
      <Path d="M0 200 Q120 175 240 196 T400 190 V240 H0 Z" fill="#99d98c" />
    </G>
  );
}
