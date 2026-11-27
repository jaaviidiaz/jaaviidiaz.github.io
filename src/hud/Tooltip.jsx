import { useEffect, useRef } from 'react';
import { useGame } from '../store/useGame.js';

export function Tooltip() {
  const hover = useGame((s) => s.hover);
  const box = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });

  const place = () => {
    const element = box.current;
    if (!element) return;
    const x = Math.min(mouse.current.x + 16, window.innerWidth - element.offsetWidth - 8);
    const y = Math.min(mouse.current.y + 16, window.innerHeight - element.offsetHeight - 8);
    element.style.transform = `translate(${Math.max(8, x)}px, ${Math.max(8, y)}px)`;
  };

  useEffect(() => {
    const move = (event) => {
      mouse.current = { x: event.clientX, y: event.clientY };
      place();
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  useEffect(place, [hover]);

  if (!hover) return null;
  return (
    <div ref={box} className="tooltip" role="tooltip">
      <strong>{hover.title}</strong>
      <span>{hover.detail}</span>
    </div>
  );
}
