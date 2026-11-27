import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { runtime } from '../game/runtime.js';
import { useGame } from '../store/useGame.js';

/** Un arrastre o un pellizco no cuentan como clic. */
const isRealClick = (event) => event.delta < 8 && !runtime.multiTouch;

function setCursor(value) {
  document.body.style.cursor = value;
}

function Hitbox({ item }) {
  const { hit } = item;
  return (
    <mesh
      position={[hit.x ?? item.x, hit.y, hit.z ?? item.z]}
      onClick={(event) => {
        event.stopPropagation();
        if (!isRealClick(event)) return;
        useGame.getState().walkTo(item.stand, item.panel);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType !== 'mouse') return;
        setCursor('pointer');
        useGame.getState().setHover({ title: item.title, detail: item.detail ?? item.hint });
      }}
      onPointerOut={() => {
        setCursor('');
        useGame.getState().setHover(null);
      }}
    >
      <boxGeometry args={[hit.w, hit.h, hit.d]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  );
}

function Marker() {
  const ref = useRef();
  useFrame(({ clock }) => {
    const { marker } = runtime;
    ref.current.visible = Boolean(marker);
    if (!marker) return;
    ref.current.position.set(marker.x, 0.04, marker.z);
    ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 7) * 0.12);
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} visible={false} raycast={() => null}>
      <ringGeometry args={[0.28, 0.42, 4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
    </mesh>
  );
}

export function Interaction({ world }) {
  return (
    <group>
      {/* Plano invisible a la altura del suelo para "clic para andar". */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(event) => {
          if (!isRealClick(event)) return;
          useGame.getState().walkTo({ x: event.point.x, z: event.point.z });
        }}
      >
        <planeGeometry args={[70, 70]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {world.interactables.map((item) => (
        <Hitbox key={item.id} item={item} />
      ))}
      <Marker />
    </group>
  );
}
