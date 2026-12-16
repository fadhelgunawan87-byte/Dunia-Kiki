import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

// Kiki: an original round chick with a sprout on its head. Drawn in a 200x200 box.

export type Hat = 'cap' | 'beanie' | 'party' | 'crown' | 'flower';
export type Top = 'tee_red' | 'tee_blue' | 'stripes' | 'dots' | 'raincoat' | 'pyjama';
export type Shoes = 'sneakers' | 'slippers' | 'boots';
export type Acc = 'glasses' | 'bowtie' | 'scarf';
export type Held = 'umbrella' | 'toothbrush' | 'book' | 'ball';
export type Outfit = { hat?: Hat; top?: Top; shoes?: Shoes; acc?: Acc; held?: Held };
export type Mood = 'happy' | 'sleepy' | 'wow' | 'sad';

const INK = '#2b2140';
const BODY = '#ffd23f';

type Props = { mood?: Mood; outfit?: Outfit; line?: boolean; bubbles?: boolean };

/** Kiki as an SVG group, for use inside other drawings. */
export function KikiG({ mood = 'happy', outfit = {}, line = false, bubbles = false }: Props) {
  const clip = 'k' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = (c: string) => (line ? 'none' : c);
  const s = line ? INK : undefined;
  return (
    <G>
      <Defs>
        <ClipPath id={clip}>
          <Circle cx={100} cy={110} r={70} />
        </ClipPath>
      </Defs>
      {outfit.held === 'umbrella' && <Umbrella />}
      {/* feet */}
      {outfit.shoes ? (
        <ShoesG kind={outfit.shoes} />
      ) : (
        <G>
          <Ellipse cx={74} cy={180} rx={18} ry={8} fill={f('#ff8c42')} stroke={s ?? '#d96a1f'} strokeWidth={line ? 4 : 2} />
          <Ellipse cx={126} cy={180} rx={18} ry={8} fill={f('#ff8c42')} stroke={s ?? '#d96a1f'} strokeWidth={line ? 4 : 2} />
        </G>
      )}
      {/* wings behind body */}
      <Ellipse cx={34} cy={118} rx={14} ry={26} transform="rotate(25 34 118)" fill={f('#f7c21c')} stroke={s ?? '#e0a800'} strokeWidth={line ? 4 : 2} />
      <Ellipse cx={166} cy={118} rx={14} ry={26} transform="rotate(-25 166 118)" fill={f('#f7c21c')} stroke={s ?? '#e0a800'} strokeWidth={line ? 4 : 2} />
      {/* body */}
      <Circle cx={100} cy={110} r={70} fill={f(BODY)} stroke={s ?? '#e0a800'} strokeWidth={line ? 4 : 3} />
      {!line && <Ellipse cx={100} cy={138} rx={42} ry={30} fill="#ffe88a" />}
      {line && <Path d="M62 138 Q100 176 138 138" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />}
      {outfit.top && (
        <G clipPath={`url(#${clip})`}>
          <TopG kind={outfit.top} />
        </G>
      )}
      {/* sprout */}
      <Path d="M100 42 Q98 30 100 22" fill="none" stroke={line ? INK : '#3e8e41'} strokeWidth={4} strokeLinecap="round" />
      {!outfit.hat || outfit.hat === 'flower' ? (
        <G>
          <Ellipse cx={88} cy={22} rx={12} ry={6} transform="rotate(-25 88 22)" fill={f('#5cc45f')} stroke={s ?? '#3e8e41'} strokeWidth={line ? 4 : 2} />
          <Ellipse cx={112} cy={20} rx={12} ry={6} transform="rotate(25 112 20)" fill={f('#5cc45f')} stroke={s ?? '#3e8e41'} strokeWidth={line ? 4 : 2} />
        </G>
      ) : null}
      {/* face */}
      <Face mood={mood} line={line} />
      {/* cheeks */}
      {!line && (
        <G opacity={0.7}>
          <Ellipse cx={60} cy={116} rx={11} ry={7} fill="#ff9aa2" />
          <Ellipse cx={140} cy={116} rx={11} ry={7} fill="#ff9aa2" />
        </G>
      )}
      {outfit.acc && <AccG kind={outfit.acc} />}
      {outfit.hat && <HatG kind={outfit.hat} />}
      {outfit.held === 'toothbrush' && (
        <G transform="rotate(-20 150 112)">
          <Rect x={112} y={108} width={62} height={8} rx={4} fill="#4cc9f0" />
          <Rect x={104} y={102} width={14} height={12} rx={3} fill="#ffffff" stroke="#b8c1cc" strokeWidth={2} />
        </G>
      )}
      {outfit.held === 'book' && (
        <G>
          <Path d="M60 128 L100 136 L140 128 L140 166 L100 174 L60 166 Z" fill="#6d28d9" />
          <Path d="M100 136 L100 174" stroke="#ffffff" strokeWidth={3} />
          <Circle cx={80} cy={150} r={6} fill="#ffd23f" />
        </G>
      )}
      {outfit.held === 'ball' && (
        <G>
          <Circle cx={156} cy={160} r={22} fill="#ef476f" />
          <Path d="M134 160 Q156 140 178 160" fill="none" stroke="#ffffff" strokeWidth={4} />
        </G>
      )}
      {bubbles && (
        <G>
          {[[50, 70, 12], [150, 60, 16], [70, 170, 10], [135, 168, 14], [100, 40, 9], [165, 140, 11], [35, 140, 13]].map(([x, y, r], i) => (
            <Circle key={i} cx={x} cy={y} r={r} fill="#e0f7ff" opacity={0.85} stroke="#9fdcf5" strokeWidth={2} />
          ))}
        </G>
      )}
    </G>
  );
}

