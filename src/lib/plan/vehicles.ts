import vehiclesJson from "../../data/vehicles.json" with { type: "json" };
import modelsJson from "../../data/models.json" with { type: "json" };
import { formatYears, normalizeText } from "../utils.ts";
import { canonicalBrand } from "./brands.ts";
import type { Fuel, Vehicle } from "./types.ts";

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
  fuel?: Fuel;
  displacement?: string;
  variant?: string;
}): { v: Vehicle; score: number }[] {
  const brandN = opts.brand ? normalizeText(canonicalBrand(opts.brand) ?? opts.brand) : "";
  const modelN = opts.model ? normalizeText(opts.model) : "";
  const year = opts.year;
  const engineN = opts.engine ? normalizeText(opts.engine) : "";
  const fuel = opts.fuel;
  const dispN = opts.displacement
    ? Number.parseFloat(String(opts.displacement).replace(",", "."))
    : NaN;
  const extra = normalizeText(opts.variant ?? "");
  if (!brandN) return [];

  const scored: { v: Vehicle; s: number }[] = [];
  for (const v of VEHICLES) {
    const vb = normalizeText(v.brand);
    if (vb !== brandN && !vb.includes(brandN) && !brandN.includes(vb)) continue;

    let s = vb === brandN ? 10 : 4;
    const vm = normalizeText(v.model);
    if (modelN) {
      if (vm === modelN) s += 22;
      else if (vm.startsWith(`${modelN} `) || modelN.startsWith(`${vm} `)) s += 6;
      else if (vm.includes(modelN) || modelN.includes(vm)) s += 4;
      else continue;
    } else {
      continue;
    }

    if (year) {
      if (v.yearFrom && year >= v.yearFrom && (!v.yearTo || year <= v.yearTo)) s += 8;
      else if (v.yearFrom && Math.abs(year - v.yearFrom) <= 2) s += 3;
      else if (v.yearFrom && year < v.yearFrom - 1) s -= 4;
    }
    if (fuel && v.fuel === fuel) s += 6;
    else if (fuel && v.fuel !== fuel) s -= 3;
    if (!Number.isNaN(dispN) && v.displacement) {
      const vd = Number.parseFloat(String(v.displacement).replace(",", "."));
      const diff = Math.abs(vd - dispN);
      if (diff < 0.15) s += 8;
      else if (diff >= 0.35) continue;
    }
    if (engineN && v.codes.some((c) => engineN.includes(normalizeText(c)))) s += 12;
    const hay = normalizeText(`${v.variant} ${v.generation}`);
    if (
      extra &&
      /ecoblue|tdi|jtdm|bluehdi|ecoboost/.test(extra) &&
      extra.split(" ").some((t) => t.length > 3 && hay.includes(t))
    )
      s += 4;
    if (s >= 24) scored.push({ v, s });
  }
  scored.sort((a, b) => {
    if (b.s !== a.s) return b.s - a.s;
    const aExact = modelN && normalizeText(a.v.model) === modelN ? 1 : 0;
    const bExact = modelN && normalizeText(b.v.model) === modelN ? 1 : 0;
    if (bExact !== aExact) return bExact - aExact;
    return (b.v.yearFrom ?? 0) - (a.v.yearFrom ?? 0);
  });
  return scored.slice(0, 8).map((x) => ({ v: x.v, score: x.s }));
}

export const STATS = {
  vehicles: VEHICLES.length,
  brands: BRANDS.length,
  models: Object.values(MODELS_BY_BRAND).reduce((n, m) => n + m.length, 0),
};
