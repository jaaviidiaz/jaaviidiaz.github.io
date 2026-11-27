const MINERALS = {
  TypeScript: { id: 'diamond', name: 'Diamante', color: '#4fe0d6' },
  JavaScript: { id: 'redstone', name: 'Redstone', color: '#e8402c' },
  Python: { id: 'gold', name: 'Oro', color: '#f7c93e' },
  Java: { id: 'iron', name: 'Hierro', color: '#e0b494' },
  HTML: { id: 'copper', name: 'Cobre', color: '#e67a3c' },
  CSS: { id: 'lapis', name: 'Lapislázuli', color: '#3f6fe0' },
  Kotlin: { id: 'amethyst', name: 'Amatista', color: '#a874f0' },
  SQL: { id: 'emerald', name: 'Esmeralda', color: '#35d46a' },
  MySQL: { id: 'emerald', name: 'Esmeralda', color: '#35d46a' },
  PLpgSQL: { id: 'emerald', name: 'Esmeralda', color: '#35d46a' },
  PLSQL: { id: 'emerald', name: 'Esmeralda', color: '#35d46a' },
};

const DEFAULT_MINERAL = { id: 'quartz', name: 'Cuarzo', color: '#ece6da' };
const EMPTY_MINERAL = { id: 'coal', name: 'Carbón', color: '#3b3a38' };

const ALL = [...Object.values(MINERALS), DEFAULT_MINERAL, EMPTY_MINERAL];

export const MINERAL_IDS = [...new Set(ALL.map((m) => m.id))];

export const mineralById = (id) => ALL.find((m) => m.id === id) ?? DEFAULT_MINERAL;

export function mineralFor(language) {
  if (!language) return EMPTY_MINERAL;
  return MINERALS[language] ?? DEFAULT_MINERAL;
}
