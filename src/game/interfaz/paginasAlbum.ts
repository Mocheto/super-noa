/** Las pegatinas repartidas en páginas, una por mundo, en el orden en que aparecen; el mundo secreto (7) va antes de las islas. */
export function paginasDelAlbum<T extends { world: number }>(pegatinas: readonly T[]): { mundo: number; pegatinas: T[] }[] {
  const paginas = new Map<number, T[]>();
  for (const pegatina of pegatinas) paginas.set(pegatina.world, [...paginas.get(pegatina.world) ?? [], pegatina]);
  const todas = [...paginas].map(([mundo, suyas]) => ({ mundo, pegatinas: suyas }));
  return [...todas.filter(({ mundo }) => mundo <= 18), ...todas.filter(({ mundo }) => mundo > 18)];
}
