/**
 * Estado que cambia en cada fotograma. Vive fuera de React a propósito:
 * actualizarlo 60 veces por segundo no debe provocar ningún re-render.
 */
import { SPAWN } from './worldMap.js';

export const runtime = {
  player: { x: SPAWN.x, z: SPAWN.z, heading: Math.PI / 4 },
  path: [],
  /** Panel que se abrirá al llegar al final del camino. */
  pending: null,
  /** Destino marcado en el suelo. */
  marker: null,
  keys: new Set(),
  zoom: 1,
  snapCamera: true,
  multiTouch: false,
};

export function stopWalking() {
  runtime.path = [];
  runtime.pending = null;
  runtime.marker = null;
}

export const setZoom = (value) => {
  runtime.zoom = Math.max(0.55, Math.min(2.2, value));
};
