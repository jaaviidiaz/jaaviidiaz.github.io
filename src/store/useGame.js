import { create } from 'zustand';
import { runtime, stopWalking } from '../game/runtime.js';
import { findPath } from '../game/pathfinding.js';
import { circleBlocked } from '../game/collision.js';
import { SPAWN } from '../game/worldMap.js';

export const useGame = create((set, get) => ({
  portfolio: null,
  world: null,
  panel: null,
  nearbyId: null,
  hover: null,
  zone: 'Plaza central',
  flash: 0,
  has3d: true,

  setGame: (portfolio, world) => {
    // Tras actualizar datos puede aparecer un edificio donde estaba el jugador.
    if (circleBlocked(world.walkable, runtime.player.x, runtime.player.z)) {
      Object.assign(runtime.player, SPAWN);
      runtime.snapCamera = true;
    }
    stopWalking();
    set({ portfolio, world });
  },
  set3d: (has3d) => set({ has3d }),
  setNearby: (nearbyId) => get().nearbyId !== nearbyId && set({ nearbyId }),
  setZone: (zone) => get().zone !== zone && set({ zone }),
  setHover: (hover) => set({ hover }),

  openPanel: (panel) => {
    stopWalking();
    runtime.keys.clear();
    set({ panel, hover: null });
  },
  closePanel: () => set({ panel: null }),

  /** Camina hasta un punto; opcionalmente abre un panel al llegar. */
  walkTo: (point, panel = null) => {
    const { world } = get();
    const path = findPath(world.walkable, runtime.player, point);
    runtime.path = path;
    runtime.pending = panel;
    runtime.marker = path.length ? path[path.length - 1] : null;
    if (!path.length && panel) get().openPanel(panel);
  },

  interact: () => {
    const { world, nearbyId, panel } = get();
    if (panel || !world) return;
    const target = world.interactables.find((i) => i.id === nearbyId);
    if (target) get().openPanel(target.panel);
  },

  /** Teletransporte de la barra rápida. Si ya estás en el destino, abre su panel. */
  teleport: (index) => {
    const { world, has3d, flash, openPanel } = get();
    const destination = world?.destinations[index];
    if (!destination) return;
    const { player } = runtime;
    const there = Math.hypot(player.x - destination.stand.x, player.z - destination.stand.z) < 0.8;
    if (!has3d || there) {
      openPanel(destination.panel);
      return;
    }
    stopWalking();
    Object.assign(player, destination.stand, { heading: Math.PI / 4 });
    runtime.snapCamera = true;
    set({ panel: null, flash: flash + 1 });
  },
}));
