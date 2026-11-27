import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE } from '../src/config/profile.js';
import { FALLBACK_DATA } from '../src/data/fallback.js';
import { buildPortfolio, safeUrl } from '../src/data/model.js';
import { buildWorld, SPAWN } from '../src/game/worldMap.js';
import { circleBlocked, moveWithCollision } from '../src/game/collision.js';
import { findPath } from '../src/game/pathfinding.js';

const portfolioWith = (count) => {
  const repos = Array.from({ length: count }, (_, i) => ({
    ...FALLBACK_DATA.repos[1],
    name: `repo-${i}`,
    languages: { TypeScript: 100 + i, Python: 50, Java: 10, Kotlin: 5, Go: 1 },
  }));
  return buildPortfolio({ ...FALLBACK_DATA, repos, source: 'api' }, PROFILE);
};

const real = buildPortfolio({ ...FALLBACK_DATA, source: 'fallback' }, PROFILE);

function walk(world, from, path) {
  let position = { ...from };
  for (const point of path) {
    for (let i = 0; i < 2000; i += 1) {
      const dx = point.x - position.x;
      const dz = point.z - position.z;
      const length = Math.hypot(dx, dz);
      if (length < 1e-6) break;
      const step = Math.min(0.1, length);
      position = moveWithCollision(world.walkable, position, (dx / length) * step, (dz / length) * step);
    }
  }
  return position;
}

for (const [name, portfolio] of [
  ['datos reales', real],
  ['sin repositorios', portfolioWith(0)],
  ['aldea llena', portfolioWith(12)],
]) {
  test(`${name}: todos los destinos son alcanzables sin atravesar nada`, () => {
    const world = buildWorld(portfolio);
    assert.equal(circleBlocked(world.walkable, SPAWN.x, SPAWN.z), false);
    const targets = [...world.interactables, ...world.destinations];
    for (const target of targets) {
      for (const [from, to] of [[SPAWN, target.stand], [target.stand, SPAWN]]) {
        const path = findPath(world.walkable, from, to);
        assert.ok(path.length > 0, `sin camino: ${target.id}`);
        const end = walk(world, from, path);
        assert.ok(Math.hypot(end.x - to.x, end.z - to.z) < 0.75, `no llega: ${target.id} (${end.x}, ${end.z})`);
      }
    }
  });

  test(`${name}: al llegar a cada objeto queda dentro de su radio`, () => {
    const world = buildWorld(portfolio);
    for (const item of world.interactables) {
      const path = findPath(world.walkable, SPAWN, item.stand);
      const end = walk(world, SPAWN, path);
      const score = (other) => Math.hypot(other.x - end.x, other.z - end.z) / other.radius;
      assert.ok(score(item) <= 1, `${item.id} queda fuera de alcance`);
      const closest = [...world.interactables].sort((a, b) => score(a) - score(b))[0];
      assert.deepEqual(closest.panel, item.panel, `${item.id} queda tapado por ${closest.id}`);
    }
  });
}

test('el jugador no sale de la isla ni atraviesa el monolito', () => {
  const world = buildWorld(real);
  const far = moveWithCollision(world.walkable, { x: 0, z: 3.5 }, 0, 200);
  assert.ok(far.z < 27);
  const wall = moveWithCollision(world.walkable, { x: 0, z: 3 }, 0, -10);
  assert.ok(wall.z > -0.5, `ha atravesado el monolito: ${wall.z}`);
});

test('el modelo excluye el repo de perfil y calcula porcentajes', () => {
  assert.deepEqual(real.projects.map((p) => p.name), ['jaaviidiaz.github.io', 'portfolio', 'GamerZone']);
  assert.equal(real.projects[0].demo, 'https://jaaviidiaz.github.io/');
  assert.equal(real.projects[2].demo, 'https://jaaviidiaz.github.io/GamerZone/');
  assert.ok(Math.abs(real.skills.reduce((a, s) => a + s.percent, 0) - 100) < 1e-6);
});

test('los enlaces peligrosos se descartan', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('data:text/html,x'), '');
  assert.equal(safeUrl('ejemplo.com'), 'https://ejemplo.com/');
});
