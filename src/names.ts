// Indonesian names for ids, for screen reader labels. Children never see these.

export const ITEM_NAME: Record<string, string> = {
  cat: 'kucing', dog: 'anjing', fish: 'ikan', frog: 'katak', cow: 'sapi', bee: 'lebah', owl: 'burung hantu', pig: 'babi',
  apple: 'apel', banana: 'pisang', orange: 'jeruk', grapes: 'anggur', strawberry: 'stroberi', pear: 'pir',
  watermelon: 'semangka', cherry: 'ceri', tomato: 'tomat', broccoli: 'brokoli', carrot: 'wortel', corn: 'jagung',
  car: 'mobil', bus: 'bus', boat: 'perahu', plane: 'pesawat', rocket: 'roket', train: 'kereta',
  ball: 'bola', block: 'balok', teddy: 'boneka beruang', duck: 'bebek', kite: 'layang-layang', drum: 'gendang',
  s_circle: 'lingkaran', s_square: 'kotak', s_triangle: 'segitiga', s_star: 'bintang', s_heart: 'hati', s_diamond: 'belah ketupat',
  btn_circle: 'kancing bulat', btn_square: 'kancing kotak', btn_triangle: 'kancing segitiga', btn_star: 'kancing bintang',
  leaf_red: 'daun merah', leaf_yellow: 'daun kuning', leaf_green: 'daun hijau', leaf_orange: 'daun oranye',
  blob_red: 'merah', blob_yellow: 'kuning', blob_green: 'hijau', blob_blue: 'biru', blob_purple: 'ungu', blob_orange: 'oranye',
  sun: 'matahari', cloud: 'awan', rainbow: 'pelangi', flower: 'bunga', butterfly: 'kupu-kupu',
  sponge: 'spons', toothbrush: 'sikat gigi', book: 'buku', lamp: 'lampu', moon: 'bulan', basket: 'keranjang', toybox: 'kotak mainan',
};

export const COLOUR_NAME: Record<string, string> = {
  red: 'merah', yellow: 'kuning', green: 'hijau', blue: 'biru', purple: 'ungu', orange: 'oranye',
};

/** Colouring palette, by hex. */
export const PAINT_NAME: Record<string, string> = {
  '#e63946': 'merah', '#ff7f11': 'oranye', '#ffc300': 'kuning', '#8ac926': 'hijau muda', '#2a9d4b': 'hijau', '#4cc9f0': 'biru muda',
  '#1d7bd8': 'biru', '#8e44c9': 'ungu', '#ff70a6': 'merah muda', '#8d6e63': 'cokelat', '#2b2140': 'hitam', '#ffd6a5': 'krem',
};

export const CLOTHES_NAME: Record<string, string> = {
  cap: 'topi pet', beanie: 'kupluk', party: 'topi pesta', crown: 'mahkota', flower: 'bando bunga',
  tee_red: 'kaus merah', tee_blue: 'kaus biru', stripes: 'kaus garis', dots: 'kaus polkadot', raincoat: 'jas hujan', pyjama: 'piyama',
  sneakers: 'sepatu kets', slippers: 'sandal', boots: 'sepatu bot',
  glasses: 'kacamata', bowtie: 'dasi kupu-kupu', scarf: 'syal', umbrella: 'payung',
};

/** Sort bins, by bin id. */
export const BIN_NAME: Record<string, string> = {
  ...COLOUR_NAME, circle: 'lingkaran', square: 'kotak', triangle: 'segitiga', star: 'bintang',
  fruit: 'buah', toys: 'mainan', box: 'kotak mainan',
};

export const nameOf = (map: Record<string, string>, id: string) => map[id] ?? id;
