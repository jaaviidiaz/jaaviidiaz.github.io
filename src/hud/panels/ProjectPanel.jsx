import { useGame } from '../../store/useGame.js';
import { formatPercent } from '../../data/model.js';
import { MineralBlock, PixelIcon } from '../PixelIcon.jsx';
import { LanguageBar } from './SkillsPanel.jsx';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export function ProjectPanel({ portfolio, index }) {
  const openPanel = useGame((s) => s.openPanel);
  const { projects } = portfolio;
  const project = projects[index];

  if (!project) return <p>Todavía no hay repositorios públicos que mostrar.</p>;

  return (
    <div className="stack">
      <ul className="inventory">
        <li>
          <span className="slot item"><MineralBlock color={project.mineral.color} /></span>
          <span><strong>{project.language ?? 'Sin lenguaje'}</strong>{project.mineral.name}</span>
        </li>
        <li>
          <span className="slot item"><PixelIcon name="star" /></span>
          <span><strong>{project.stars}</strong>{project.stars === 1 ? 'estrella' : 'estrellas'}</span>
        </li>
        <li>
          <span className="slot item"><PixelIcon name="fork" /></span>
          <span><strong>{project.forks}</strong>{project.forks === 1 ? 'fork' : 'forks'}</span>
        </li>
      </ul>

      <p>{project.description || 'Este repositorio todavía no tiene descripción.'}</p>
      {project.shares.length > 0 && (
        <ul className="legend">
          {project.shares.map((s) => (
            <li key={s.name}>
              <span style={{ background: s.mineral.color }} />
              {s.name} {formatPercent(s.percent)}
            </li>
          ))}
        </ul>
      )}
      <LanguageBar shares={project.shares} />
      <p className="muted">Último cambio: {formatDate(project.pushedAt)}</p>

      <div className="actions">
        <a className="btn btn-primary" href={project.url} target="_blank" rel="noreferrer">Ver código</a>
        {project.demo && (
          <a className="btn" href={project.demo} target="_blank" rel="noreferrer">Abrir demo</a>
        )}
      </div>

      {projects.length > 1 && (
        <nav className="pager" aria-label="Otros proyectos">
          {projects.map((p, i) => (
            <button
              key={p.name}
              type="button"
              className="slot pager-slot"
              aria-current={i === index ? 'true' : undefined}
              onClick={() => openPanel({ type: 'project', index: i })}
              title={p.name}
            >
              <MineralBlock color={p.mineral.color} className="size-6" />
              <span>{p.name}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export function UpcomingPanel({ portfolio, index }) {
  const item = portfolio.upcoming[index];
  return (
    <div className="stack">
      <p className="lead">Proyecto en proceso</p>
      <p>{item.description}</p>
      <p className="muted">Todavía no tiene repositorio público.</p>
    </div>
  );
}
