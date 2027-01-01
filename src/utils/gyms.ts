export type Gym = {
  id: string;
  name: string;
  location: string;
  country: string;
  lat: number;
  lon: number;
  facilities: string[];
  address?: string;
  alt?: string;
  website?: string;
  hours?: string;
  checked?: boolean;
  approx?: boolean;
};
export const facilities: Record<string, string> = {
  boulder: "Bouldering",
  ropes: "Ropes",
  shoes: "Shoe hire",
  showers: "Showers",
  yoga: "Yoga",
  cafe: "Café",
  sauna: "Sauna",
  weights: "Weights",
  training: "Training",
  lockers: "Lockers",
  moonboard: "MoonBoard",
};
export const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export const searchable = (g: Gym) =>
  normalize([g.name, g.location, g.address, g.alt].join(" "));
export function km(a: { lat: number; lon: number }, b: Gym) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((a.lon - b.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export const osm = (g: Gym) =>
  "https://www.openstreetmap.org/" +
  { n: "node", w: "way", r: "relation" }[g.id[0]] +
  "/" +
  g.id.slice(1);
