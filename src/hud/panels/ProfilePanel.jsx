import { useEffect, useState } from 'react';
import { PROFILE } from '../../config/profile.js';

/** Activa la descarga solo si `public/cv.pdf` existe de verdad. */
function CvButton() {
  const [available, setAvailable] = useState(null);
  const href = `${import.meta.env.BASE_URL}${PROFILE.cvFile}`;

  useEffect(() => {
    let active = true;
    fetch(href, { method: 'HEAD' })
      .then((r) => active && setAvailable(r.ok && (r.headers.get('content-type') ?? '').includes('pdf')))
      .catch(() => active && setAvailable(false));
    return () => {
      active = false;
    };
  }, [href]);

  if (available === null) return <span className="btn" aria-busy="true">Buscando el CV...</span>;
  if (available) {
    return (
      <a className="btn btn-primary" href={href} download="CV-Javier-Diaz-Rodriguez.pdf">
        Descargar CV
      </a>
    );
  }
  return (
    <a
      className="btn btn-primary"
      href={`mailto:${PROFILE.email}?subject=${encodeURIComponent('Solicitud de CV')}`}
    >
      Pedir el CV por correo
    </a>
  );
}

export function ProfilePanel({ portfolio }) {
  const { user, stats } = portfolio;
  return (
    <div className="stack">
      <div className="profile-head">
        <img src={user.avatarUrl} alt={`Foto de perfil de ${user.name}`} width="96" height="96" />
        <div>
          <p className="lead">{PROFILE.headline}</p>
          <p>{PROFILE.location || user.location}</p>
          <p>
            <a href={user.url} target="_blank" rel="noreferrer">@{user.login}</a>
          </p>
        </div>
      </div>

      <p>{PROFILE.bio}</p>
      <p>{PROFILE.focus}</p>

      <dl className="counters">
        <div><dt>Repositorios públicos</dt><dd>{stats.publicRepos}</dd></div>
        <div><dt>Seguidores</dt><dd>{stats.followers}</dd></div>
        <div><dt>Siguiendo</dt><dd>{stats.following}</dd></div>
      </dl>

      <h3>Formación y experiencia</h3>
      <ul className="timeline">
        {PROFILE.timeline.map((item) => (
          <li key={item.title}>
            <strong>{item.title}</strong>
            <span>{item.period}</span>
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>

      <h3>Certificaciones e idiomas</h3>
      <p>{PROFILE.certifications}</p>
      <p>{PROFILE.spokenLanguages}</p>

      <div className="actions">
        <CvButton />
      </div>
    </div>
  );
}
