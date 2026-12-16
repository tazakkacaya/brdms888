export const fmtDate = (d: Date) =>
  d.toISOString().slice(0, 10).replaceAll('-', '.');
export const byDateDesc = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.getTime() - a.data.date.getTime();
