import { useGame } from '../store/useGame.js';
import { PixelIcon } from './PixelIcon.jsx';

export function Hotbar() {
  const destinations = useGame((s) => s.world.destinations);
  const zone = useGame((s) => s.zone);
  const teleport = useGame((s) => s.teleport);
  const activeZone = {
    'Plaza central': 'spawn',
    'Aldea de proyectos': 'projects',
    'Mina de habilidades': 'skills',
    Estadísticas: 'stats',
    'Torre de contacto': 'contact',
  }[zone];

  return (
    <nav aria-label="Viaje rápido" className="hotbar pointer-events-auto">
      {destinations.map((d, i) => (
        <button
          key={d.id}
          type="button"
          className="slot hotbar-slot"
          aria-current={activeZone === d.id ? 'location' : undefined}
          onClick={(event) => {
            event.currentTarget.blur();
            teleport(i);
          }}
          title={`${d.label} (tecla ${i + 1})`}
        >
          <span className="hotbar-key" aria-hidden="true">{i + 1}</span>
          <PixelIcon name={d.icon} className="size-7 sm:size-9" />
          <span className="hotbar-label">{d.label}</span>
        </button>
      ))}
    </nav>
  );
}
