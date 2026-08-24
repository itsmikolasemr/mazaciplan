import { canonicalBrand } from "./brands.ts";
import { brandFromVin, wmiHint, yearFromVin } from "./sources.ts";
import type { Drive, Fuel, Vehicle, VinDecode } from "./types.ts";
import { matchVinToVehicle } from "./vehicles.ts";
import { normalizeText } from "../utils.ts";

const VAG_TYPE: Record<string, { brand?: string; model: string }> = {
  "5E": { brand: "Škoda", model: "Octavia" },
  NX: { brand: "Škoda", model: "Octavia" },
  NE: { brand: "Škoda", model: "Octavia" },
  NJ: { brand: "Škoda", model: "Fabia" },
  PJ: { brand: "Škoda", model: "Fabia" },
  "5J": { brand: "Škoda", model: "Fabia" },
  "3T": { brand: "Škoda", model: "Superb" },
  "3V": { brand: "Škoda", model: "Superb" },
  "3U": { brand: "Škoda", model: "Superb" },
  NS: { brand: "Škoda", model: "Superb" },
  NU: { brand: "Škoda", model: "Kodiaq" },
  NL: { brand: "Škoda", model: "Karoq" },
  NW: { brand: "Škoda", model: "Kamiq" },
  "5G": { brand: "VW", model: "Golf" },
  AU: { brand: "VW", model: "Golf" },
  CD: { brand: "VW", model: "Golf" },
  "1K": { brand: "VW", model: "Golf" },
  "5K": { brand: "VW", model: "Golf" },
  "3C": { brand: "VW", model: "Passat" },
  "3G": { brand: "VW", model: "Passat" },
  "5N": { brand: "VW", model: "Tiguan" },
  AD: { brand: "VW", model: "Tiguan" },
  "6R": { brand: "VW", model: "Polo" },
  AW: { brand: "VW", model: "Polo" },
  "6C": { brand: "VW", model: "Polo" },
  "7H": { brand: "VW", model: "Transporter" },
  "7J": { brand: "VW", model: "Transporter" },
  "7E": { brand: "VW", model: "Transporter" },
  "7F": { brand: "VW", model: "Crafter" },
  SY: { brand: "VW", model: "Crafter" },
  "2K": { brand: "VW", model: "Caddy" },
  "8V": { brand: "Audi", model: "A3" },
  "8P": { brand: "Audi", model: "A3" },
  GY: { brand: "Audi", model: "A3" },
  "8W": { brand: "Audi", model: "A4" },
  "8K": { brand: "Audi", model: "A4" },
  "8E": { brand: "Audi", model: "A4" },
  F5: { brand: "Audi", model: "A5" },
  "8T": { brand: "Audi", model: "A5" },
  "4G": { brand: "Audi", model: "A6" },
  "4F": { brand: "Audi", model: "A6" },
  "4K": { brand: "Audi", model: "A6" },
  "8U": { brand: "Audi", model: "Q3" },
  F3: { brand: "Audi", model: "Q3" },
  "8R": { brand: "Audi", model: "Q5" },
  FY: { brand: "Audi", model: "Q5" },
  "4M": { brand: "Audi", model: "Q7" },
};

export function decodeVinLocal(vin: string): VinDecode {
  const u = vin.toUpperCase();
  const hint = wmiHint(u);
  const year = yearFromVin(u);
  let model = hint?.model;
  const vds = u.slice(3, 9);
  if (!model && /TT/.test(vds) && hint?.brand === "Ford") model = "Transit";
  const type = VAG_TYPE[u.slice(6, 8)];
  if (!model && type && (!hint?.brand || !type.brand || type.brand === hint.brand)) {
    model = type.model;
  }
  return {
    vin: u,
    brand: hint?.brand ?? brandFromVin(u),
    model,
    year,
    raw: {
      WMI: u.slice(0, 3),
      VDS: vds,
      note: "Lokální WMI / VDS",
    },
  };
}

function nhtsaPick(row: Record<string, string>, k: string): string | undefined {
  const v = row[k];
  if (!v || v === "Not Applicable" || v === "" || v === "0") return undefined;
  return v;
}

