import type { ItemId } from './art/items';
import type { Voice } from './sound';

export type Mechanic = 'pairs' | 'jigsaw' | 'colouring' | 'sort' | 'motor' | 'bedtime' | 'dressup';

export type Bin = { id: string; accepts: readonly string[] | '*'; look: { item?: ItemId; paint?: string; shape?: string } };

export type Content =
  | { kind: 'pairs'; set: readonly ItemId[]; pairs: number }
  | { kind: 'jigsaw'; scene: 'park' | 'garden' | 'beach' | 'night' | 'farm'; cols: number; rows: number; seed: number }
  | { kind: 'colouring'; page: 'kiki' | 'house' | 'car' | 'fish' }
  | { kind: 'sort'; bins: readonly Bin[]; items: readonly ItemId[] }
  | { kind: 'bubbles'; goal: number }
  | { kind: 'jump'; goal: number }
  | { kind: 'colours'; rounds: number }
  | { kind: 'bedtime' }
  | { kind: 'dressup'; variant: 'play' | 'rain' };

export type Activity = { id: string; title: string; mechanic: Mechanic; intro: Voice; content: Content };

export const MECHANICS: Record<Mechanic, { label: string; tile: `tile-${string}` }> = {
  pairs: { label: 'Pasangan', tile: 'tile-pairs' },
  jigsaw: { label: 'Puzzle', tile: 'tile-jigsaw' },
  colouring: { label: 'Mewarnai', tile: 'tile-colouring' },
  sort: { label: 'Sortir', tile: 'tile-sort' },
  motor: { label: 'Gerak', tile: 'tile-motor' },
  bedtime: { label: 'Tidur', tile: 'tile-bedtime' },
  dressup: { label: 'Dandan', tile: 'tile-dressup' },
};

const ANIMALS = ['cat', 'dog', 'fish', 'frog', 'cow', 'bee', 'owl', 'pig'] as const;
const FRUIT = ['apple', 'banana', 'orange', 'grapes', 'strawberry', 'pear', 'watermelon', 'cherry'] as const;
const VEHICLES = ['car', 'bus', 'boat', 'plane', 'rocket', 'train'] as const;
const TOYS = ['ball', 'block', 'teddy', 'duck', 'kite', 'drum'] as const;

