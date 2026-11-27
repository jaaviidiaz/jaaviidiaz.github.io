import { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Island } from './Island.jsx';
import { Landmarks } from './Landmarks.jsx';
import { Player } from './Player.jsx';
import { CameraRig, Lights } from './Rig.jsx';
import { Interaction } from './Interaction.jsx';
import { Clouds } from './Clouds.jsx';

const isSmallDevice = () => window.matchMedia('(pointer: coarse)').matches;

/** Si el equipo no llega a ~50 FPS, baja la resolución de dibujo; si le sobra, la recupera. */
function AdaptiveResolution({ max }) {
  const setDpr = useThree((s) => s.setDpr);
  const state = useRef({ frames: 0, time: 0, dpr: max });

  useFrame((_, delta) => {
    const s = state.current;
    if (delta > 0.25) return; // pestaña en segundo plano
    s.frames += 1;
    s.time += delta;
    if (s.time < 2) return;
    const fps = s.frames / s.time;
    let next = s.dpr;
    if (fps < 48) next = Math.max(0.75, s.dpr - 0.25);
    else if (fps > 58) next = Math.min(max, s.dpr + 0.25);
    if (next !== s.dpr) {
      s.dpr = next;
      setDpr(next);
    }
    s.frames = 0;
    s.time = 0;
  });
  return null;
}

export default function Scene({ world, portfolio }) {
  const [quality] = useState(() => {
    const small = isSmallDevice();
    return {
      dpr: Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2),
      shadowSize: small ? 1024 : 2048,
    };
  });

  return (
    <Canvas
      orthographic
      flat
      shadows="percentage"
      dpr={quality.dpr}
      camera={{ position: [40, 36, 40], zoom: 40, near: 0.1, far: 260 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-label="Isla de bloques interactiva. Usa la barra inferior para acceder a todo el contenido."
    >
      <AdaptiveResolution max={quality.dpr} />
      <CameraRig />
      <Lights shadowSize={quality.shadowSize} />
      <Island world={world} />
      <Landmarks world={world} portfolio={portfolio} />
      <Player world={world} avatarUrl={portfolio.user.avatarUrl} />
      <Interaction world={world} />
      <Clouds />
    </Canvas>
  );
}
