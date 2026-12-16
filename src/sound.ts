import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { MUSIC, SFX, VOICE } from './audioFiles';

export type Sfx = keyof typeof SFX;
export type Voice = keyof typeof VOICE;

let flags = { sound: true, music: true, voice: true };
const sfxPlayers = new Map<Sfx, AudioPlayer>();
let voicePlayer: AudioPlayer | null = null;
let musicPlayer: AudioPlayer | null = null;
let musicWanted = false;

export async function initAudio() {
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
  } catch {}
}

function player(k: Sfx) {
  let p = sfxPlayers.get(k);
  if (!p) {
    p = createAudioPlayer(SFX[k]);
    sfxPlayers.set(k, p);
  }
  return p;
}

export function sfx(k: Sfx) {
  if (!flags.sound) return;
  try {
    const p = player(k);
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

export function say(k: Voice) {
  if (!flags.voice) return;
  try {
    if (!voicePlayer) voicePlayer = createAudioPlayer(VOICE[k]);
    else voicePlayer.replace(VOICE[k]);
    voicePlayer.play();
  } catch {}
}

export function hush() {
  try { voicePlayer?.pause(); } catch {}
}

const PRAISE: Voice[] = ['great1', 'great2', 'great3', 'great4'];
export function praise() {
  say(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
}

function syncMusic() {
  try {
    if (musicWanted && flags.music) {
      if (!musicPlayer) {
        musicPlayer = createAudioPlayer(MUSIC);
        musicPlayer.loop = true;
        musicPlayer.volume = 0.3;
      }
      musicPlayer.play();
    } else musicPlayer?.pause();
  } catch {}
}

/** Music plays in menus and calm games, never under narration-heavy moments the caller turns off. */
export function music(on: boolean) {
  musicWanted = on;
  syncMusic();
}

export function setAudioFlags(f: { sound: boolean; music: boolean; voice: boolean }) {
  flags = f;
  if (!f.voice) hush();
  syncMusic();
}