function Face({ mood, line }: { mood: Mood; line: boolean }) {
  const beak = (
    <Path
      d={mood === 'wow' ? 'M88 104 Q100 96 112 104 Q112 124 100 126 Q88 124 88 104 Z' : 'M88 104 Q100 98 112 104 Q100 122 88 104 Z'}
      fill={line ? 'none' : '#ff8c42'}
      stroke={line ? INK : '#d96a1f'}
      strokeWidth={line ? 4 : 2}
      strokeLinejoin="round"
    />
  );
  if (mood === 'sleepy') {
    return (
      <G>
        <Path d="M68 94 Q78 102 88 94" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <Path d="M112 94 Q122 102 132 94" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {beak}
      </G>
    );
  }
  return (
    <G>
      <Circle cx={78} cy={92} r={11} fill={INK} />
      <Circle cx={122} cy={92} r={11} fill={INK} />
      <Circle cx={82} cy={88} r={4} fill="#ffffff" />
      <Circle cx={126} cy={88} r={4} fill="#ffffff" />
      {mood === 'sad' && (
        <G>
          <Path d="M64 78 Q76 70 88 72" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <Path d="M136 78 Q124 70 112 72" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </G>
      )}
      {beak}
      {mood === 'sad' && <Path d="M90 132 Q100 124 110 132" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />}
    </G>
  );
}

