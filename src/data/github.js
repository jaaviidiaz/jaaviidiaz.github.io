/**
 * Capa de acceso a la API REST de GitHub.
 *
 * Orden de preferencia:
 *   1. caché reciente de localStorage (no gasta peticiones)
 *   2. API en vivo
 *   3. caché antigua
 *   4. datos de respaldo incluidos en el proyecto
 *
 * Sin token, GitHub permite 60 peticiones por hora e IP. Una carga completa usa
 * 2 + (nº de repositorios), por eso la caché dura una hora.
 */
import { FALLBACK_DATA } from './fallback.js';

const API = 'https://api.github.com';
export const CACHE_TTL = 60 * 60 * 1000;
const RETRY_PARTIAL = 5 * 60 * 1000;
const TIMEOUT = 8000;
const MAX_LANGUAGE_REQUESTS = 20;

export const cacheKey = (username) => `voxel-portfolio:v1:${username}`;

export class RateLimitError extends Error {}

/** localStorage puede no existir o lanzar excepciones (modo privado, cuotas...). */
function safeStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function readCache(storage, key) {
  try {
    const value = JSON.parse(storage?.getItem(key) ?? 'null');
    return value?.user && Array.isArray(value.repos) ? value : null;
  } catch {
    return null;
  }
}

function writeCache(storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    /* sin caché: la app sigue funcionando */
  }
}

async function request(fetchImpl, path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetchImpl(`${API}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (response.status === 403 || response.status === 429) {
      throw new RateLimitError('Límite de peticiones de GitHub alcanzado');
    }
    if (!response.ok) throw new Error(`GitHub respondió ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

const toUser = (u) => ({
  login: u.login,
  name: u.name ?? u.login,
  bio: u.bio ?? '',
  location: u.location ?? '',
  followers: u.followers ?? 0,
  following: u.following ?? 0,
  publicRepos: u.public_repos ?? 0,
  avatarUrl: u.avatar_url,
  url: u.html_url,
  createdAt: u.created_at,
});

const toRepo = (r) => ({
  name: r.name,
  description: r.description ?? '',
  language: r.language,
  stars: r.stargazers_count ?? 0,
  forks: r.forks_count ?? 0,
  url: r.html_url,
  homepage: r.homepage ?? '',
  isFork: Boolean(r.fork),
  hasPages: Boolean(r.has_pages),
  pushedAt: r.pushed_at,
  languages: {},
});

// Con force se ignora la caché reciente.
export async function loadGitHubData(username, options = {}) {
  const {
    onProgress = () => {},
    force = false,
    fetchImpl = (...args) => globalThis.fetch(...args),
    storage = safeStorage(),
    now = Date.now,
  } = options;

  const key = cacheKey(username);
  const cached = readCache(storage, key);

  if (!force && cached && now() - cached.fetchedAt < CACHE_TTL) {
    onProgress(80, 'Recuperando chunks guardados...');
    return { ...cached, source: 'cache', warning: '' };
  }

  try {
    onProgress(15, `Cargando chunks de ${username}...`);
    const encoded = encodeURIComponent(username);
    const [rawUser, rawRepos] = await Promise.all([
      request(fetchImpl, `/users/${encoded}`),
      request(fetchImpl, `/users/${encoded}/repos?per_page=100&sort=pushed`),
    ]);

    onProgress(45, 'Invocando repositorios...');
    const repos = rawRepos.map(toRepo);
    const targets = repos.filter((r) => !r.isFork).slice(0, MAX_LANGUAGE_REQUESTS);
    let done = 0;
    let partial = false;

    await Promise.all(
      targets.map(async (r) => {
        try {
          r.languages = await request(
            fetchImpl,
            `/repos/${encoded}/${encodeURIComponent(r.name)}/languages`,
          );
        } catch {
          // Si falla un repo, reutilizamos lo último que supimos de él.
          partial = true;
          const previous =
            cached?.repos.find((p) => p.name === r.name) ??
            FALLBACK_DATA.repos.find((p) => p.name === r.name);
          r.languages = previous?.languages ?? {};
        } finally {
          done += 1;
          onProgress(45 + Math.round((done / targets.length) * 35), 'Picando vetas de código...');
        }
      }),
    );

    const fetchedAt = now();
    const data = { user: toUser(rawUser), repos, fetchedAt };
    // Un resultado incompleto caduca antes para reintentarlo pronto.
    writeCache(storage, key, partial ? { ...data, fetchedAt: fetchedAt - CACHE_TTL + RETRY_PARTIAL } : data);
    return {
      ...data,
      source: 'api',
      warning: partial ? 'Algunos lenguajes no se han podido actualizar.' : '',
    };
  } catch (error) {
    const reason =
      error instanceof RateLimitError
        ? 'GitHub ha alcanzado el límite de peticiones.'
        : 'No se ha podido conectar con GitHub.';
    onProgress(80, 'Usando el mapa de respaldo...');
    if (cached) return { ...cached, source: 'stale', warning: reason };
    return { ...FALLBACK_DATA, source: 'fallback', warning: reason };
  }
}
