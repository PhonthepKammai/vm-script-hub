/** Reorders a filtered subset within its own slots; hidden items do not move. */
export function mergeReorder<T extends { id: string; order: number }>(all: T[], visible: T[]): T[] {
  const moved = new Set(visible.map((v) => v.id))
  let next = 0
  return [...all]
    .sort((a, b) => a.order - b.order)
    .map((item) => (moved.has(item.id) ? (visible[next++] ?? item) : item))
    .map((item, order) => ({ ...item, order }))
}
