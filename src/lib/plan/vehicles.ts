import vehiclesJson from "@/data/vehicles.json";
import modelsJson from "@/data/models.json";
import { formatYears, normalizeText } from "@/lib/utils";
import type { Vehicle } from "./types";

export const VEHICLES = vehiclesJson as Vehicle[];
export const MODELS_BY_BRAND = modelsJson as Record<string, string[]>;

export const BRANDS = Object.keys(MODELS_BY_BRAND).sort((a, b) =>
  a.localeCompare(b, "cs"),
);

const brandSet = new Map<string, Set<string>>();
const variantMap = new Map<string, Vehicle[]>();

for (const v of VEHICLES) {
  if (!brandSet.has(v.brand)) brandSet.set(v.brand, new Set());
  brandSet.get(v.brand)!.add(v.model);
  const key = `${v.brand}|${v.model}`;
  const list = variantMap.get(key);
  if (list) list.push(v);
  else variantMap.set(key, [v]);
}

export function modelsForBrand(brand: string): string[] {
  const fromDb = brandSet.get(brand);
  const extra = MODELS_BY_BRAND[brand] ?? [];
  const set = new Set<string>([...(fromDb ?? []), ...extra]);
  return [...set].sort((a, b) => a.localeCompare(b, "cs"));
}

export function variantsFor(brand: string, model: string): Vehicle[] {
  return variantMap.get(`${brand}|${model}`) ?? [];
}

export function vehicleLabel(v: Vehicle): string {
  const gen = v.generation ? ` ${v.generation}` : "";
  const codes = v.codes.length ? ` [${v.codes.join(", ")}]` : "";
  const years = formatYears(v.yearFrom, v.yearTo);
  return `${v.brand} ${v.model}${gen} ${v.variant}${codes}${years ? ` ${years}` : ""}`
    .replace(/\s+/g, " ")
    .trim();
}

export function searchVehicles(query: string, limit = 12): Vehicle[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const tokens = normalizeText(q).split(/\s+/).filter(Boolean);
  const isCode = /^[A-Z0-9][A-Z0-9.\-]{2,10}$/i.test(q) && !q.includes(" ");
  const out: Vehicle[] = [];
  for (const v of VEHICLES) {
    if (isCode) {
      if (v.codes.some((c) => c.toUpperCase().includes(q.toUpperCase()))) {
        out.push(v);
      }
    } else {
      const hay = normalizeText(
        `${v.brand} ${v.model} ${v.generation} ${v.variant} ${v.codes.join(" ")}`,
      );
      if (tokens.every((t) => hay.includes(t))) out.push(v);
    }
    if (out.length >= limit) break;
  }
  return out;
}

export function findById(id: string): Vehicle | undefined {
  return VEHICLES.find((v) => v.id === id);
}

export function matchVinToVehicle(opts: {
  brand?: string;
  model?: string;
  year?: number;
  engine?: string;
}): Vehicle[] {
  const brandN = opts.brand ? normalizeText(opts.brand) : "";
  const modelN = opts.model ? normalizeText(opts.model) : "";
  const year = opts.year;
  const engineN = opts.engine ? normalizeText(opts.engine) : "";
  const scored: { v: Vehicle; s: number }[] = [];
  for (const v of VEHICLES) {
    let s = 0;
    if (brandN && normalizeText(v.brand) === brandN) s += 5;
    else if (brandN && normalizeText(v.brand).includes(brandN)) s += 3;
    else if (brandN) continue;
    if (modelN && normalizeText(v.model).includes(modelN)) s += 4;
    if (year && v.yearFrom && year >= v.yearFrom && (!v.yearTo || year <= v.yearTo))
      s += 3;
    if (engineN && v.codes.some((c) => engineN.includes(normalizeText(c)))) s += 6;
    if (s >= 5) scored.push({ v, s });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, 8).map((x) => x.v);
}

export const STATS = {
  vehicles: VEHICLES.length,
  brands: BRANDS.length,
  models: Object.values(MODELS_BY_BRAND).reduce((n, m) => n + m.length, 0),
};
