// County-name resolution used when reading source rows. Mirrors the alias rules used by the seed loader.
export const countyKey = (name) => String(name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const ALIASES = {
  'Nairobi City': ['Nairobi'],
  'Taita-Taveta': ['Taita Tateva', 'Taita Taveta'],
  'Tharaka-Nithi': ['Tharaka', 'Tharaka-Nthi', 'Tharaka Nthi', 'Tharaka Nithi'],
  'Elgeyo-Marakwet': ['Elgeyo Marakwet', 'Elgeyo-Marakwet'],
};

export function countyKeys(canonicalName) {
  return new Set([canonicalName, ...(ALIASES[canonicalName] ?? [])].map(countyKey));
}

/** First row whose name field matches the county; also reports ambiguity (never silently picks one of several). */
export function findCountyRow(rows, canonicalName, nameFields) {
  const keys = countyKeys(canonicalName);
  const hits = rows.filter((r) => nameFields.some((f) => keys.has(countyKey(r.record_data?.[f]))));
  if (hits.length === 0) return { row: null, ambiguous: false };
  if (hits.length > 1) return { row: null, ambiguous: true, count: hits.length };
  return { row: hits[0], ambiguous: false };
}
