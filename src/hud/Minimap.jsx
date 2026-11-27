/**
 * Radar de la esquina. Está girado 45° para que "arriba" en el mapa coincida con
 * "arriba" en pantalla. Pulsarlo hace caminar al personaje hasta ese punto.
 */
import { useEffect, useRef } from 'react';
import { runtime } from '../game/runtime.js';
import { useGame } from '../store/useGame.js';

const SIZE = 192; // resolución interna
const SCALE = 3.55; // píxeles por casilla
const C = Math.SQRT1_2;

const toMap = (x, z) => [SIZE / 2 + (x - z) * C * SCALE, SIZE / 2 + (x + z) * C * SCALE];
const toWorld = (u, v) => {
  const a = (u - SIZE / 2) / SCALE / C;
  const b = (v - SIZE / 2) / SCALE / C;
  return { x: (a + b) / 2, z: (b - a) / 2 };
};

const COLORS = {
  grass: '#6fae3e', grassDark: '#62a036', water: '#3d78d6', sand: '#dccb8e', brick: '#b4b0a6',
  cobble: '#8d8981', plank: '#bd8d52', dirtPath: '#a8814f', gravel: '#827a73', stone: '#76746f',
};

export function Minimap() {
  const world = useGame((s) => s.world);
  const walkTo = useGame((s) => s.walkTo);
  const canvas = useRef(null);

  useEffect(() => {
    const base = document.createElement('canvas');
    base.width = SIZE;
    base.height = SIZE;
    const b = base.getContext('2d');

    b.save();
    b.translate(SIZE / 2, SIZE / 2);
    b.rotate(Math.PI / 4);
    b.scale(SCALE, SCALE);
    for (const [id, type] of world.topColor) {
      const [x, z] = id.split(',').map(Number);
      b.fillStyle = COLORS[type] ?? '#6fae3e';
      b.fillRect(x - 0.55, z - 0.55, 1.1, 1.1);
    }
    // Edificios y árboles: el bloque más alto de cada columna.
    const tops = new Map();
    for (const map of [world.blocks, world.glow]) {
      for (const [id, type] of map) {
        const [x, y, z] = id.split(',').map(Number);
        const column = `${x},${z}`;
        if (y >= 0 && y >= (tops.get(column)?.y ?? 0)) tops.set(column, { x, y, z, type });
      }
    }
    for (const { x, z, type } of tops.values()) {
      b.fillStyle =
        type === 'leaves' ? '#356c25' : type === 'roof' ? '#6e4527' : type === 'stone' ? '#605e5a' : '#d9c9a3';
      b.fillRect(x - 0.5, z - 0.5, 1, 1);
    }
    b.restore();

    const ctx = canvas.current.getContext('2d');
    let frame;
    let last = 0;
    const draw = (time) => {
      frame = requestAnimationFrame(draw);
      if (time - last < 50) return;
      last = time;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(base, 0, 0);

      ctx.font = '20px "VT323", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      world.destinations.forEach((d, i) => {
        const [u, v] = toMap(d.stand.x, d.stand.z);
        ctx.fillStyle = '#1d1b17';
        ctx.fillRect(u - 9, v - 9, 18, 18);
        ctx.fillStyle = '#ffe27a';
        ctx.fillText(String(i + 1), u + 0.5, v + 1.5);
      });

      const { player } = runtime;
      const [u, v] = toMap(player.x, player.z);
      // El rumbo del mundo (atan2(x, z)) pasado al sistema girado del mapa.
      const dx = Math.sin(player.heading);
      const dz = Math.cos(player.heading);
      ctx.save();
      ctx.translate(u, v);
      ctx.rotate(Math.atan2((dx + dz) * C, (dx - dz) * C));
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -8);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-7, 8);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b32217';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [world]);

  return (
    <canvas
      ref={canvas}
      width={SIZE}
      height={SIZE}
      className="minimap pointer-events-auto"
      role="img"
      aria-label="Minimapa de la isla con tu posición y los cinco puntos de interés"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const u = ((event.clientX - box.left) / box.width) * SIZE;
        const v = ((event.clientY - box.top) / box.height) * SIZE;
        walkTo(toWorld(u, v));
      }}
    />
  );
}
