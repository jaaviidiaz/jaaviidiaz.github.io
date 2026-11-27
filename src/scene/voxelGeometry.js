/**
 * Une todos los bloques en una única geometría y descarta las caras ocultas.
 * Así miles de bloques se dibujan con una sola llamada (clave para los 60 FPS).
 */
import * as THREE from 'three';
import { faceTile } from './textures.js';

// Cada cara: dirección, nombre y sus 4 esquinas (abajo-izq, abajo-der, arriba-izq, arriba-der).
const FACES = [
  { dir: [0, 1, 0], name: 'top', corners: [[0, 1, 1], [1, 1, 1], [0, 1, 0], [1, 1, 0]], shade: 1 },
  { dir: [0, -1, 0], name: 'bottom', corners: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]], shade: 0.55 },
  { dir: [0, 0, 1], name: 'front', corners: [[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], shade: 0.96 },
  { dir: [0, 0, -1], name: 'side', corners: [[1, 0, 0], [0, 0, 0], [1, 1, 0], [0, 1, 0]], shade: 0.8 },
  { dir: [1, 0, 0], name: 'side', corners: [[1, 0, 1], [1, 0, 0], [1, 1, 1], [1, 1, 0]], shade: 0.84 },
  { dir: [-1, 0, 0], name: 'side', corners: [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1]], shade: 0.86 },
];

// blocks: lo que se dibuja ("x,y,z" -> tipo). occluders: todos los bloques opacos del mundo.
export function buildVoxelGeometry(blocks, occluders, uvMap) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  for (const [id, type] of blocks) {
    const [x, y, z] = id.split(',').map(Number);
    // Los bloques del subsuelo se oscurecen con la profundidad.
    const depth = y < -1 ? Math.max(0.55, 1 + (y + 1) * 0.05) : 1;

    for (const face of FACES) {
      const [dx, dy, dz] = face.dir;
      const neighbour = `${x + dx},${y + dy},${z + dz}`;
      if (occluders.some((map) => map.has(neighbour))) continue;

      const tile = uvMap[faceTile(type, face.name)];
      const start = positions.length / 3;
      for (const [cx, cy, cz] of face.corners) {
        positions.push(x - 0.5 + cx, y + cy, z - 0.5 + cz);
        normals.push(dx, dy, dz);
        const light = face.shade * depth;
        colors.push(light, light, light);
      }
      uvs.push(tile.u0, tile.v0, tile.u1, tile.v0, tile.u0, tile.v1, tile.u1, tile.v1);
      indices.push(start, start + 1, start + 2, start + 2, start + 1, start + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}
