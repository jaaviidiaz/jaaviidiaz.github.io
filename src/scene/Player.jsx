import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAvatar } from './useAvatar.js';
import { runtime, stopWalking } from '../game/runtime.js';
import { moveWithCollision } from '../game/collision.js';
import { inputDirection } from '../game/useControls.js';
import { zoneAt } from '../game/worldMap.js';
import { useGame } from '../store/useGame.js';

const SPEED = 6;
const SKIN = '#e0ac82';
const HAIR = '#26202e';
const TROUSERS = '#4b4b55';

/** Avanza por el camino calculado y devuelve el desplazamiento de este fotograma. */
function followPath(distance) {
  const { player, path } = runtime;
  let dx = 0;
  let dz = 0;
  let x = player.x;
  let z = player.z;
  let left = distance;
  while (left > 1e-6 && path.length) {
    const tx = path[0].x - x;
    const tz = path[0].z - z;
    const length = Math.hypot(tx, tz);
    const step = Math.min(left, length);
    if (length > 1e-6) {
      x += (tx / length) * step;
      z += (tz / length) * step;
    }
    left -= step;
    if (length - step < 1e-4) path.shift();
  }
  dx = x - player.x;
  dz = z - player.z;
  return { dx, dz };
}

function nearestInteractable(items, x, z) {
  let best = null;
  let bestScore = 1;
  for (const item of items) {
    const score = Math.hypot(item.x - x, item.z - z) / item.radius;
    if (score <= bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}

function Limb({ refProp, position, size, color }) {
  return (
    <group ref={refProp} position={position}>
      <mesh position={[0, -size[1] / 2, 0]} castShadow>
        <boxGeometry args={size} />
        <meshLambertMaterial color={color} />
      </mesh>
    </group>
  );
}

export function Player({ world, avatarUrl }) {
  const group = useRef();
  const limbs = [useRef(), useRef(), useRef(), useRef()];
  const swing = useRef(0);
  const pointer = useRef();
  const { face, shirt } = useAvatar(avatarUrl, 16);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05); // evita saltos al volver a la pestaña
    const { player } = runtime;
    const game = useGame.getState();
    let dx = 0;
    let dz = 0;

    if (!game.panel) {
      const input = inputDirection(runtime.keys);
      if (input) {
        stopWalking();
        const next = moveWithCollision(world.walkable, player, input.x * SPEED * delta, input.z * SPEED * delta);
        dx = next.x - player.x;
        dz = next.z - player.z;
        player.heading = Math.atan2(input.x, input.z);
      } else if (runtime.path.length) {
        ({ dx, dz } = followPath(SPEED * delta));
        if (dx || dz) player.heading = Math.atan2(dx, dz);
      }
      player.x += dx;
      player.z += dz;

      if (!runtime.path.length) {
        runtime.marker = null;
        if (runtime.pending) game.openPanel(runtime.pending);
      }
    }

    const moving = Math.hypot(dx, dz) > 1e-4;
    swing.current = moving ? swing.current + delta * 11 : 0;
    const angle = moving ? Math.sin(swing.current) * 0.75 : 0;
    limbs.forEach((limb, i) => {
      const target = i === 0 || i === 3 ? angle : -angle;
      limb.current.rotation.x = THREE.MathUtils.damp(limb.current.rotation.x, target, 18, delta);
    });

    group.current.position.set(player.x, moving ? Math.abs(Math.cos(swing.current)) * 0.05 : 0, player.z);
    // Giro por el camino más corto.
    const turn = Math.atan2(
      Math.sin(player.heading - group.current.rotation.y),
      Math.cos(player.heading - group.current.rotation.y),
    );
    group.current.rotation.y += turn * Math.min(1, delta * 14);

    pointer.current.position.y = 2.55 + Math.sin(clock.elapsedTime * 3) * 0.08;

    game.setNearby(nearestInteractable(world.interactables, player.x, player.z)?.id ?? null);
    game.setZone(zoneAt(player.x, player.z));
  });

  return (
    <group ref={group}>
      {/* Flecha visible a través de paredes y árboles para no perder al personaje. */}
      <mesh ref={pointer} rotation={[Math.PI, 0, 0]} renderOrder={20} raycast={() => null}>
        <coneGeometry args={[0.2, 0.34, 4]} />
        <meshBasicMaterial color="#ffe27a" transparent depthTest={false} depthWrite={false} />
      </mesh>
      {/* brazo izq, brazo der, pierna izq, pierna der */}
      <Limb refProp={limbs[0]} position={[-0.39, 1.26, 0]} size={[0.2, 0.66, 0.24]} color={SKIN} />
      <Limb refProp={limbs[1]} position={[0.39, 1.26, 0]} size={[0.2, 0.66, 0.24]} color={SKIN} />
      <Limb refProp={limbs[2]} position={[-0.14, 0.62, 0]} size={[0.26, 0.62, 0.28]} color={TROUSERS} />
      <Limb refProp={limbs[3]} position={[0.14, 0.62, 0]} size={[0.26, 0.62, 0.28]} color={TROUSERS} />
      <mesh position={[0, 0.96, 0]} castShadow>
        <boxGeometry args={[0.56, 0.68, 0.34]} />
        <meshLambertMaterial color={shirt} />
      </mesh>
      <mesh position={[0, 1.66, 0]} castShadow>
        <boxGeometry args={[0.72, 0.72, 0.72]} />
        {[0, 1, 2, 3, 4, 5].map((i) =>
          i === 4 ? (
            <meshBasicMaterial key={i} attach="material-4" map={face} />
          ) : (
            <meshLambertMaterial key={i} attach={`material-${i}`} color={i === 3 ? SKIN : HAIR} />
          ),
        )}
      </mesh>
    </group>
  );
}