function nhtsaTrust(errorCode?: string): "full" | "make" | "none" {
  if (!errorCode) return "full";
  const codes = errorCode.split(/[,;]/).map((s) => s.trim()).filter((c) => c && c !== "0");
  if (codes.length === 0) return "full";
  if (codes.every((c) => c === "1")) return "full";
  if (codes.some((c) => ["7", "8", "14", "400"].includes(c))) return "make";
  return "full";
}

export function cleanModel(raw?: string): string | undefined {
  if (!raw) return undefined;
  let m = raw.replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
  m = m.replace(/-?\d{2,3}$/, (s, i, str) => {
    // Transit-250 → Transit, keep Golf, C-MAX, 3 Series
    if (/series|class|max|roc|cross|hr|pace/i.test(str)) return s;
    return "";
  }).trim();
  const map: Record<string, string> = {
    "C Class": "C-Class",
    "E Class": "E-Class",
    "A Class": "A-Class",
    "S Class": "S-Class",
    "3-Series": "3 Series",
    "5-Series": "5 Series",
    "1-Series": "1 Series",
    TRANSIT: "Transit",
    GOLF: "Golf",
    OCTAVIA: "Octavia",
  };
  return map[m] ?? map[m.toUpperCase()] ?? m;
}

export function parseDisplacement(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cc = raw.replace(",", ".").match(/(\d{3,5})\s*cc/i);
  if (cc) return (Number(cc[1]) / 1000).toFixed(1).replace(/\.0$/, ".0");
  const l = raw.replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  if (!l) return undefined;
  const n = Number(l[1]);
  if (n > 20 && n < 9000) return (n / 1000).toFixed(1);
  if (n > 0 && n < 10) return n.toFixed(1);
  return undefined;
}

export function parseFuel(raw?: string, blob = ""): Fuel | undefined {
  const t = `${raw ?? ""} ${blob}`.toLowerCase();
  if (!t.trim()) return undefined;
  if (/\belectric\b|\bbev\b|battery/.test(t) && !/hybrid/.test(t)) return "electric";
  if (/plug-?in|phev/.test(t)) return "phev";
  if (/hybrid|mhev|e-hybrid/.test(t)) return "hybrid";
  if (/\bdiesel\b|\bnafta\b|tdi|tdci|tddi|hdi|dci|jtdm|ecoblue|duratorq|cdti|crdi/.test(t))
    return "diesel";
  if (/\blpg\b|liquefied petroleum/.test(t)) return "lpg";
  if (/\bcng\b|natural gas/.test(t)) return "cng";
  if (/gasoline|petrol|benzin|benzín|flex/.test(t)) return "petrol";
  return undefined;
}

export function parseDrive(raw?: string, blob = ""): Drive {
  const t = `${raw ?? ""} ${blob}`.toLowerCase();
  if (/\b(awd|4wd|4x4|4matic|quattro|xdrive|4motion|all-?wheel|q4)\b/.test(t)) return "awd";
  if (/\b(rwd|rear-?wheel|zadni|zadní)\b/.test(t)) return "rwd";
  return "fwd";
}

export function inferFuel(d: VinDecode, localVan?: boolean): Fuel {
  const blob = `${d.engine ?? ""} ${d.model ?? ""} ${d.body ?? ""} ${d.fuel ?? ""}`;
  const parsed = parseFuel(d.fuel, blob);
  const euVan = localVan || isEuVan(d);
  if (parsed === "petrol" && euVan) {
    const eng = (d.engine ?? "").toLowerCase();
    if (/ecoboost|gdi|ti-vct|cyclone|petrol|gasoline 3/.test(eng)) return "petrol";
    return "diesel";
  }
  if (parsed) return parsed;
  if (euVan) return "diesel";
  return "petrol";
}

function isEuVan(d: VinDecode): boolean {
  const vin = (d.vin ?? "").toUpperCase();
  const northAmerica = /^[1-5]/.test(vin);
  if (northAmerica) return false;
  const hint = wmiHint(vin);
  if (hint?.van) return true;
  return /\b(transit|sprinter|crafter|ducato|boxer|jumper|master|trafic|daily|transporter|caddy|vito|movano|tourneo)\b/i.test(
    `${d.model ?? ""} ${d.body ?? ""}`,
  );
}

