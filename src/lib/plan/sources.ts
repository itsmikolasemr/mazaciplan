import { canonicalBrand } from "./brands.ts";
import type { SourceLink, Vehicle } from "./types.ts";
import { vehicleLabel } from "./vehicles.ts";

function q(s: string): string {
  return encodeURIComponent(s);
}

export function sourceLinks(v: Vehicle): SourceLink[] {
  const code = v.codes[0] ?? "";
  const who = `${v.brand} ${v.model} ${v.variant}`.trim();
  const label = vehicleLabel(v);
  return [
    {
      id: "repxpert",
      nazev: "REPXPERT",
      popis: "Schaeffler katalog, VIN / kód motoru, servisní postupy",
      url: `https://www.repxpert.com/cs-cz`,
    },
    {
      id: "partslink",
      nazev: "PartsLink24",
      popis: "Originální díly podle VIN (VW, Audi, Škoda, Seat, BMW, MB…)",
      url: "https://www.partslink24.com/",
    },
    {
      id: "schaeffler",
      nazev: "Schaeffler katalog",
      popis: "Ložiska, spojky, rozvody, filtry",
      url: "https://vehiclelifetimesolutions.schaeffler.com/en/catalog/auto-parts",
    },
    {
      id: "mann",
      nazev: "MANN-FILTER",
      popis: code ? `Filtry pro kód ${code}` : "Olejové, vzduchové, kabinové, palivové",
      url: `https://catalog.mann-filter.com/EU/cze/vehicle`,
    },
    {
      id: "liqui",
      nazev: "Liqui Moly olejový průvodce",
      popis: "Oficiální mazací plán výrobce olejů",
      url: "https://www.liqui-moly.com/cz/cz/service/oil-guide.html",
    },
    {
      id: "total",
      nazev: "TotalEnergies Lubadvisor",
      popis: "Mazací plán Total / Elf",
      url: "https://totalenergies.cz/lubadvisor",
    },
    {
      id: "hart",
      nazev: "HART e-sortiment",
      popis: "Oleje a chemie HART",
      url: "https://www.hartphp.com.pl/cz",
    },
    {
      id: "autodoc",
      nazev: "Autodoc",
      popis: `Díly: ${who}`,
      url: `https://www.autodoc.cz/search?keyword=${q(code || label)}`,
    },
  ];
}

export const VIN_RE = /\b([A-HJ-NPR-Z0-9]{17})\b/i;

export function extractVin(text: string): string | null {
  const m = text.toUpperCase().match(VIN_RE);
  return m ? m[1] : null;
}

type WmiHint = { brand: string; model?: string; van?: boolean };

