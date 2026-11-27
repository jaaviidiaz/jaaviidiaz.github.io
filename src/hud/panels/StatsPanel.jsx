import { formatPercent } from '../../data/model.js';
import { LanguageBar } from './SkillsPanel.jsx';

const date = (v) =>
  v ? new Date(v).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin datos';

export function StatsPanel({ portfolio, onRefresh, refreshing }) {
  const { stats, skills, projects, warning, fetchedAt, user } = portfolio;
  return (
    <div className="stack">
      <dl className="counters">
        <div><dt>Repositorios públicos</dt><dd>{stats.publicRepos}</dd></div>
        <div><dt>Estrellas</dt><dd>{stats.stars}</dd></div>
        <div><dt>Forks</dt><dd>{stats.forks}</dd></div>
        <div><dt>Seguidores</dt><dd>{stats.followers}</dd></div>
        <div><dt>Siguiendo</dt><dd>{stats.following}</dd></div>
        <div><dt>Lenguajes</dt><dd>{skills.length}</dd></div>
      </dl>

      <h3>Reparto de lenguajes</h3>
      <LanguageBar shares={skills} />
      <ul className="legend">
        {skills.map((s) => (
          <li key={s.name}>
            <span style={{ background: s.mineral.color }} />
            {s.name} {formatPercent(s.percent)}
          </li>
        ))}
      </ul>

      <h3>Actividad</h3>
      <p>En GitHub desde el {date(stats.memberSince)}. Último cambio publicado: {date(stats.lastPush)}.</p>
      <table>
        <thead>
          <tr><th scope="col">Repositorio</th><th scope="col">Actualizado</th></tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.name}>
              <td><a href={p.url} target="_blank" rel="noreferrer">{p.name}</a></td>
              <td>{date(p.pushedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {warning && <p className="notice" role="status">{warning}</p>}
      <p className="muted">
        Datos obtenidos el {new Date(fetchedAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}.
      </p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? 'Actualizando...' : 'Actualizar datos'}
        </button>
        <a className="btn" href={user.url} target="_blank" rel="noreferrer">Abrir GitHub</a>
      </div>
    </div>
  );
}
