/** Colisiones: el jugador es un círculo y las celdas bloqueadas son cuadrados. */
import { HALF, SIZE } from './worldMap.js';

export const PLAYER_RADIUS = 0.3;
const MAX_STEP = 0.2;

export function isFree(walkable, x, z) {
  if (Math.abs(x) > HALF || Math.abs(z) > HALF) return false;
  return walkable[(z + HALF) * SIZE + (x + HALF)] === 1;
}

export function circleBlocked(walkable, x, z, radius = PLAYER_RADIUS) {
  for (let tx = Math.round(x - radius); tx <= Math.round(x + radius); tx += 1) {
    for (let tz = Math.round(z - radius); tz <= Math.round(z + radius); tz += 1) {
      if (isFree(walkable, tx, tz)) continue;
      const dx = x - Math.max(tx - 0.5, Math.min(x, tx + 0.5));
      const dz = z - Math.max(tz - 0.5, Math.min(z, tz + 0.5));
      if (dx * dx + dz * dz < radius * radius) return true;
    }
  }
  return false;
}

/**
 * Mueve la posición resolviendo cada eje por separado, lo que permite deslizarse
 * por las paredes. Divide el desplazamiento para no atravesar bloques.
 */
export function moveWithCollision(walkable, position, dx, dz) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / MAX_STEP));
  let { x, z } = position;
  for (let i = 0; i < steps; i += 1) {
    if (!circleBlocked(walkable, x + dx / steps, z)) x += dx / steps;
    if (!circleBlocked(walkable, x, z + dz / steps)) z += dz / steps;
  }
  return { x, z };
}
