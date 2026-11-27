import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { runtime, setZoom } from '../game/runtime.js';

const CAMERA_OFFSET = new THREE.Vector3(40, 36, 40);
const SUN_OFFSET = new THREE.Vector3(-9, 22, 13);

export function CameraRig() {
  const target = useRef(new THREE.Vector3(runtime.player.x, 1, runtime.player.z));
  const element = useThree((s) => s.gl.domElement);

  useFrame(({ camera, size }, delta) => {
    const { player } = runtime;
    // Unidades de mundo visibles: se adapta a móvil vertical y a pantallas anchas.
    const base = Math.max(24, Math.min(56, Math.min(size.width / 23, size.height / 20)));
    const zoom = base * runtime.zoom;
    const t = target.current;
    if (runtime.snapCamera) {
      t.set(player.x, 1, player.z);
      camera.zoom = zoom;
      runtime.snapCamera = false;
    } else {
      t.x = THREE.MathUtils.damp(t.x, player.x, 5, delta);
      t.z = THREE.MathUtils.damp(t.z, player.z, 5, delta);
      camera.zoom = THREE.MathUtils.damp(camera.zoom, zoom, 8, delta);
    }
    camera.position.copy(t).add(CAMERA_OFFSET);
    camera.lookAt(t);
    camera.updateProjectionMatrix();
  });

  // Zoom con rueda y con pellizco.
  useEffect(() => {
    const pointers = new Map();
    let pinch = null;
    const distance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const wheel = (event) => {
      event.preventDefault();
      setZoom(runtime.zoom * Math.exp(-event.deltaY * 0.0012));
    };
    const down = (event) => {
      if (event.isPrimary) {
        pointers.clear();
        runtime.multiTouch = false;
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) {
        runtime.multiTouch = true;
        pinch = { distance: distance(), zoom: runtime.zoom };
      }
    };
    const move = (event) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch && pointers.size === 2) setZoom(pinch.zoom * (distance() / pinch.distance));
    };
    const up = (event) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
    };

    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [element]);

  return null;
}

export function Lights({ shadowSize }) {
  const sun = useRef();
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const light = sun.current;
    scene.add(light.target);
    return () => scene.remove(light.target);
  }, [scene]);

  useFrame(() => {
    // Redondear evita que las sombras "hiervan" al desplazarse.
    const x = Math.round(runtime.player.x);
    const z = Math.round(runtime.player.z);
    sun.current.position.set(x, 0, z).add(SUN_OFFSET);
    sun.current.target.position.set(x, 0, z);
  });

  return (
    <>
      <hemisphereLight args={['#cfe6ff', '#7a6a52', 1.45]} />
      <directionalLight
        ref={sun}
        color="#fff0d6"
        intensity={1.9}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3}
      />
    </>
  );
}
