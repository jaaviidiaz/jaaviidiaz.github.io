import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createAtlas } from './textures.js';
import { buildVoxelGeometry } from './voxelGeometry.js';

export function Island({ world }) {
  const assets = useMemo(() => {
    const atlas = createAtlas();
    const all = [world.blocks, world.glow];
    return {
      atlas,
      solid: buildVoxelGeometry(world.blocks, all, atlas.uv),
      glow: buildVoxelGeometry(world.glow, all, atlas.uv),
    };
  }, [world]);

  useEffect(
    () => () => {
      assets.atlas.texture.dispose();
      assets.solid.dispose();
      assets.glow.dispose();
    },
    [assets],
  );

  return (
    <group>
      <mesh geometry={assets.solid} castShadow receiveShadow>
        <meshLambertMaterial map={assets.atlas.texture} vertexColors />
      </mesh>
      <mesh geometry={assets.glow} castShadow>
        <meshLambertMaterial
          map={assets.atlas.texture}
          emissive="#ffffff"
          emissiveMap={assets.atlas.texture}
          emissiveIntensity={0.55}
          vertexColors
        />
      </mesh>
      <Flowers items={world.decor} />
    </group>
  );
}

function Flowers({ items }) {
  const heads = useRef();
  const stems = useRef();

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    items.forEach((flower, i) => {
      dummy.position.set(flower.x, 0.14, flower.z);
      dummy.updateMatrix();
      stems.current.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 0.36;
      dummy.updateMatrix();
      heads.current.setMatrixAt(i, dummy.matrix);
      heads.current.setColorAt(i, color.set(flower.color));
    });
    for (const mesh of [heads.current, stems.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [items]);

  if (!items.length) return null;
  return (
    <group>
      <instancedMesh ref={stems} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[0.07, 0.28, 0.07]} />
        <meshLambertMaterial color="#3f7f2c" />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[0.2, 0.16, 0.2]} />
        <meshLambertMaterial />
      </instancedMesh>
    </group>
  );
}
