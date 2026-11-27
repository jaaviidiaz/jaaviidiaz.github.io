/**
 * Generación del mapa. Es lógica pura (sin Three.js): produce bloques, celdas
 * transitables y puntos de interacción. La escena, las colisiones y el minimapa
 * leen de aquí.
 *
 * Coordenadas: 1 casilla = 1 unidad. El bloque (x, y, z) está centrado en x/z y
 * ocupa desde y hasta y+1. El suelo es la capa y = -1.
 */
import { createRng } from './rng.js';
import { formatPercent } from '../data/model.js';

export const HALF = 28;
export const SIZE = HALF * 2 + 1;
export const SPAWN = { x: 0, z: 3.5 };

export const key = (x, y, z) => `${x},${y},${z}`;
export const cellIndex = (x, z) => (z + HALF) * SIZE + (x + HALF);
const inGrid = (x, z) => Math.abs(x) <= HALF && Math.abs(z) <= HALF;

/** Contorno irregular de la isla. */
const islandRadius = (angle) => 24 + 1.4 * Math.sin(3 * angle) + 0.9 * Math.sin(5 * angle + 1.3);
export const isLand = (x, z) => Math.hypot(x, z) <= islandRadius(Math.atan2(z, x));

/** Parcelas de la aldea, en orden de preferencia. */
const PLOTS = [
  [-9, -5], [-15, -5], [-9, 5], [-15, 5],
  [-9, -11], [-15, -11], [-9, 11], [-15, 11],
];

/** Huecos de la mina para vetas, en orden de preferencia. */
const VEINS = [
  [-3, -11], [3, -11], [-3, -14], [3, -14], [-6, -11], [6, -11],
  [-3, -17], [3, -17], [-6, -14], [6, -14], [-6, -17], [6, -17],
];

const between = (v, a, b) => v >= a && v <= b;