export function TopG({ kind }: { kind: Top }) {
  const base = 'M20 128 Q100 112 180 128 L180 200 L20 200 Z';
  switch (kind) {
    case 'tee_red':
      return <Path d={base} fill="#ef476f" />;
    case 'tee_blue':
      return (
        <G>
          <Path d={base} fill="#118ab2" />
          <Circle cx={100} cy={150} r={10} fill="#ffd23f" />
        </G>
      );
    case 'stripes':
      return (
        <G>
          <Path d={base} fill="#ffffff" />
          {[134, 152, 170, 188].map(y => <Rect key={y} x={20} y={y} width={160} height={8} fill="#06d6a0" />)}
        </G>
      );
    case 'dots':
      return (
        <G>
          <Path d={base} fill="#9b5de5" />
          {[[60, 150], [100, 140], [140, 150], [80, 175], [120, 175]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#fee440" />)}
        </G>
      );
    case 'raincoat':
      return (
        <G>
          <Path d="M20 118 Q100 100 180 118 L180 200 L20 200 Z" fill="#118ab2" />
          <Path d="M100 112 L100 200" stroke="#0b6b8a" strokeWidth={3} />
          {[134, 156, 178].map(y => <Circle key={y} cx={108} cy={y} r={4} fill="#ffd23f" />)}
        </G>
      );
    case 'pyjama':
      return (
        <G>
          <Path d={base} fill="#7b6cf6" />
          {[[60, 150], [104, 146], [146, 156], [84, 180], [126, 182]].map(([x, y]) => (
            <Path key={`${x}${y}`} d={starPath(x, y, 7, 3)} fill="#fee440" />
          ))}
        </G>
      );
  }
}

export function HatG({ kind }: { kind: Hat }) {
  switch (kind) {
    case 'cap':
      return (
        <G>
          <Path d="M52 62 Q100 4 148 62 Z" fill="#ef476f" />
          <Path d="M120 60 Q160 52 182 64 Q150 72 120 66 Z" fill="#c9184a" />
          <Circle cx={100} cy={26} r={6} fill="#c9184a" />
        </G>
      );
    case 'beanie':
      return (
        <G>
          <Path d="M48 66 Q100 -4 152 66 Z" fill="#118ab2" />
          <Rect x={44} y={56} width={112} height={16} rx={8} fill="#0b6b8a" />
          <Circle cx={100} cy={20} r={12} fill="#ffffff" />
        </G>
      );
    case 'party':
      return (
        <G>
          <Path d="M72 58 L100 -2 L128 58 Z" fill="#06d6a0" />
          <Path d="M82 38 L118 38 M90 20 L110 20" stroke="#ffffff" strokeWidth={5} />
          <Circle cx={100} cy={-4} r={8} fill="#ef476f" />
        </G>
      );
    case 'crown':
      return (
        <G>
          <Path d="M62 58 L66 18 L84 38 L100 10 L116 38 L134 18 L138 58 Z" fill="#ffc300" stroke="#e09f00" strokeWidth={3} strokeLinejoin="round" />
          <Circle cx={100} cy={44} r={6} fill="#ef476f" />
        </G>
      );
    case 'flower':
      return (
        <G>
          {[60, 80, 100, 120, 140].map((x, i) => (
            <G key={x}>
              <Circle cx={x} cy={48 - (i === 2 ? 6 : i % 2 ? 2 : 0)} r={10} fill={['#ff70a6', '#ffd670', '#70d6ff', '#ff9770', '#e9ff70'][i]} />
              <Circle cx={x} cy={48 - (i === 2 ? 6 : i % 2 ? 2 : 0)} r={4} fill="#ffffff" />
            </G>
          ))}
        </G>
      );
  }
}

export function ShoesG({ kind }: { kind: Shoes }) {
  const c = { sneakers: ['#118ab2', '#ffffff'], slippers: ['#ff70a6', '#ffd6e8'], boots: ['#2a9d8f', '#1f776d'] }[kind];
  if (kind === 'boots') {
    return (
      <G>
        <Path d="M58 160 L84 160 L86 186 L52 186 Q50 176 58 174 Z" fill={c[0]} stroke={c[1]} strokeWidth={2} />
        <Path d="M116 160 L142 160 L148 174 Q150 186 140 186 L114 186 Z" fill={c[0]} stroke={c[1]} strokeWidth={2} />
      </G>
    );
  }
  return (
    <G>
      <Ellipse cx={72} cy={180} rx={22} ry={11} fill={c[0]} />
      <Ellipse cx={128} cy={180} rx={22} ry={11} fill={c[0]} />
      <Ellipse cx={72} cy={186} rx={22} ry={4} fill={c[1]} />
      <Ellipse cx={128} cy={186} rx={22} ry={4} fill={c[1]} />
      {kind === 'slippers' && <Circle cx={72} cy={174} r={5} fill="#ffffff" />}
      {kind === 'slippers' && <Circle cx={128} cy={174} r={5} fill="#ffffff" />}
    </G>
  );
}

export function AccG({ kind }: { kind: Acc }) {
  switch (kind) {
    case 'glasses':
      return (
        <G>
          <Circle cx={78} cy={92} r={17} fill="none" stroke="#ef476f" strokeWidth={5} />
          <Circle cx={122} cy={92} r={17} fill="none" stroke="#ef476f" strokeWidth={5} />
          <Line x1={95} y1={92} x2={105} y2={92} stroke="#ef476f" strokeWidth={5} />
        </G>
      );
    case 'bowtie':
      return (
        <G>
          <Path d="M100 132 L76 120 L76 146 Z" fill="#9b5de5" />
          <Path d="M100 132 L124 120 L124 146 Z" fill="#9b5de5" />
          <Circle cx={100} cy={133} r={7} fill="#7b3fc4" />
        </G>
      );
    case 'scarf':
      return (
        <G>
          <Path d="M46 124 Q100 146 154 124 L156 138 Q100 162 44 138 Z" fill="#ef476f" />
          <Rect x={122} y={134} width={18} height={40} rx={6} fill="#ef476f" />
          {[142, 154, 166].map(y => <Rect key={y} x={122} y={y} width={18} height={4} fill="#ffffff" />)}
        </G>
      );
  }
}

export function Umbrella() {
  return (
    <G>
      <Path d="M150 40 L150 150 Q150 162 140 162" fill="none" stroke="#5c4b37" strokeWidth={5} strokeLinecap="round" />
      <Path d="M90 46 Q150 -14 210 46 Q195 36 180 46 Q165 36 150 46 Q135 36 120 46 Q105 36 90 46 Z" fill="#ef476f" stroke="#c9184a" strokeWidth={2} />
    </G>
  );
}

export function starPath(cx: number, cy: number, r: number, r2: number, n = 5) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r2 : r;
    const a = (Math.PI / n) * i - Math.PI / 2;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return d + 'Z';
}

/** Standalone Kiki. */
export function Kiki({ size = 200, ...p }: Props & { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-10 -20 220 220">
      <KikiG {...p} />
    </Svg>
  );
}
