import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { byId } from '../activities';
import { hush, music, say } from '../sound';
import { color } from '../theme';
import { Behind, IconButton, PickArea } from '../ui/kit';
import { Celebration } from '../ui/overlays';
import { Pairs } from '../games/Pairs';
import { Jigsaw } from '../games/Jigsaw';
import { Colouring } from '../games/Colouring';
import { Sort } from '../games/Sort';
import { Bubbles, Colours, JumpRope } from '../games/Motor';
import { Bedtime } from '../games/Bedtime';
import { DressUp } from '../games/DressUp';

export type GameProps = { onDone: () => void };

/** S10-S16 by mechanic, plus S17 when a game reports done. */
export function PlayScreen({ id, onExit }: { id: string; onExit: () => void }) {
  const a = byId(id);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!a) return;
    music(a.mechanic === 'colouring' || a.mechanic === 'dressup' || a.mechanic === 'jigsaw');
    const t = setTimeout(() => say(a.intro), 300);
    return () => { clearTimeout(t); hush(); };
  }, [a, round]);

  if (!a) return null;
  const c = a.content;
  const props: GameProps = { onDone: () => setDone(true) };
  let game;
  switch (c.kind) {
    case 'pairs': game = <Pairs {...props} set={c.set} pairs={c.pairs} />; break;
    case 'jigsaw': game = <Jigsaw {...props} scene={c.scene} cols={c.cols} rows={c.rows} seed={c.seed + round} />; break;
    case 'colouring': game = <Colouring {...props} page={c.page} id={a.id} />; break;
    case 'sort': game = <Sort {...props} bins={c.bins} items={c.items} />; break;
    case 'bubbles': game = <Bubbles {...props} goal={c.goal} />; break;
    case 'jump': game = <JumpRope {...props} goal={c.goal} />; break;
    case 'colours': game = <Colours {...props} rounds={c.rounds} />; break;
    case 'bedtime': game = <Bedtime {...props} />; break;
    case 'dressup': game = <DressUp {...props} variant={c.variant} />; break;
  }

  return (
    <View style={styles.fill}>
      <Behind hidden={done}>
        <PickArea key={round}><View style={styles.fill}>{game}</View></PickArea>
        <View style={styles.topLeft} pointerEvents="box-none">
          <IconButton icon="home" label="Kembali ke menu" onPress={onExit} />
        </View>
        <View style={styles.topRight} pointerEvents="box-none">
          <IconButton icon="sound" label="Dengar petunjuk" onPress={() => say(a.intro)} />
        </View>
      </Behind>
      {done && <Celebration onReplay={() => { setDone(false); setRound(r => r + 1); }} onExit={onExit} />}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color.bg },
  topLeft: { position: 'absolute', top: 12, left: 16, zIndex: 60 },
  topRight: { position: 'absolute', top: 12, right: 16, zIndex: 60 },
});
