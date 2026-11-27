/**
 * Atlas de texturas pixel-art generado por código (16×16 px por baldosa).
 * No hay ninguna imagen externa: cada textura es una función de dibujo.
 */
import * as THREE from 'three';
import { createRng } from '../game/rng.js';
import { MINERAL_IDS, mineralById } from '../data/minerals.js';

const TILE = 16;
const COLUMNS = 8;

const speckle = (palette) => (p, rng) => {
  for (let x = 0; x < TILE; x += 1) {
    for (let y = 0; y < TILE; y += 1) p(x, y, palette[Math.floor(rng() * palette.length)]);
  }
};

const rect = (p, x, y, w, h, color) => {
  for (let i = x; i < x + w; i += 1) for (let j = y; j < y + h; j += 1) p(i, j, color);
};

const STONE = ['#8a8884', '#928f8a', '#807e7a', '#8d8b86'];
const DIRT = ['#8b5e3c', '#7d5335', '#946744', '#6f492f'];
const PLANK = ['#b98a4f', '#c29358', '#b08247'];

const bricks = (base, mortar) => (p, rng) => {
  speckle(base)(p, rng);
  for (let row = 0; row < 4; row += 1) {
    rect(p, 0, row * 4 + 3, TILE, 1, mortar);
    rect(p, row % 2 ? 3 : 11, row * 4, 1, 3, mortar);
  }
};

const planks = (palette) => (p, rng) => {
  speckle(palette)(p, rng);
  for (let row = 0; row < 4; row += 1) {
    rect(p, 0, row * 4 + 3, TILE, 1, '#7a5630');
    rect(p, (row * 5 + 4) % TILE, row * 4, 1, 3, '#8c653a');
  }
};

const ore = (color) => (p, rng) => {
  speckle(STONE)(p, rng);
  const light = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55).getStyle();
  for (const [x, y] of [[2, 2], [9, 1], [11, 6], [4, 8], [8, 11], [1, 12], [12, 12]]) {
    rect(p, x, y, 3, 2, color);
    rect(p, x + 1, y + 2, 2, 1, color);
    p(x, y, light);
  }
};

const mineralBlock = (color) => (p) => {
  const base = new THREE.Color(color);
  const shade = (amount) => base.clone().offsetHSL(0, 0, amount).getStyle();
  rect(p, 0, 0, TILE, TILE, shade(0));
  rect(p, 0, 0, TILE, 2, shade(0.18));
  rect(p, 0, 0, 2, TILE, shade(0.18));
  rect(p, 0, 14, TILE, 2, shade(-0.18));
  rect(p, 14, 0, 2, TILE, shade(-0.18));
  for (let i = 0; i < 5; i += 1) rect(p, 4 + i, 9 - i, 2, 1, shade(0.22));
};

