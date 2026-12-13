export const MAPS = [
  {
    title: 'THE SALTWORKS', subtitle: 'TIDAL SECTOR 07 · LOW WATER',
    objective: 'Break the dredger blockade', theme: 'salt',
    briefing: 'Mark a dredger. Drive it into the brine. Take the eastern pumps.',
    rows: ['...^...^^','..cc..c..','...~..c..','...~..~..','..c~.c...','..c...c..','..^^...^^'],
    allies: [[2,3],[1,1],[1,5],[0,3]], enemies: [[5,3],[6,1],[6,5],[7,3]],
  },
  {
    title: 'CROWN CAUSEWAY', subtitle: 'WINDWARD RIDGE · NARROW CROSSING',
    objective: 'Secure the ridge crossing', theme: 'ridge',
    briefing: 'The crown grants range. Cross the two bridges under overwatch.',
    rows: ['..^^~..^^','..^^~..^^','..c.=.c..','....~....','..c.=.c..','..^^~..^^','..^^~..^^'],
    allies: [[2,2],[2,0],[1,4],[0,3]], enemies: [[6,2],[7,0],[7,5],[6,4]],
  },
  {
    title: 'OIL CATHEDRAL', subtitle: 'BLACKWATER BASIN · VOLATILE GROUND',
    objective: 'Silence the refinery guard', theme: 'oil',
    briefing: 'Oil amplifies a push. Break barricades to create new firing lanes.',
    rows: ['..#...#..','...oo....','..c.o.c..','..o...o..','..c.o.c..','....oo...','..#...#..'],
    allies: [[2,3],[1,1],[1,5],[0,3]], enemies: [[5,3],[6,1],[6,5],[7,3]],
  },
  {
    title: 'THE LAST LOCK', subtitle: 'ENGINE HEART · FLOODGATE ZERO',
    objective: 'Defeat the lockwardens', theme: 'lock',
    briefing: 'The final lock. Crack the central cover and hold the high platforms.',
    rows: ['..^^...^^','..c.#.c..','...#.#...','...=.=...','...#.#...','..c.#.c..','..^^...^^'],
    allies: [[2,3],[1,0],[1,6],[0,3]], enemies: [[6,3],[7,0],[7,6],[8,3]],
  },
];
export const TERRAIN = {
  '.': { name: 'Saltstone', color: '#35534d', walk: true, cover: 0 },
  '^': { name: 'High ground', color: '#77745a', walk: true, cover: 0, height: 1 },
  'c': { name: 'Half cover', color: '#435c50', walk: true, cover: 25, durability: 2 },
  '#': { name: 'Full barricade', color: '#414b40', walk: false, cover: 40, durability: 2 },
  '~': { name: 'Caustic brine', color: '#254c53', walk: true, cover: 0, hazard: 3 },
  'o': { name: 'Volatile oil', color: '#514b38', walk: true, cover: 0, hazard: 3 },
  '=': { name: 'Brass bridge', color: '#6b654c', walk: true, cover: 0 },
};
export function createMap(index) {
  const definition = MAPS[index];
  return { ...definition, index, width: 9, height: 7, tiles: definition.rows.map(row => [...row]), broken: {}, smoke: [] };
}
export function terrainAt(map, x, y) {
  return TERRAIN[map.tiles[y]?.[x]] ?? { name: 'Deep water', walk: false, cover: 0 };
}
