import { mineralFor } from './minerals.js';

/** Solo admite enlaces http(s): evita `javascript:` en campos editables como `homepage`. */
export function safeUrl(value) {
  if (!value || typeof value !== 'string') return '';
  const text = value.trim();
  if (!text) return '';
  const withProtocol = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withProtocol);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function demoUrl(repo, username) {
  const explicit = safeUrl(repo.homepage);
  if (explicit) return explicit;
  if (!repo.hasPages) return '';
  const host = `${username.toLowerCase()}.github.io`;
  return repo.name.toLowerCase() === host ? `https://${host}/` : `https://${host}/${repo.name}/`;
}

export function languageShares(totals) {
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  if (!sum) return [];
  return Object.entries(totals)
    .map(([name, bytes]) => ({ name, bytes, percent: (bytes / sum) * 100, mineral: mineralFor(name) }))
    .sort((a, b) => b.bytes - a.bytes);
}

export const formatPercent = (p) => (p < 1 ? '<1 %' : `${Math.round(p)} %`);

export function buildPortfolio(data, profile) {
  const excluded = new Set(profile.excludeRepos.map((n) => n.toLowerCase()));
  const own = data.repos.filter((r) => !r.isFork && !excluded.has(r.name.toLowerCase()));

  const projects = [...own]
    .sort((a, b) => b.stars - a.stars || String(b.pushedAt).localeCompare(String(a.pushedAt)))
    .slice(0, profile.maxProjects)
    .map((r) => ({
      ...r,
      url: safeUrl(r.url),
      demo: demoUrl(r, data.user.login),
      mineral: mineralFor(r.language),
      shares: languageShares(r.languages ?? {}),
    }));

  const totals = {};
  const repoCount = {};
  for (const r of own) {
    for (const [lang, bytes] of Object.entries(r.languages ?? {})) {
      totals[lang] = (totals[lang] ?? 0) + bytes;
      repoCount[lang] = (repoCount[lang] ?? 0) + 1;
    }
  }
  const skills = languageShares(totals).map((s) => ({ ...s, repos: repoCount[s.name] }));

  const detected = new Set(skills.map((s) => s.name.toLowerCase()));
  const declared = profile.declaredSkills
    .filter((name) => !detected.has(name.toLowerCase()))
    .map((name) => ({ name, mineral: mineralFor(name) }));

  return {
    user: { ...data.user, name: profile.displayName || data.user.name },
    projects,
    skills,
    declared,
    upcoming: profile.upcoming ?? [],
    stats: {
      publicRepos: data.user.publicRepos,
      followers: data.user.followers,
      following: data.user.following,
      stars: own.reduce((a, r) => a + r.stars, 0),
      forks: own.reduce((a, r) => a + r.forks, 0),
      lastPush: projects.reduce((a, r) => (String(r.pushedAt) > a ? r.pushedAt : a), ''),
      memberSince: data.user.createdAt,
    },
    source: data.source,
    warning: data.warning,
    fetchedAt: data.fetchedAt,
  };
}