/** European + common world WMI → brand (and van model when unambiguous). */
export const WMI_HINT: Record<string, WmiHint> = {
  TMB: { brand: "Škoda" },
  TMP: { brand: "Škoda" },
  TM9: { brand: "Škoda" },
  WVW: { brand: "VW" },
  WVG: { brand: "VW" },
  WV1: { brand: "VW", model: "Transporter", van: true },
  WV2: { brand: "VW", model: "Caddy", van: true },
  WV3: { brand: "VW", van: true },
  AAW: { brand: "VW" },
  XW8: { brand: "VW" },
  "3VW": { brand: "VW" },
  "1VW": { brand: "VW" },
  WAU: { brand: "Audi" },
  WAP: { brand: "Audi" },
  TRU: { brand: "Audi" },
  WUA: { brand: "Audi" },
  VSS: { brand: "Seat" },
  WBA: { brand: "BMW" },
  WBS: { brand: "BMW" },
  WBY: { brand: "BMW" },
  WBW: { brand: "BMW" },
  WMX: { brand: "BMW" },
  WDD: { brand: "Mercedes" },
  WDF: { brand: "Mercedes", model: "Sprinter", van: true },
  WDC: { brand: "Mercedes" },
  WDB: { brand: "Mercedes" },
  W1K: { brand: "Mercedes" },
  W1N: { brand: "Mercedes" },
  W1V: { brand: "Mercedes", model: "Sprinter", van: true },
  WD3: { brand: "Mercedes", van: true },
  WD4: { brand: "Mercedes", van: true },
  WF0: { brand: "Ford" },
  WF1: { brand: "Ford" },
  SFA: { brand: "Ford", model: "Transit", van: true },
  NM0: { brand: "Ford", model: "Transit", van: true },
  NM1: { brand: "Ford", model: "Transit", van: true },
  NLE: { brand: "Ford", van: true },
  VS6: { brand: "Ford" },
  "1FT": { brand: "Ford" },
  "1FB": { brand: "Ford", model: "Transit", van: true },
  "1FD": { brand: "Ford" },
  "1FA": { brand: "Ford" },
  "1FM": { brand: "Ford" },
  "2FM": { brand: "Ford" },
  "3FA": { brand: "Ford" },
  "3FT": { brand: "Ford" },
  W0L: { brand: "Opel" },
  W0V: { brand: "Opel" },
  VF3: { brand: "Peugeot" },
  VF7: { brand: "Citroën" },
  VR1: { brand: "DS" },
  VF1: { brand: "Renault" },
  VF6: { brand: "Renault", model: "Master", van: true },
  UU1: { brand: "Dacia" },
  VF8: { brand: "Matra" },
  ZFA: { brand: "Fiat" },
  ZAR: { brand: "Alfa Romeo" },
  ZLA: { brand: "Lancia" },
  ZFF: { brand: "Ferrari" },
  ZHW: { brand: "Lamborghini" },
  ZCF: { brand: "Iveco", model: "Daily", van: true },
  SUF: { brand: "Fiat", van: true },
  SAL: { brand: "Land Rover" },
  SAJ: { brand: "Jaguar" },
  YV1: { brand: "Volvo" },
  YV4: { brand: "Volvo" },
  JHM: { brand: "Honda" },
  SHH: { brand: "Honda" },
  NMT: { brand: "Toyota" },
  SB1: { brand: "Toyota" },
  JT1: { brand: "Toyota" },
  JT2: { brand: "Toyota" },
  JT3: { brand: "Toyota" },
  JT8: { brand: "Lexus" },
  JTD: { brand: "Toyota" },
  JTE: { brand: "Toyota" },
  JTH: { brand: "Lexus" },
  KMH: { brand: "Hyundai" },
  TMA: { brand: "Hyundai" },
  U5Y: { brand: "Kia" },
  U6Y: { brand: "Kia" },
  KNA: { brand: "Kia" },
  KNM: { brand: "Renault" },
  SJN: { brand: "Nissan" },
  VNV: { brand: "Nissan" },
  JMZ: { brand: "Mazda" },
  JM1: { brand: "Mazda" },
  WP0: { brand: "Porsche" },
  WP1: { brand: "Porsche" },
  ZAM: { brand: "Maserati" },
  SCB: { brand: "Bentley" },
  SCA: { brand: "Rolls-Royce" },
  VF9: { brand: "Bugatti" },
  "5YJ": { brand: "Tesla" },
  "7SA": { brand: "Tesla" },
  LRW: { brand: "Tesla" },
  XP7: { brand: "Tesla" },
  WME: { brand: "Smart" },
  WMI: { brand: "Mini" },
  WMW: { brand: "Mini" },
  WMZ: { brand: "Mini" },
  "1G1": { brand: "Chevrolet" },
  KL1: { brand: "Chevrolet" },
  "1C4": { brand: "Jeep" },
  "1C6": { brand: "RAM" },
  "2C4": { brand: "Chrysler" },
  LGX: { brand: "BYD" },
  LC0: { brand: "BYD" },
  LSJ: { brand: "MG" },
  L6T: { brand: "Geely" },
  L6W: { brand: "Lynk & Co" },
  LRD: { brand: "GWM" },
  LVG: { brand: "Dongfeng" },
  LZW: { brand: "SAIC" },
  TSM: { brand: "Suzuki" },
  JSA: { brand: "Suzuki" },
  JA3: { brand: "Mitsubishi" },
  MM0: { brand: "Mazda" },
  PN1: { brand: "Hyundai" },
  MAL: { brand: "Hyundai" },
  XTA: { brand: "Lada" },
  TSK: { brand: "Suzuki" },
  WMA: { brand: "MAN", van: true },
  WMB: { brand: "MAN", van: true },
};

/** @deprecated use WMI_HINT — kept for callers that only need the brand string */
export const WMI_BRAND: Record<string, string> = Object.fromEntries(
  Object.entries(WMI_HINT).map(([k, v]) => [k, v.brand]),
);

export function wmiHint(vin: string): WmiHint | undefined {
  const u = vin.toUpperCase();
  return WMI_HINT[u.slice(0, 3)] ?? WMI_HINT[u.slice(0, 2)];
}

export function brandFromVin(vin: string): string | undefined {
  return canonicalBrand(wmiHint(vin)?.brand);
}

export function yearFromVin(vin: string): number | undefined {
  const c = vin.toUpperCase()[9];
  const map = "ABCDEFGHJKLMNPRSTVWXY123456789";
  // 2010=A … 2019=K, 2020=L … 2029=X, 2030=Y; 1–9 = 2001–2009 (30y cycle).
  const idx = map.indexOf(c);
  if (idx < 0) return undefined;
  if (idx <= 20) return 2010 + idx;
  return 2001 + (idx - 21);
}
