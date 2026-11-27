/**
 * Copia de seguridad de los datos públicos de GitHub (tomada el 27/11/2026).
 * Solo se usa si la API falla o se agota el límite de peticiones y no hay caché.
 * Tiene la misma forma que devuelve `github.js`.
 */
const repo = (name, extra) => ({
  name,
  description: '',
  language: null,
  stars: 0,
  forks: 0,
  url: `https://github.com/jaaviidiaz/${name}`,
  homepage: '',
  isFork: false,
  hasPages: false,
  languages: {},
  ...extra,
});

export const FALLBACK_DATA = {
  fetchedAt: Date.parse('2026-11-27T10:03:00Z'),
  user: {
    login: 'jaaviidiaz',
    name: 'Javier Diaz Rodriguez',
    bio: 'Estudiante en Desarrollo de Aplicaciones Multiplataforma | Interés en seguir formándome y aprendiendo múltiples lenguajes | En busca de prácticas',
    location: 'Málaga',
    followers: 0,
    following: 0,
    publicRepos: 4,
    avatarUrl: 'https://avatars.githubusercontent.com/u/279989747?v=4',
    url: 'https://github.com/jaaviidiaz',
    createdAt: '2026-04-28T10:32:09Z',
  },
  repos: [
    repo('jaaviidiaz.github.io', {
      language: 'HTML',
      hasPages: true,
      pushedAt: '2026-11-27T09:56:28Z',
      languages: { HTML: 89620 },
    }),
    repo('portfolio', {
      description: 'Mi web de portfolio personal hecha con HTML, CSS y JavaScript',
      language: 'HTML',
      hasPages: true,
      pushedAt: '2026-11-25T09:34:41Z',
      languages: { HTML: 8656, CSS: 6764, JavaScript: 1253 },
    }),
    repo('GamerZone', {
      description: 'Web de tienda de componentes gaming hecha con HTML y CSS (DAM)',
      language: 'HTML',
      hasPages: true,
      pushedAt: '2026-11-25T09:23:14Z',
      languages: { HTML: 77253, CSS: 15918 },
    }),
    repo('jaaviidiaz', { pushedAt: '2026-11-27T09:53:14Z' }),
  ],
};
