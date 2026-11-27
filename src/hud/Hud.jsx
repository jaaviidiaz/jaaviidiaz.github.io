import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame.js';
import { runtime, setZoom } from '../game/runtime.js';
import { Hotbar } from './Hotbar.jsx';
import { Minimap } from './Minimap.jsx';
import { Tooltip } from './Tooltip.jsx';

const SOURCE = {
  api: 'Datos de GitHub en directo',
  cache: 'Datos de GitHub (caché)',
  stale: 'Datos guardados de una visita anterior',
  fallback: 'Datos de respaldo',
};

function InteractPrompt() {
  const target = useGame((s) => s.world.interactables.find((i) => i.id === s.nearbyId));
  const interact = useGame((s) => s.interact);
  if (!target) return null;
  return (
    <button
      type="button"
      className="prompt pointer-events-auto"
      onClick={(event) => {
        event.currentTarget.blur();
        interact();
      }}
    >
      <kbd aria-hidden="true">E</kbd>
      <span>
        <strong>{target.hint}: {target.title}</strong>
        {target.detail && <small>{target.detail}</small>}
      </span>
    </button>
  );
}

export function Hud() {
  const portfolio = useGame((s) => s.portfolio);
  const zone = useGame((s) => s.zone);
  const has3d = useGame((s) => s.has3d);
  const flash = useGame((s) => s.flash);
  const [help, setHelp] = useState(true);

  // Quien ya está viajando no necesita la ayuda tapando el mapa.
  useEffect(() => {
    if (flash > 0) setHelp(false);
  }, [flash]);

  return (
    <div className="hud pointer-events-none">
      {flash > 0 && <div key={flash} className="flash" />}

      <header className="hud-id pointer-events-auto">
        <h1>{portfolio.user.name}</h1>
        {has3d && <p aria-live="polite">{zone}</p>}
        <p className="hud-source" title={portfolio.warning || undefined}>
          <span data-source={portfolio.source} aria-hidden="true" />
          {SOURCE[portfolio.source]}
        </p>
      </header>

      {has3d && (
        <>
          <div className="hud-map">
            <Minimap />
            <div className="hud-tools pointer-events-auto">
              <button type="button" className="tool" onClick={() => setZoom(runtime.zoom * 1.25)} aria-label="Acercar">+</button>
              <button type="button" className="tool" onClick={() => setZoom(runtime.zoom / 1.25)} aria-label="Alejar">−</button>
              <button type="button" className="tool" onClick={() => setHelp((v) => !v)} aria-expanded={help} aria-label="Controles">?</button>
            </div>
          </div>

          {help && (
            <aside className="help pointer-events-auto">
              <p className="help-keys">Muévete con <b>WASD</b> o las <b>flechas</b>. Abre con <b>E</b>. Zoom con la rueda.</p>
              <p className="help-touch">Toca el suelo para andar y toca un objeto para abrirlo. Pellizca para hacer zoom.</p>
              <p className="help-keys">También puedes hacer clic en el suelo o viajar con las teclas <b>1 a 5</b>.</p>
              <button type="button" className="btn btn-small" onClick={() => setHelp(false)}>Entendido</button>
            </aside>
          )}
          <Tooltip />
        </>
      )}

      <footer className="hud-bottom">
        {has3d && <InteractPrompt />}
        <Hotbar />
      </footer>
    </div>
  );
}
