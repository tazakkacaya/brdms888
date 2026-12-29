// Visitor counter on the home page: records this visit, then draws the total and one flag per country
type Stats = { total: number; countries: { country: string; n: number }[] };

export async function showVisitors(box: HTMLElement) {
  const odo = box.querySelector<HTMLElement>('.odo')!;
  const list = box.querySelector<HTMLElement>('.flags')!;
  try {
    const res = await fetch('/api/visit', { method: 'POST' });
    if (!res.ok) throw new Error(String(res.status));
    const { total, countries }: Stats = await res.json();
    odo.replaceChildren(...String(total).padStart(6, '0').split('').map((d) => Object.assign(document.createElement('b'), { textContent: d })));
    odo.setAttribute('aria-label', `${total} pengunjung`);
    const names = new Intl.DisplayNames(['id'], { type: 'region' });
    list.replaceChildren(...countries.map(({ country, n }) => {
      const li = document.createElement('li');
      const name = names.of(country) ?? country;
      const img = Object.assign(document.createElement('img'), { src: `/flags/${country.toLowerCase()}.svg`, alt: name, title: name, width: 28, height: 21 });
      img.onerror = () => li.remove();
      li.append(img, String(n));
      return li;
    }));
  } catch {
    box.querySelector('.panel-body')!.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'Counter lagi istirahat.' }));
  }
}
