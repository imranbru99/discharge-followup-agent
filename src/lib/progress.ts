export type ItemRow = { done: boolean };

export function itemFraction(items: ItemRow[]) {
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  return { done, total, label: `${done} / ${total}` };
}

export function percentWidth(done: number, total: number) {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}