export function mergeVinDecode(vin: string, nhtsa: Record<string, string> | null): VinDecode {
  const u = vin.toUpperCase().replace(/\s/g, "");
  const local = decodeVinLocal(u);
  if (!nhtsa) return local;
  const pick = (k: string) => nhtsaPick(nhtsa, k);
  const trust = nhtsaTrust(pick("ErrorCode"));
  const make = trust === "none" ? undefined : canonicalBrand(pick("Make"));
  const nhtsaModel = trust === "full" ? cleanModel(pick("Model")) : undefined;
  const nhtsaYear = trust === "full" && pick("ModelYear") ? Number(pick("ModelYear")) : undefined;
  const localYear = local.year;
  let year = nhtsaYear ?? localYear;
  if (localYear && nhtsaYear && Math.abs(nhtsaYear - localYear) >= 8) year = localYear;

  const disp =
    parseDisplacement(pick("DisplacementL")) ?? parseDisplacement(pick("DisplacementCC"));
  const engine =
    pick("EngineModel") ??
    ([pick("EngineCylinders") ? `${pick("EngineCylinders")} válc.` : null, pick("EngineConfiguration")]
      .filter(Boolean)
      .join(" ") ||
      undefined);

  const raw: Record<string, string> = {};
  for (const [k, v] of Object.entries(nhtsa)) {
    if (v && v !== "Not Applicable" && v !== "") raw[k] = v;
  }

  return {
    vin: u,
    brand: make ?? local.brand,
    model: nhtsaModel ?? local.model,
    year,
    displacement: disp,
    fuel: pick("FuelTypePrimary"),
    engine,
    drive: pick("DriveType"),
    plant: pick("PlantCity") ?? pick("PlantCountry"),
    body: pick("BodyClass") ?? pick("VehicleType") ?? pick("Series"),
    raw,
  };
}

function engineCodes(engine?: string): string[] {
  if (!engine) return [];
  const codes = engine.match(/\b[A-Z]{2,5}\d{0,3}[A-Z]{0,2}\b/g) ?? [];
  return codes.filter((c) => c.length >= 3 && c.length <= 8 && c !== "FORD" && c !== "DIESEL").slice(0, 3);
}

export function vehicleFromDecode(d: VinDecode): Vehicle {
  const brand = canonicalBrand(d.brand) ?? d.brand ?? "Neznámá značka";
  const model = d.model?.trim() || "model z VIN";
  const van = isEuVan(d);
  const fuel = inferFuel(d, van);
  const disp = parseDisplacement(d.displacement);
  const year = d.year ?? null;
  const codes = engineCodes(d.engine);
  const variant = [disp ? `${disp} l` : null, d.engine, d.body].filter(Boolean).join(" ").trim();
  return {
    id: `vin-${d.vin}`,
    brand,
    model,
    generation: "",
    variant: variant || (van ? "užitkový" : ""),
    codes,
    yearFrom: year,
    yearTo: year,
    fuel,
    drive: parseDrive(d.drive, `${d.model ?? ""} ${d.body ?? ""} ${d.engine ?? ""}`),
    powerKw: null,
    displacement: disp ?? null,
    vin: d.vin,
  };
}

/** Pick the catalogue row when VIN decode is specific enough; otherwise a synthetic vehicle. */
export function resolveVinVehicle(d: VinDecode): { vehicle: Vehicle; via: "db" | "vin" } {
  const brand = canonicalBrand(d.brand) ?? d.brand;
  const model = d.model;
  const fuel = inferFuel(d);
  const hits = matchVinToVehicle({
    brand,
    model,
    year: d.year,
    engine: d.engine,
    fuel,
    displacement: d.displacement,
    variant: `${d.body ?? ""} ${d.engine ?? ""}`,
  });
  if (hits[0] && hits[0].score >= 28) {
    const want = model ? normalizeText(model) : "";
    const got = normalizeText(hits[0].v.model);
    const exact = !want || got === want;
    if (exact || hits[0].score >= 46) {
      return { vehicle: { ...hits[0].v, vin: d.vin }, via: "db" };
    }
  }
  return { vehicle: vehicleFromDecode(d), via: "vin" };
}
