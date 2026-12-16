import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Activity } from './src/activities';
import { initAudio, music, setAudioFlags } from './src/sound';
import { StoreProvider, useStore } from './src/store';
import { color } from './src/theme';
import { FavouritesScreen, HubScreen, SearchScreen, SettingsScreen, TitleScreen } from './src/screens/menus';
import { PlayScreen } from './src/screens/Play';
import { Behind } from './src/ui/kit';
import { ParentGate, RotateHint, TimeUp } from './src/ui/overlays';

type Route =
  | { name: 'title' }
  | { name: 'hub' }
  | { name: 'favourites' }
  | { name: 'search' }
  | { name: 'settings' }
  | { name: 'play'; id: string; from: 'hub' | 'favourites' | 'search' };

function Root() {
  const { ready, settings, timerEndsAt, startTimer } = useStore();
  const [route, setRoute] = useState<Route>({ name: 'title' });
  const [page, setPage] = useState(0);
  const [gate, setGate] = useState<null | 'settings' | 'unlock'>(null);
  const [locked, setLocked] = useState(false);
  const { width, height } = useWindowDimensions();
  const [stayUpright, setStayUpright] = useState(false);
  const askTurn = height > width && !stayUpright; // only on web: the native app is locked to landscape

  useEffect(() => { initAudio(); }, []);
  useEffect(() => { setAudioFlags(settings); }, [settings]);

  // Screen timer: checked every second and whenever the app comes back to the front.
  useEffect(() => {
    const check = () => setLocked(timerEndsAt != null && Date.now() >= timerEndsAt);
    check();
    const t = setInterval(check, 1000);
    const sub = AppState.addEventListener('change', s => s === 'active' && check());
    return () => { clearInterval(t); sub.remove(); };
  }, [timerEndsAt]);

  // Music in the menus only; games set their own.
  useEffect(() => {
    if (locked) music(false);
    else if (route.name !== 'play') music(true);
  }, [route.name, locked]);

  const routeRef = useRef(route);
  useEffect(() => {
    routeRef.current = route;
  });
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const r = routeRef.current;
      if (gate) { setGate(null); return true; }
      if (r.name === 'title') return false;
      if (r.name === 'hub') setRoute({ name: 'title' });
      else if (r.name === 'play') setRoute({ name: r.from } as Route);
      else setRoute({ name: 'hub' });
      return true;
    });
    return () => sub.remove();
  }, [gate]);

  if (!ready) return <View style={styles.root} />;

  const open = (from: 'hub' | 'favourites' | 'search') => (a: Activity) => setRoute({ name: 'play', id: a.id, from });
  const toHub = () => setRoute({ name: 'hub' });

  let screen;
  switch (route.name) {
    case 'title':
      screen = <TitleScreen onPlay={toHub} />;
      break;
    case 'hub':
      screen = (
        <HubScreen
          page={page}
          setPage={setPage}
          onOpen={open('hub')}
          onHome={() => setRoute({ name: 'title' })}
          onFavourites={() => setRoute({ name: 'favourites' })}
          onSearch={() => setRoute({ name: 'search' })}
          onSettings={() => setGate('settings')}
        />
      );
      break;
    case 'favourites':
      screen = <FavouritesScreen onOpen={open('favourites')} onBack={toHub} />;
      break;
    case 'search':
      screen = <SearchScreen onOpen={open('search')} onBack={toHub} />;
      break;
    case 'settings':
      screen = <SettingsScreen onBack={toHub} />;
      break;
    case 'play': {
      const from = route.from;
      screen = <PlayScreen key={route.id} id={route.id} onExit={() => setRoute({ name: from } as Route)} />;
      break;
    }
  }

  return (
    <View style={styles.root}>
      <Behind hidden={askTurn}>
        {!locked && <Behind hidden={!!gate}>{screen}</Behind>}
        {locked && !gate && <TimeUp onUnlock={() => setGate('unlock')} />}
        {gate && (
          <ParentGate
            onCancel={() => setGate(null)}
            onPass={() => {
              if (gate === 'unlock') { startTimer(null); setLocked(false); setRoute({ name: 'settings' }); }
              else setRoute({ name: 'settings' });
              setGate(null);
            }}
          />
        )}
      </Behind>
      {askTurn && <RotateHint onSkip={() => setStayUpright(true)} />}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      <SafeAreaView style={styles.root} edges={['left', 'right']}>
        <StoreProvider>
          <Root />
        </StoreProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
});