export function buildWorld(portfolio) {
  const rng = createRng(1907);
  const blocks = new Map();
  const glow = new Map(); // bloques que emiten luz
  const walkable = new Uint8Array(SIZE * SIZE);
  const topColor = new Map(); // tipo de suelo, para el minimapa
  const interactables = [];
  const labels = [];
  const decor = [];

  const put = (x, y, z, type, emissive = false) => {
    const k = key(x, y, z);
    blocks.delete(k);
    glow.delete(k);
    (emissive ? glow : blocks).set(k, type);
  };
  const block = (x, z) => {
    if (inGrid(x, z)) walkable[cellIndex(x, z)] = 0;
  };
  const solid = (x, y, z, type, emissive) => {
    put(x, y, z, type, emissive);
    if (y < 2) block(x, z);
  };

  // Terreno
  const groundType = (x, z) => {
    const r = Math.hypot(x, z);
    const pond = Math.hypot(x - 13, z + 12);
    if (pond <= 3) return 'water';
    if (pond <= 4.4) return 'sand';
    if (r <= 6.3) return r > 5.3 ? 'cobble' : 'brick';
    // Mina
    if (between(x, -1, 1) && between(z, -18, -6)) return 'cobble';
    if (between(x, -7, 7) && between(z, -19, -9)) return rng() < 0.18 ? 'stone' : 'gravel';
    // Aldea
    if (between(x, -18, -5) && between(z, -1, 1)) return 'plank';
    if (x === -12 && between(z, -14, 14)) return 'plank';
    if (between(x, -17, -7) && [-8, -2, 8, 14].includes(z)) return 'dirtPath';
    // Torre
    if (between(x, 5, 13) && between(z, -1, 1)) return 'cobble';
    if (between(x, 10, 14) && between(z, 2, 5)) return 'cobble';
    // Estadísticas
    if (between(x, -1, 1) && between(z, 5, 9)) return 'plank';
    if (between(x, -4, 5) && between(z, 8, 9)) return 'plank';
    if (between(x, 4, 5) && between(z, 8, 14)) return 'plank';
    if (between(x, -4, 5) && between(z, 13, 14)) return 'plank';
    return rng() < 0.12 ? 'grassDark' : 'grass';
  };

  for (let x = -HALF; x <= HALF; x += 1) {
    for (let z = -HALF; z <= HALF; z += 1) {
      if (!isLand(x, z)) continue;
      const ground = groundType(x, z);
      put(x, -1, z, ground);
      topColor.set(`${x},${z}`, ground);
      if (ground !== 'water') walkable[cellIndex(x, z)] = 1;

      // Parte inferior de la isla flotante: se estrecha con la profundidad.
      const margin = islandRadius(Math.atan2(z, x)) - Math.hypot(x, z);
      const depth = Math.min(11, Math.floor(margin / 1.7 + rng() * 2.2) + 1);
      for (let d = 1; d <= depth; d += 1) {
        const type = d <= 2 ? 'dirt' : rng() < 0.04 ? 'ore_coal' : 'stone';
        put(x, -1 - d, z, type);
      }

      if ((ground === 'grass' || ground === 'grassDark') && rng() < 0.05) {
        const colors = ['#f2f0e8', '#f5d13d', '#e5533d', '#8f6be8'];
        decor.push({
          x: x + (rng() - 0.5) * 0.6,
          z: z + (rng() - 0.5) * 0.6,
          color: colors[Math.floor(rng() * colors.length)],
        });
      }
    }
  }

  // 1. Plaza central: monolito con el avatar
  for (let x = -1; x <= 1; x += 1) {
    for (let z = -3; z <= -1; z += 1) solid(x, 0, z, 'brick');
  }
  solid(0, 1, -2, 'brick');
  interactables.push({
    id: 'profile',
    zone: 'spawn',
    x: 0, z: -2, radius: 3.4,
    stand: { x: 0, z: 1 },
    title: portfolio.user.name,
    hint: 'Leer el pergamino',
    panel: { type: 'profile' },
    hit: { w: 3, h: 4.6, d: 3, y: 2.3 },
  });
  labels.push({ text: portfolio.user.name, x: 0, y: 5.4, z: -2, size: 0.8 });

  // Faroles repartidos por los caminos.
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [9, -3], [-5, 9], [-18, 2]]) {
    solid(x, 0, z, 'log');
    solid(x, 1, z, 'lamp', true);
  }

  // 2. Aldea de proyectos
  const plots = [
    ...portfolio.projects.map((project, index) => ({ kind: 'project', project, index })),
    ...(portfolio.upcoming ?? []).map((item, index) => ({ kind: 'upcoming', item, index })),
  ].slice(0, PLOTS.length);

  plots.forEach((plot, i) => {
    const [hx, hz] = PLOTS[i];
    const chest = { x: hx + 1, z: hz + 2 };

    if (plot.kind === 'project') {
      const { project } = plot;
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const corner = dx !== 0 && dz !== 0;
          solid(hx + dx, 0, hz + dz, corner ? 'log' : 'plank');
          solid(hx + dx, 1, hz + dz, corner ? 'log' : 'plank');
          put(hx + dx, 2, hz + dz, 'roof');
        }
      }
      put(hx, 0, hz + 1, 'doorBottom');
      put(hx, 1, hz + 1, 'doorTop');
      put(hx + 1, 1, hz, 'glass');
      put(hx - 1, 1, hz, 'glass');
      put(hx, 3, hz, `block_${project.mineral.id}`, true);

      block(chest.x, chest.z);
      interactables.push({
        id: `project:${project.name}`,
        zone: 'projects',
        x: chest.x, z: chest.z, radius: 2.3,
        stand: { x: hx + 1, z: hz + 3 },
        title: project.name,
        hint: 'Abrir cofre',
        detail: `${project.language ?? 'Sin lenguaje'} · bloque de ${project.mineral.name.toLowerCase()}`,
        panel: { type: 'project', index: plot.index },
        hit: { w: 3.4, h: 4, d: 4.4, y: 2, x: hx, z: hz + 0.5 },
        chest: true,
      });
      labels.push({ text: project.name, x: hx, y: 4.7, z: hz, size: 0.68, color: project.mineral.color });
    } else {
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        solid(hx + dx, 0, hz + dz, 'log');
        solid(hx + dx, 1, hz + dz, 'log');
      }
      solid(hx, 0, hz - 1, 'plank');
      solid(hx - 1, 0, hz, 'plank');
      put(hx - 1, 2, hz - 1, 'plank');
      put(hx, 2, hz - 1, 'plank');
      block(hx, hz);
      interactables.push({
        id: `upcoming:${plot.item.name}`,
        zone: 'projects',
        x: hx, z: hz + 1, radius: 2.4,
        stand: { x: hx, z: hz + 3 },
        title: plot.item.name,
        hint: 'Ver la obra',
        detail: 'Proyecto en proceso',
        panel: { type: 'upcoming', index: plot.index },
        hit: { w: 3, h: 3, d: 3, y: 1.5, x: hx, z: hz },
      });
      labels.push({ text: `${plot.item.name} (en obras)`, x: hx, y: 3.8, z: hz, size: 0.62 });
    }
  });
  labels.push({ text: 'Aldea de proyectos', x: -12, y: 6.4, z: 0, size: 1, zoneTitle: true });

  // 3. Mina de habilidades
  for (let x = -8; x <= 8; x += 1) {
    const h = 2 + Math.floor(rng() * 3);
    for (let y = 0; y < h; y += 1) solid(x, y, -20, rng() < 0.12 ? 'ore_coal' : 'stone');
  }
  for (let z = -19; z <= -14; z += 1) {
    const h = 1 + Math.floor(rng() * 3);
    for (let y = 0; y < h; y += 1) solid(-8, y, z, 'stone');
    if (rng() < 0.7) solid(8, 0, z, 'stone');
  }
  for (const x of [-2, 2]) {
    for (let y = 0; y < 3; y += 1) solid(x, y, -7, 'log');
  }
  for (let x = -2; x <= 2; x += 1) put(x, 3, -7, 'plank');

  const veins = [
    ...portfolio.skills.map((s) => ({ ...s, detected: true })),
    ...portfolio.declared.map((s) => ({ ...s, detected: false })),
  ].slice(0, VEINS.length);

  veins.forEach((vein, i) => {
    const [x, z] = VEINS[i];
    const type = `ore_${vein.mineral.id}`;
    const height = vein.detected ? 1 + Math.min(2, Math.round(vein.percent / 35)) : 1;
    for (let y = 0; y < height; y += 1) solid(x, y, z, type, vein.detected);
    if (vein.detected) solid(x < 0 ? x - 1 : x + 1, 0, z, type, true);

    const detail = vein.detected
      ? `${formatPercent(vein.percent)} del código en ${vein.repos} ${vein.repos === 1 ? 'repositorio' : 'repositorios'}`
      : 'En mi perfil, todavía sin código público';
    interactables.push({
      id: `skill:${vein.name}`,
      zone: 'skills',
      x, z, radius: 2,
      stand: { x, z: z + 1.2 },
      title: vein.name,
      hint: 'Examinar veta',
      detail,
      panel: { type: 'skills', focus: vein.name },
      hit: { w: 1.4, h: height + 0.6, d: 1.3, y: (height + 0.6) / 2 },
    });
    labels.push({
      text: vein.detected ? `${vein.name} ${formatPercent(vein.percent)}` : vein.name,
      x, y: height + 0.75, z, size: 0.52,
      color: vein.detected ? vein.mineral.color : '#d8d5cc',
    });
  });

  // La viga de la entrada abre el inventario completo de la mina.
  interactables.push({
    id: 'skills',
    zone: 'skills',
    x: 0, z: -7, radius: 2,
    stand: { x: 0, z: -7.4 },
    title: 'Inventario de la mina',
    hint: 'Ver todas las habilidades',
    panel: { type: 'skills' },
    hit: { w: 5.4, h: 1.2, d: 1.2, y: 3.5 },
  });
  labels.push({ text: 'Mina de habilidades', x: 4, y: 4.2, z: -5, size: 0.9, zoneTitle: true });

  // 4. Torre de contacto
  // Es baja a propósito: está en primer plano y no debe tapar la mina.
  for (let x = 15; x <= 17; x += 1) {
    for (let z = 0; z <= 2; z += 1) {
      for (let y = 0; y < 4; y += 1) solid(x, y, z, y < 2 ? 'whiteStone' : 'redStone');
      put(x, 4, z, 'plank');
    }
  }
  put(15, 0, 1, 'doorBottom');
  put(15, 1, 1, 'doorTop');
  put(16, 5, 1, 'lamp', true);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(16 + dx, 5, 1 + dz, 'log');
  for (let x = 15; x <= 17; x += 1) for (let z = 0; z <= 2; z += 1) put(x, 6, z, 'roof');

  solid(11, 0, 3, 'log');
  solid(11, 1, 3, 'mailbox');
  const contact = { zone: 'contact', hint: 'Escribir un mensaje', panel: { type: 'contact' } };
  interactables.push(
    { ...contact, id: 'mailbox', x: 11, z: 3, radius: 2.4, stand: { x: 12, z: 4 }, title: 'Buzón', hit: { w: 1.4, h: 2.4, d: 1.4, y: 1.2 } },
    { ...contact, id: 'tower', x: 16, z: 1, radius: 3.4, stand: { x: 13.5, z: 1 }, title: 'Torre de contacto', hit: { w: 3, h: 7, d: 3, y: 3.5 } },
  );
  labels.push({ text: 'Torre de contacto', x: 16, y: 8.2, z: 1, size: 0.9, zoneTitle: true });

  // Tablón de estadísticas
  for (let y = 0; y < 4; y += 1) {
    solid(-3, y, 11, 'log');
    solid(3, y, 11, 'log');
  }
  for (let x = -2; x <= 2; x += 1) {
    block(x, 11);
    for (let y = 1; y < 4; y += 1) put(x, y, 11, 'plank');
  }
  interactables.push({
    id: 'stats',
    zone: 'stats',
    x: 0, z: 11, radius: 2.8,
    stand: { x: 0, z: 13 },
    title: 'Estadísticas de GitHub',
    hint: 'Consultar el tablón',
    panel: { type: 'stats' },
    hit: { w: 7, h: 4, d: 1.2, y: 2 },
  });
  labels.push({ text: 'Estadísticas', x: 0, y: 5.2, z: 11, size: 0.9, zoneTitle: true });

  // Carteles indicadores
  const signs = [
    { x: -6, z: 2, text: 'Proyectos', arrow: 'left' },
    { x: 2, z: -6, text: 'Mina', arrow: 'up' },
    { x: 6, z: 2, text: 'Contacto', arrow: 'right' },
    { x: 2, z: 7, text: 'Estadísticas', arrow: 'down' },
  ];
  signs.forEach((s) => block(s.x, s.z));

  // Árboles
  const reserved = (x, z) =>
    Math.hypot(x, z) < 8.5 ||
    (between(x, -20, -5) && between(z, -16, 16)) ||
    (between(x, -11, 11) && between(z, -23, -5)) ||
    (between(x, 4, 20) && between(z, -4, 10)) ||
    (between(x, -7, 8) && between(z, 5, 18)) ||
    Math.hypot(x - 13, z + 12) < 6.5;
  const trees = [];
  for (let attempt = 0; attempt < 900 && trees.length < 34; attempt += 1) {
    const x = Math.floor(rng() * SIZE) - HALF;
    const z = Math.floor(rng() * SIZE) - HALF;
    if (!isLand(x, z) || Math.hypot(x, z) > 22 || reserved(x, z)) continue;
    if (trees.some(([a, b]) => Math.hypot(a - x, b - z) < 3.6)) continue;
    trees.push([x, z]);
    const trunk = 2 + Math.floor(rng() * 2);
    for (let y = 0; y < trunk; y += 1) solid(x, y, z, 'log');
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        put(x + dx, trunk, z + dz, 'leaves');
        if (Math.abs(dx) + Math.abs(dz) < 2) put(x + dx, trunk + 1, z + dz, 'leaves');
      }
    }
  }

  // Las flores solo quedan donde hay hierba libre.
  const flowers = decor.filter((f) => walkable[cellIndex(Math.round(f.x), Math.round(f.z))]);

  // Destinos de la barra rápida, en orden de las teclas 1 a 5.
  const destinations = [
    { id: 'spawn', label: 'Inicio', icon: 'home', stand: { x: 0, z: 1 }, panel: { type: 'profile' } },
    { id: 'projects', label: 'Proyectos', icon: 'chest', stand: { x: -8, z: 0 }, panel: { type: 'project', index: 0 } },
    { id: 'skills', label: 'Skills', icon: 'pick', stand: { x: 0, z: -8.8 }, panel: { type: 'skills' } },
    { id: 'stats', label: 'Estadísticas', icon: 'chart', stand: { x: 0, z: 13 }, panel: { type: 'stats' } },
    { id: 'contact', label: 'Contacto', icon: 'mail', stand: { x: 12, z: 4 }, panel: { type: 'contact' } },
  ];

  return { blocks, glow, walkable, topColor, interactables, labels, signs, decor: flowers, destinations };
}

export function zoneAt(x, z) {
  if (Math.hypot(x, z) <= 7.5) return 'Plaza central';
  if (x < -5 && Math.abs(z) < 16) return 'Aldea de proyectos';
  if (z < -6 && Math.abs(x) < 9) return 'Mina de habilidades';
  if (x > 7 && Math.abs(z) < 7) return 'Torre de contacto';
  if (z > 7 && Math.abs(x) < 8) return 'Estadísticas';
  return 'Pradera';
}
