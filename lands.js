// The maps the jeepney reaches. All of them lie in one world, far apart along x, so fighting, loot and physics need nothing special on any of them. Only numbers here, so it also runs under Node.
export const LANDS = {
  home: { id: 'home', name: 'Lanternvale', x: 0, level: 1, fare: 0, about: 'The ride home is free.' },
  tundra: { id: 'tundra', name: 'Frozen Tundra', x: -3000, level: 10, fare: 40, about: 'Ice, snow and monsters of level 10 to 22.' },
  desert: { id: 'desert', name: 'Sunfall Wastes', x: 3000, level: 20, fare: 60, about: 'Dunes, red mesas and monsters of level 22 to 30.' },
};
export const landOf = x => x > 1500 ? LANDS.desert : x < -1500 ? LANDS.tundra : LANDS.home;
// the jeepney stop is laid out the same way on both far maps; metres from the middle of the map, -v is north
export const ARRIVE = [[0, 212], [0, 176], [4.5, 160], [4.5, 146]], DEPART = [[4.5, 146], [4.5, 134], [12, 125], [21, 133], [20, 150], [8, 166], [0, 176], [0, 212]];
export const stopOf = land => ({ x: land.x + 4.5, z: 146, face: Math.PI });
export const spawnOf = land => land.x ? { x: land.x + 6.6, z: 144 } : { x: 0, z: 146 }; // where a beaten hero wakes up
// metres from a point to the nearest of some bent lines
export function toLine(paths, u, v) {
  let best = 1e9; for (const p of paths) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], dx = p[i][0] - a, dz = p[i][1] - b, t = Math.min(1, Math.max(0, ((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(u - a - dx * t, v - b - dz * t)); }
  return best;
}
