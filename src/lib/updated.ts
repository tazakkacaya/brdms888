import { getCollection } from 'astro:content';

/** Latest date across all published content. One source for every "last updated" on the site. */
export async function lastUpdated(): Promise<Date | undefined> {
  const dates = [
    ...(await getCollection('diary')).filter((e) => !e.data.draft).map((e) => e.data.date),
    ...(await getCollection('albums')).map((e) => e.data.date),
    ...(await getCollection('interests')).map((e) => e.data.date),
    ...(await getCollection('zine')).map((e) => e.data.updated),
  ];
  return dates.sort((a, b) => b.getTime() - a.getTime())[0];
}
