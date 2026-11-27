import { formatPercent } from '../../data/model.js';
import { PROFILE } from '../../config/profile.js';
import { MineralBlock } from '../PixelIcon.jsx';

export function LanguageBar({ shares }) {
  if (!shares.length) return null;
  return (
    <div className="language-bar" aria-hidden="true">
      {shares.map((s) => (
        <span key={s.name} style={{ width: `${s.percent}%`, background: s.mineral.color }} />
      ))}
    </div>
  );
}

export function SkillsPanel({ portfolio, focus }) {
  const { skills, declared } = portfolio;
  return (
    <div className="stack">
      <h3>Extraído de mis repositorios</h3>
      <p className="muted">
        Cada porcentaje es el peso del lenguaje en el código público (bytes que mide GitHub). No es una nota de dominio.
      </p>
      {skills.length === 0 && <p>GitHub aún no ha detectado lenguajes.</p>}
      <ul className="veins">
        {skills.map((s) => (
          <li key={s.name} data-focus={s.name === focus || undefined}>
            <MineralBlock color={s.mineral.color} className="size-9" />
            <div>
              <p>
                <strong>{s.name}</strong>
                <span>{formatPercent(s.percent)}</span>
              </p>
              <div className="meter"><span style={{ width: `${s.percent}%`, background: s.mineral.color }} /></div>
              <small>
                Bloque de {s.mineral.name.toLowerCase()}, en {s.repos} {s.repos === 1 ? 'repositorio' : 'repositorios'}
              </small>
            </div>
          </li>
        ))}
      </ul>

      {declared.length > 0 && (
        <>
          <h3>También trabajo con</h3>
          <p className="muted">Figuran en mi perfil, pero todavía no tienen código público.</p>
          <ul className="chips">
            {declared.map((s) => (
              <li key={s.name} data-focus={s.name === focus || undefined}>{s.name}</li>
            ))}
          </ul>
        </>
      )}

      <h3>Aprendiendo ahora</h3>
      <ul className="chips">
        {PROFILE.learning.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </div>
  );
}
