/**
 * Convierte la foto de perfil de GitHub en la cara del personaje (pixelada) y
 * extrae su color dominante para la camiseta. Si la imagen no carga, se dibuja
 * una cara genérica.
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

const DEFAULT_SHIRT = '#d9822b';

function toTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function canvasOf(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d', { willReadFrequently: true }));
  return canvas;
}

function placeholder(size) {
  return canvasOf(size, (ctx) => {
    const u = size / 8;
    const fill = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * u, y * u, w * u, h * u);
    };
    fill(0, 0, 8, 8, '#e0ac82');
    fill(0, 0, 8, 2, '#26202e');
    fill(0, 2, 1, 2, '#26202e');
    // Gafas: rasgo propio del avatar genérico.
    fill(1, 3, 3, 1, '#26202e');
    fill(4, 3, 3, 1, '#26202e');
    fill(1, 4, 2, 1, '#2b2b35');
    fill(5, 4, 2, 1, '#2b2b35');
    fill(3, 6, 2, 1, '#9c5f4c');
  });
}

/** Media de los píxeles con color de la mitad inferior de la foto. */
function dominantColor(ctx, size) {
  const { data } = ctx.getImageData(0, size / 2, size, size / 2);
  let r = 0;
  let g = 0;
  let b = 0;
  let weight = 0;
  for (let i = 0; i < data.length; i += 4) {
    const saturation = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
    const w = 1 + saturation / 16;
    r += data[i] * w;
    g += data[i + 1] * w;
    b += data[i + 2] * w;
    weight += w;
  }
  return new THREE.Color().setRGB(r / weight / 255, g / weight / 255, b / weight / 255, THREE.SRGBColorSpace).getStyle();
}

export function useAvatar(url, resolution = 24) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    const element = new Image();
    element.crossOrigin = 'anonymous';
    element.onload = () => active && setImage(element);
    element.src = url;
    return () => {
      active = false;
    };
  }, [url]);

  const avatar = useMemo(() => {
    if (image) {
      try {
        let shirt = DEFAULT_SHIRT;
        const canvas = canvasOf(resolution, (ctx) => {
          ctx.drawImage(image, 0, 0, resolution, resolution);
          shirt = dominantColor(ctx, resolution);
        });
        return { face: toTexture(canvas), shirt };
      } catch {
        /* imagen sin permisos CORS: usamos la genérica */
      }
    }
    return { face: toTexture(placeholder(resolution)), shirt: DEFAULT_SHIRT };
  }, [image, resolution]);

  useEffect(() => () => avatar.face.dispose(), [avatar]);
  return avatar;
}