const TILES = {
  grassTop: speckle(['#6fae3e', '#79ba46', '#66a238', '#74b441']),
  grassDarkTop: speckle(['#62a036', '#6aaa3c', '#599431']),
  grassSide: (p, rng) => {
    speckle(DIRT)(p, rng);
    for (let x = 0; x < TILE; x += 1) {
      rect(p, x, 0, 1, 3 + Math.floor(rng() * 3), x % 3 ? '#6fae3e' : '#62a036');
    }
  },
  dirt: speckle(DIRT),
  dirtPath: speckle(['#a8814f', '#b38c58', '#9b7546']),
  stone: speckle(STONE),
  cobble: (p, rng) => {
    speckle(['#77746f', '#6c6a66'])(p, rng);
    for (const [x, y, w, h] of [[1, 1, 6, 5], [9, 0, 6, 4], [8, 6, 7, 5], [0, 8, 6, 6], [8, 13, 5, 3]]) {
      rect(p, x, y, w, h, '#9a968f');
      rect(p, x, y, w, 1, '#b1ada5');
    }
  },
  brick: bricks(['#a29e95', '#aaa69d', '#9a968e'], '#6d6a63'),
  whiteStone: bricks(['#e9e4d8', '#f1ece0'], '#bdb6a6'),
  redStone: bricks(['#bc453a', '#c54e42'], '#8a2f28'),
  gravel: speckle(['#8f8780', '#756e68', '#a29a91', '#625c57']),
  sand: speckle(['#dccb8e', '#e4d49a', '#d2c083']),
  water: (p, rng) => {
    speckle(['#3d78d6', '#4484e0'])(p, rng);
    rect(p, 2, 4, 5, 1, '#79aef0');
    rect(p, 9, 11, 5, 1, '#79aef0');
  },
  plank: planks(PLANK),
  roof: planks(['#6e4527', '#774c2c', '#654022']),
  logSide: (p, rng) => {
    speckle(['#6b4d2d', '#5f4427'])(p, rng);
    for (const x of [1, 5, 9, 13]) rect(p, x, 0, 1, TILE, '#4c351e');
  },
  logTop: (p) => {
    rect(p, 0, 0, 16, 16, '#5f4427');
    rect(p, 2, 2, 12, 12, '#c49a61');
    rect(p, 4, 4, 8, 8, '#a67f4b');
    rect(p, 6, 6, 4, 4, '#c49a61');
  },
  leaves: speckle(['#3f7f2c', '#4a9034', '#356c25', '#56a03c', '#2f6021']),
  glass: (p) => {
    rect(p, 0, 0, 16, 16, '#6b4d2d');
    rect(p, 2, 2, 12, 12, '#a9dcf0');
    rect(p, 7, 2, 2, 12, '#6b4d2d');
    rect(p, 2, 7, 12, 2, '#6b4d2d');
    rect(p, 3, 3, 2, 2, '#e4f6fd');
  },
  doorTop: (p, rng) => {
    speckle(['#8a602f', '#936835'])(p, rng);
    rect(p, 3, 3, 4, 5, '#2b2118');
    rect(p, 9, 3, 4, 5, '#2b2118');
    rect(p, 0, 0, 1, 16, '#4c351e');
    rect(p, 15, 0, 1, 16, '#4c351e');
  },
  doorBottom: (p, rng) => {
    speckle(['#8a602f', '#936835'])(p, rng);
    rect(p, 3, 2, 10, 5, '#7a5329');
    rect(p, 3, 9, 10, 5, '#7a5329');
    rect(p, 11, 0, 2, 2, '#e8c95a');
  },
  lamp: (p, rng) => {
    speckle(['#ffd35c', '#ffe08a', '#f5b93d'])(p, rng);
    rect(p, 0, 0, 16, 2, '#7a4f22');
    rect(p, 0, 14, 16, 2, '#7a4f22');
    rect(p, 5, 5, 6, 6, '#fff6c9');
  },
  mailbox: (p) => {
    rect(p, 0, 0, 16, 16, '#c23b30');
    rect(p, 0, 0, 16, 2, '#e5645a');
    rect(p, 3, 5, 10, 2, '#2b1210');
    rect(p, 4, 9, 8, 5, '#f2ead8');
    rect(p, 5, 10, 2, 1, '#c23b30');
  },
};

for (const id of MINERAL_IDS) {
  const { color } = mineralById(id);
  TILES[`ore_${id}`] = ore(color);
  TILES[`block_${id}`] = mineralBlock(color);
}

/** Qué baldosa va en cada cara: [arriba, lados, abajo, frente]. */
const FACES = {
  grass: ['grassTop', 'grassSide', 'dirt'],
  grassDark: ['grassDarkTop', 'grassSide', 'dirt'],
  log: ['logTop', 'logSide', 'logTop'],
  // La puerta y el buzón solo muestran su dibujo en las caras que ve la cámara.
  doorTop: ['plank', 'plank', 'plank', 'doorTop'],
  doorBottom: ['plank', 'plank', 'plank', 'doorBottom'],
  mailbox: ['redStone', 'redStone', 'plank', 'mailbox'],
};

export function faceTile(type, face) {
  const faces = FACES[type] ?? [type, type, type];
  if (face === 'top') return faces[0];
  if (face === 'bottom') return faces[2];
  if (face === 'front') return faces[3] ?? faces[1];
  return faces[1];
}

export function createAtlas() {
  const names = Object.keys(TILES);
  const rows = Math.ceil(names.length / COLUMNS);
  const canvas = document.createElement('canvas');
  canvas.width = COLUMNS * TILE;
  canvas.height = rows * TILE;
  const ctx = canvas.getContext('2d');
  const uv = {};

  names.forEach((name, i) => {
    const ox = (i % COLUMNS) * TILE;
    const oy = Math.floor(i / COLUMNS) * TILE;
    const rng = createRng(i * 7919 + 17);
    const pixel = (x, y, color) => {
      if (x < 0 || y < 0 || x >= TILE || y >= TILE) return;
      ctx.fillStyle = color;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    };
    TILES[name](pixel, rng);
    // Pequeño margen interior para que no se cuele la baldosa vecina.
    const e = 0.02;
    uv[name] = {
      u0: (ox + e) / canvas.width,
      u1: (ox + TILE - e) / canvas.width,
      v0: 1 - (oy + TILE - e) / canvas.height,
      v1: 1 - (oy + e) / canvas.height,
    };
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, uv };
}
