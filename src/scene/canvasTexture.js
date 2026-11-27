import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export const PIXEL_FONT = '"VT323", monospace';

export function useCanvasTexture(width, height, draw, deps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(height);
    draw(canvas.getContext('2d'), canvas.width, canvas.height);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.minFilter = THREE.LinearFilter;
    result.generateMipmaps = false;
    return result;
    // `draw` se recrea en cada render; las dependencias reales llegan en `deps`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

let measureContext;
export function measureText(text, size) {
  measureContext ??= document.createElement('canvas').getContext('2d');
  measureContext.font = `${size}px ${PIXEL_FONT}`;
  return measureContext.measureText(text).width;
}
