/** Nubes cúbicas bajo la isla: refuerzan que está flotando. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { createRng } from '../game/rng.js';

const SPAN = 56;

export function Clouds() {
  const group = useRef();
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const clouds = useMemo(() => {
    const rng = createRng(42);
    return Array.from({ length: 16 }, (_, i) => ({
      x: (rng() - 0.5) * SPAN * 2,
      y: -17 - rng() * 10,
      z: (rng() - 0.5) * SPAN * 1.6,
      w: 5 + rng() * 9,
      d: 3 + rng() * 5,
      speed: 0.25 + rng() * 0.45,
      id: i,
    }));
  }, []);

  useFrame((_, delta) => {
    if (still) return;
    group.current.children.forEach((cloud, i) => {
      cloud.position.x += clouds[i].speed * delta;
      if (cloud.position.x > SPAN) cloud.position.x = -SPAN;
    });
  });

  return (
    <group ref={group}>
      {clouds.map((c) => (
        <group key={c.id} position={[c.x, c.y, c.z]}>
          <mesh raycast={() => null}>
            <boxGeometry args={[c.w, 1.1, c.d]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.82} />
          </mesh>
          <mesh position={[c.w * 0.18, 0.9, 0]} raycast={() => null}>
            <boxGeometry args={[c.w * 0.45, 0.8, c.d * 0.65]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
