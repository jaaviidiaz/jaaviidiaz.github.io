import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { measureText, PIXEL_FONT, useCanvasTexture } from './canvasTexture.js';
import { useAvatar } from './useAvatar.js';
import { useGame } from '../store/useGame.js';
import { formatPercent } from '../data/model.js';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Rótulos flotantes
function Label({ text, x, y, z, size, color = '#ffffff', zoneTitle = false }) {
  const fontSize = 56;
  const width = measureText(text, fontSize) + 36;
  const height = 72;
  const texture = useCanvasTexture(
    width,
    height,
    (ctx, w, h) => {
      ctx.fillStyle = zoneTitle ? 'rgba(48, 30, 14, 0.88)' : 'rgba(18, 16, 24, 0.72)';
      ctx.fillRect(0, 0, w, h);
      if (zoneTitle) {
        ctx.strokeStyle = '#e8b95c';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
      }
      ctx.font = `${fontSize}px ${PIXEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(text, w / 2, h / 2 + 3);
    },
    [text, color, zoneTitle],
  );

  return (
    <sprite position={[x, y, z]} scale={[(size * width) / height, size, 1]} renderOrder={zoneTitle ? 11 : 10}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}

// Cofres
function Chest({ item }) {
  const lid = useRef();
  useFrame((_, delta) => {
    const { nearbyId } = useGame.getState();
    const target = nearbyId === item.id ? -1.15 : 0;
    lid.current.rotation.x = THREE.MathUtils.damp(lid.current.rotation.x, target, 10, delta);
  });

  return (
    <group position={[item.x, 0, item.z]}>
      <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.52, 0.66]} />
        <meshLambertMaterial color="#a86f2c" />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.7, 0.06, 0.54]} />
        <meshBasicMaterial color="#ffd96a" />
      </mesh>
      {/* La tapa gira sobre su borde trasero. */}
      <group ref={lid} position={[0, 0.53, -0.33]}>
        <mesh position={[0, 0.12, 0.33]} castShadow>
          <boxGeometry args={[0.86, 0.24, 0.7]} />
          <meshLambertMaterial color="#c48436" />
        </mesh>
        <mesh position={[0, 0.03, 0.7]}>
          <boxGeometry args={[0.16, 0.24, 0.05]} />
          <meshLambertMaterial color="#e9e2cf" />
        </mesh>
      </group>
    </group>
  );
}

// Monolito de la plaza
function Monument({ avatarUrl }) {
  const head = useRef();
  const { face } = useAvatar(avatarUrl, 64);
  const animate = useMemo(() => !reducedMotion(), []);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    head.current.position.y = 3.35 + Math.sin(t * 1.4) * 0.16;
    // Oscila mirando a la cámara en vez de girar por completo.
    head.current.rotation.y = Math.PI / 4 + Math.sin(t * 0.6) * 0.55;
  });

  return (
    <group ref={head} position={[0, 3.35, -2]} rotation={[0, Math.PI / 4, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.9, 1.9, 1.9]} />
        {[0, 1, 2, 3, 4, 5].map((i) =>
          i === 2 || i === 3 ? (
            <meshLambertMaterial key={i} attach={`material-${i}`} color="#26202e" />
          ) : (
            <meshBasicMaterial key={i} attach={`material-${i}`} map={face} />
          ),
        )}
      </mesh>
    </group>
  );
}

// Carteles indicadores
const ARROW_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

function Signpost({ x, z, text, arrow }) {
  const texture = useCanvasTexture(
    256,
    96,
    (ctx, w, h) => {
      ctx.fillStyle = '#b98a4f';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7a5630';
      for (const y of [0, 46, 90]) ctx.fillRect(0, y, w, 6);
      ctx.fillStyle = '#23170b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let size = 56;
      do {
        ctx.font = `${size}px ${PIXEL_FONT}`;
        size -= 2;
      } while (ctx.measureText(text).width > w - 66);
      // La flecha se dibuja a mano: la tipografía no incluye todos los símbolos.
      const arrowLeft = arrow === 'left';
      ctx.fillText(text, w / 2 + (arrowLeft ? 22 : -22), h / 2 + 2);
      ctx.translate(arrowLeft ? 28 : w - 28, h / 2);
      ctx.rotate(ARROW_ANGLE[arrow]);
      ctx.fillRect(-18, -4, 20, 8);
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(0, -15);
      ctx.lineTo(0, 15);
      ctx.fill();
    },
    [text, arrow],
  );

  return (
    <group position={[x, 0, z]} rotation={[0, Math.PI / 4, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.16, 1.1, 0.16]} />
        <meshLambertMaterial color="#6b4d2d" />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[1.9, 0.72, 0.14]} />
        <meshLambertMaterial color="#8c653a" />
      </mesh>
      <mesh position={[0, 1.35, 0.075]}>
        <planeGeometry args={[1.84, 0.69]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}

// Tablón de estadísticas
function StatsBoard({ portfolio }) {
  const { stats, skills } = portfolio;
  const texture = useCanvasTexture(
    640,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#1d2a22';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8c653a';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, w - 14, h - 14);

      ctx.textBaseline = 'middle';
      [
        ['Repositorios', stats.publicRepos],
        ['Seguidores', stats.followers],
        ['Estrellas', stats.stars],
      ].forEach(([label, value], i) => {
        const x = 110 + i * 210;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe27a';
        ctx.font = `92px ${PIXEL_FONT}`;
        ctx.fillText(String(value), x, 76);
        ctx.fillStyle = '#e9f2e6';
        ctx.font = `34px ${PIXEL_FONT}`;
        ctx.fillText(label, x, 136);
      });

      skills.slice(0, 4).forEach((skill, i) => {
        const y = 196 + i * 46;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e9f2e6';
        ctx.font = `34px ${PIXEL_FONT}`;
        ctx.fillText(skill.name, 40, y);
        ctx.fillStyle = '#34443a';
        ctx.fillRect(220, y - 13, 300, 24);
        ctx.fillStyle = skill.mineral.color;
        ctx.fillRect(220, y - 13, Math.max(6, 3 * skill.percent), 24);
        ctx.fillStyle = '#e9f2e6';
        ctx.textAlign = 'right';
        ctx.fillText(formatPercent(skill.percent), 604, y);
      });
    },
    [stats, skills],
  );

  return (
    <mesh position={[0, 2.5, 11.52]}>
      <planeGeometry args={[5, 3]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

// Haz de luz del faro
function Beacon() {
  const beam = useRef();
  const animate = useMemo(() => !reducedMotion(), []);
  useFrame((_, delta) => {
    if (animate) beam.current.rotation.y += delta * 0.8;
  });
  return (
    <group ref={beam} position={[16, 0, 1]}>
      {[0.4, 0.75].map((w, i) => (
        <mesh key={w} position={[0, 12.5, 0]} raycast={() => null}>
          <boxGeometry args={[w, 11, w]} />
          <meshBasicMaterial
            color="#fff1a8"
            transparent
            opacity={i ? 0.1 : 0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Landmarks({ world, portfolio }) {
  return (
    <group>
      <Monument avatarUrl={portfolio.user.avatarUrl} />
      <StatsBoard portfolio={portfolio} />
      <Beacon />
      {world.signs.map((s) => (
        <Signpost key={s.text} {...s} />
      ))}
      {world.interactables
        .filter((i) => i.chest)
        .map((item) => (
          <Chest key={item.id} item={item} />
        ))}
      {world.labels.map((label) => (
        <Label key={`${label.text}:${label.x}:${label.z}`} {...label} />
      ))}
    </group>
  );
}
