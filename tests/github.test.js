import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CACHE_TTL, cacheKey, loadGitHubData } from '../src/data/github.js';

const memoryStorage = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
};
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const fakeApi = async (url) => {
  if (url.endsWith('/languages')) return json({ Java: 10 });
  if (url.includes('/repos?')) return json([{ name: 'demo', html_url: 'https://github.com/x/demo' }]);
  return json({ login: 'x', public_repos: 1 });
};
const limited = async () => json({}, 403);

test('lee de la API, guarda en caché y no repite peticiones', async () => {
  const storage = memoryStorage();
  let calls = 0;
  const fetchImpl = (url) => {
    calls += 1;
    return fakeApi(url);
  };
  const first = await loadGitHubData('x', { storage, fetchImpl, now: () => 1000 });
  assert.equal(first.source, 'api');
  assert.deepEqual(first.repos[0].languages, { Java: 10 });
  const second = await loadGitHubData('x', { storage, fetchImpl, now: () => 2000 });
  assert.equal(second.source, 'cache');
  assert.equal(calls, 3);
});

test('con la caché caducada y la API limitada usa la caché antigua', async () => {
  const storage = memoryStorage();
  await loadGitHubData('x', { storage, fetchImpl: fakeApi, now: () => 0 });
  const result = await loadGitHubData('x', { storage, fetchImpl: limited, now: () => CACHE_TTL + 1 });
  assert.equal(result.source, 'stale');
  assert.match(result.warning, /límite/);
});

test('sin caché y sin red usa los datos de respaldo', async () => {
  const fetchImpl = async () => {
    throw new TypeError('offline');
  };
  const result = await loadGitHubData('x', { storage: memoryStorage(), fetchImpl });
  assert.equal(result.source, 'fallback');
  assert.ok(result.repos.length > 0);
});

test('una caché corrupta o un almacenamiento que falla no rompen la carga', async () => {
  const broken = {
    getItem: (k) => (k === cacheKey('x') ? '{mal' : null),
    setItem: () => {
      throw new Error('cuota');
    },
  };
  const result = await loadGitHubData('x', { storage: broken, fetchImpl: fakeApi });
  assert.equal(result.source, 'api');
});
