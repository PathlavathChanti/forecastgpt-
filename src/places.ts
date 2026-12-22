// GeoNames cities15000 (CC BY 4.0), https://www.geonames.org/ . Names, country codes and rounded coordinates sorted by population.
export type Place = {
  name: string;
  latitude: number;
  longitude: number;
  country_code?: string;
  admin1?: string;
  country?: string;
  gps?: boolean;
};
type City = [
  name: string,
  country: string,
  latitude: number,
  longitude: number,
];
let catalogue: Promise<City[]> | undefined;
function cities() {
  return (catalogue ??= fetch(new URL("./cities.json", import.meta.url))
    .then((r) => r.json())
    .catch(() => {
      catalogue = undefined;
      return [];
    }));
}
function place([name, country_code, latitude, longitude]: City): Place {
  return { name, country_code, latitude, longitude };
}
export const shortcuts = [
  ["New Delhi", "IN", 28.6139, 77.209],
  ["Mumbai", "IN", 19.076, 72.8777],
  ["Hyderabad", "IN", 17.385, 78.486],
  ["Dubai", "AE", 25.2048, 55.2708],
  ["London", "GB", 51.5074, -0.1278],
  ["Tokyo", "JP", 35.6762, 139.6503],
  ["New York", "US", 40.7128, -74.006],
  ["Sydney", "AU", -33.8688, 151.2093],
].map((c) => place(c as City));
export function describe(p: Place, locale: string) {
  const region = p.country_code
    ? new Intl.DisplayNames([locale], { type: "region" }).of(p.country_code)
    : p.country;
  return Array.from(new Set([p.name, p.admin1, region].filter(Boolean))).join(
    ", ",
  );
}
// GPS coordinates drive the forecast. A nearby town is a label only.
export async function nearby(
  latitude: number,
  longitude: number,
): Promise<Place> {
  let closest: City | undefined;
  let distance = Infinity;
  const rad = Math.PI / 180;
  for (const row of await cities()) {
    const d =
      Math.sin(((latitude - row[2]) * rad) / 2) ** 2 +
      Math.cos(latitude * rad) *
        Math.cos(row[2] * rad) *
        Math.sin(((longitude - row[3]) * rad) / 2) ** 2;
    if (d < distance) {
      closest = row;
      distance = d;
    }
  }
  const km = 12742 * Math.asin(Math.sqrt(distance));
  return {
    latitude,
    longitude,
    gps: true,
    name: closest && km < 80 ? closest[0] : "GPS",
    country_code: closest && km < 80 ? closest[1] : undefined,
  };
}
export async function findPlaces(
  term: string,
  locale: string,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    name: term,
    count: "8",
    language: locale.split("-")[0],
    format: "json",
  });
  try {
    const response = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?" + params,
      { signal: AbortSignal.any([signal, AbortSignal.timeout(5500)]) },
    );
    if (!response.ok) throw Error();
    const results = (await response.json()).results as Place[] | undefined;
    if (results?.length) return results;
  } catch {
    if (signal.aborted) return [];
  }
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const q = normalize(term);
  const rows = await cities();
  if (!rows.length) throw Error();
  return rows
    .filter((r) => normalize(r[0]).startsWith(q))
    .sort(
      (a, b) => Number(normalize(b[0]) === q) - Number(normalize(a[0]) === q),
    )
    .slice(0, 8)
    .map(place);
}
