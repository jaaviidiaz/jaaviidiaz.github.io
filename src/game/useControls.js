/** Teclado. Usa `event.code` para que WASD funcione con cualquier distribución. */
import { useEffect } from 'react';
import { runtime, setZoom } from './runtime.js';
import { useGame } from '../store/useGame.js';

const MOVEMENT = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

const isTyping = (target) => target?.closest?.('input, textarea, select, [contenteditable="true"]');

/** Dirección en el mundo según las teclas pulsadas, alineada con la cámara isométrica. */
export function inputDirection(keys) {
  const has = (...codes) => codes.some((c) => keys.has(c));
  const right = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0);
  const up = (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0);
  const x = right - up;
  const z = -right - up;
  const length = Math.hypot(x, z);
  return length ? { x: x / length, z: z / length } : null;
}

export function useControls() {
  useEffect(() => {
    const down = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      const game = useGame.getState();

      if (game.panel) {
        if (event.code === 'Escape' || (event.code === 'KeyE' && !event.repeat)) game.closePanel();
        return;
      }
      if (MOVEMENT.has(event.code)) {
        event.preventDefault();
        runtime.keys.add(event.code);
      } else if (event.code === 'KeyE' && !event.repeat) {
        game.interact();
      } else if (/^(Digit|Numpad)[1-5]$/.test(event.code) && !event.repeat) {
        game.teleport(Number(event.code.slice(-1)) - 1);
      } else if (event.key === '+') {
        setZoom(runtime.zoom * 1.15);
      } else if (event.key === '-') {
        setZoom(runtime.zoom / 1.15);
      }
    };
    const up = (event) => runtime.keys.delete(event.code);
    const clear = () => runtime.keys.clear();

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);
}