// Order = hub order. Easy ones first so page 1 suits the youngest.
export const ACTIVITIES: readonly Activity[] = [
  { id: 'pairs-animals', title: 'Pasangan Hewan', mechanic: 'pairs', intro: 'pairs', content: { kind: 'pairs', set: ANIMALS, pairs: 3 } },
  { id: 'jigsaw-park', title: 'Puzzle Taman', mechanic: 'jigsaw', intro: 'jigsaw', content: { kind: 'jigsaw', scene: 'park', cols: 2, rows: 2, seed: 11 } },
  { id: 'colour-kiki', title: 'Mewarnai Kiki', mechanic: 'colouring', intro: 'colouring', content: { kind: 'colouring', page: 'kiki' } },
  { id: 'sort-lunch', title: 'Makan Siang', mechanic: 'sort', intro: 'lunch', content: {
    kind: 'sort',
    bins: [
      { id: 'red', accepts: ['tomato', 'apple'], look: { paint: '#e63946' } },
      { id: 'green', accepts: ['broccoli', 'pear'], look: { paint: '#2a9d4b' } },
      { id: 'orange', accepts: ['carrot', 'orange'], look: { paint: '#ff7f11' } },
    ],
    items: ['tomato', 'broccoli', 'carrot', 'apple', 'pear', 'orange'],
  } },
  { id: 'bubbles', title: 'Gelembung', mechanic: 'motor', intro: 'bubbles', content: { kind: 'bubbles', goal: 15 } },
  { id: 'bedtime', title: 'Bobok Kiki', mechanic: 'bedtime', intro: 'bed_bath', content: { kind: 'bedtime' } },

  { id: 'dressup', title: 'Dandan Kiki', mechanic: 'dressup', intro: 'dressup', content: { kind: 'dressup', variant: 'play' } },
  { id: 'pairs-fruit', title: 'Pasangan Buah', mechanic: 'pairs', intro: 'pairs', content: { kind: 'pairs', set: FRUIT, pairs: 4 } },
  { id: 'jigsaw-garden', title: 'Puzzle Kebun', mechanic: 'jigsaw', intro: 'jigsaw', content: { kind: 'jigsaw', scene: 'garden', cols: 3, rows: 2, seed: 5 } },
  { id: 'colour-house', title: 'Mewarnai Rumah', mechanic: 'colouring', intro: 'colouring', content: { kind: 'colouring', page: 'house' } },
  { id: 'sort-buttons', title: 'Kancing', mechanic: 'sort', intro: 'buttons', content: {
    kind: 'sort',
    bins: ['circle', 'square', 'triangle', 'star'].map(s => ({ id: s, accepts: [`btn_${s}`], look: { shape: s } })),
    items: ['btn_circle', 'btn_square', 'btn_triangle', 'btn_star'],
  } },
  { id: 'jump', title: 'Lompat Tali', mechanic: 'motor', intro: 'jump', content: { kind: 'jump', goal: 8 } },

  { id: 'colours', title: 'Tebak Warna', mechanic: 'motor', intro: 'rainbow', content: { kind: 'colours', rounds: 6 } },
  { id: 'sort-leaves', title: 'Daun Warna-warni', mechanic: 'sort', intro: 'leaves', content: {
    kind: 'sort',
    bins: [
      { id: 'red', accepts: ['leaf_red'], look: { item: 'basket', paint: '#e63946' } },
      { id: 'yellow', accepts: ['leaf_yellow'], look: { item: 'basket', paint: '#ffc300' } },
      { id: 'green', accepts: ['leaf_green'], look: { item: 'basket', paint: '#2a9d4b' } },
    ],
    items: ['leaf_red', 'leaf_yellow', 'leaf_green', 'leaf_red', 'leaf_yellow', 'leaf_green'],
  } },
  { id: 'pairs-vehicles', title: 'Pasangan Kendaraan', mechanic: 'pairs', intro: 'pairs', content: { kind: 'pairs', set: VEHICLES, pairs: 4 } },
  { id: 'jigsaw-beach', title: 'Puzzle Pantai', mechanic: 'jigsaw', intro: 'jigsaw', content: { kind: 'jigsaw', scene: 'beach', cols: 3, rows: 2, seed: 8 } },
  { id: 'colour-car', title: 'Mewarnai Mobil', mechanic: 'colouring', intro: 'colouring', content: { kind: 'colouring', page: 'car' } },
  { id: 'sort-shopping', title: 'Belanja', mechanic: 'sort', intro: 'shopping', content: {
    kind: 'sort',
    bins: [
      { id: 'fruit', accepts: ['apple', 'banana', 'grapes'], look: { item: 'basket' } },
      { id: 'toys', accepts: ['ball', 'duck', 'block'], look: { item: 'toybox' } },
    ],
    items: ['apple', 'ball', 'banana', 'duck', 'grapes', 'block'],
  } },

  { id: 'rain', title: 'Kiki dan Hujan', mechanic: 'dressup', intro: 'rain', content: { kind: 'dressup', variant: 'rain' } },
  { id: 'pairs-toys', title: 'Pasangan Mainan', mechanic: 'pairs', intro: 'pairs', content: { kind: 'pairs', set: TOYS, pairs: 6 } },
  { id: 'jigsaw-night', title: 'Puzzle Malam', mechanic: 'jigsaw', intro: 'jigsaw', content: { kind: 'jigsaw', scene: 'night', cols: 3, rows: 3, seed: 3 } },
  { id: 'colour-fish', title: 'Mewarnai Ikan', mechanic: 'colouring', intro: 'colouring', content: { kind: 'colouring', page: 'fish' } },
  { id: 'sort-tidy', title: 'Rapikan Mainan', mechanic: 'sort', intro: 'tidy', content: {
    kind: 'sort',
    bins: [{ id: 'box', accepts: '*', look: { item: 'toybox' } }],
    items: ['ball', 'teddy', 'duck', 'block', 'drum'],
  } },
  { id: 'jigsaw-farm', title: 'Puzzle Peternakan', mechanic: 'jigsaw', intro: 'jigsaw', content: { kind: 'jigsaw', scene: 'farm', cols: 3, rows: 3, seed: 21 } },
];

export const byId = (id: string) => ACTIVITIES.find(a => a.id === id);
