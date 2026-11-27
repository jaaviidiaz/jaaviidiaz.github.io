/** A* sobre la rejilla para el movimiento "clic para andar". */
import { circleBlocked, isFree, PLAYER_RADIUS } from './collision.js';
import { HALF, SIZE } from './worldMap.js';

const NEIGHBOURS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
];

export function nearestFree(walkable, x, z, maxRadius = 12) {
  const cx = Math.round(x);
  const cz = Math.round(z);
  for (let r = 0; r <= maxRadius; r += 1) {
    let best = null;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        if (!isFree(walkable, cx + dx, cz + dz)) continue;
        const distance = Math.hypot(cx + dx - x, cz + dz - z);
        if (!best || distance < best.distance) best = { x: cx + dx, z: cz + dz, distance };
      }
    }
    if (best) return { x: best.x, z: best.z };
  }
  return null;
}

function lineClear(walkable, a, b) {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.ceil(length / 0.15);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    if (circleBlocked(walkable, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, PLAYER_RADIUS + 0.03)) {
      return false;
    }
  }
  return true;
}

/** Montículo binario mínimo por prioridad. */
function createHeap() {
  const items = [];
  return {
    get size() {
      return items.length;
    },
    push(node, priority) {
      items.push({ node, priority });
      let i = items.length - 1;
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (items[parent].priority <= items[i].priority) break;
        [items[parent], items[i]] = [items[i], items[parent]];
        i = parent;
      }
    },
    pop() {
      const top = items[0];
      const last = items.pop();
      if (items.length) {
        items[0] = last;
        let i = 0;
        for (;;) {
          let next = i;
          for (const child of [2 * i + 1, 2 * i + 2]) {
            if (child < items.length && items[child].priority < items[next].priority) next = child;
          }
          if (next === i) break;
          [items[next], items[i]] = [items[i], items[next]];
          i = next;
        }
      }
      return top.node;
    },
  };
}

export function findPath(walkable, from, to) {
  const start = nearestFree(walkable, from.x, from.z);
  const goal = nearestFree(walkable, to.x, to.z);
  if (!start || !goal) return [];

  const id = (x, z) => (z + HALF) * SIZE + (x + HALF);
  const startId = id(start.x, start.z);
  const goalId = id(goal.x, goal.z);
  const cost = new Map([[startId, 0]]);
  const parent = new Map();
  const closed = new Set();
  const open = createHeap();
  open.push(startId, 0);

  while (open.size) {
    const current = open.pop();
    if (current === goalId) break;
    if (closed.has(current)) continue;
    closed.add(current);
    const cx = (current % SIZE) - HALF;
    const cz = Math.floor(current / SIZE) - HALF;

    for (const [dx, dz, step] of NEIGHBOURS) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (!isFree(walkable, nx, nz)) continue;
      // En diagonal no se permite recortar esquinas.
      if (dx && dz && (!isFree(walkable, cx + dx, cz) || !isFree(walkable, cx, cz + dz))) continue;
      const next = id(nx, nz);
      const total = cost.get(current) + step;
      if (total < (cost.get(next) ?? Infinity)) {
        cost.set(next, total);
        parent.set(next, current);
        open.push(next, total + Math.hypot(goal.x - nx, goal.z - nz));
      }
    }
  }
  if (goalId !== startId && !parent.has(goalId)) return [];

  const cells = [];
  for (let node = goalId; node !== undefined; node = parent.get(node)) {
    cells.unshift({ x: (node % SIZE) - HALF, z: Math.floor(node / SIZE) - HALF });
  }
  if (!circleBlocked(walkable, to.x, to.z)) cells.push({ x: to.x, z: to.z });

  // Suavizado: saltamos puntos intermedios cuando se ve el siguiente en línea recta.
  const path = [];
  let anchor = from;
  let i = 0;
  while (i < cells.length) {
    let j = cells.length - 1;
    while (j > i && !lineClear(walkable, anchor, cells[j])) j -= 1;
    path.push(cells[j]);
    anchor = cells[j];
    i = j + 1;
  }
  return path;
}
