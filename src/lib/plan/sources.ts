import type { SourceLink, Vehicle } from "./types";
import { vehicleLabel } from "./vehicles";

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

/** European WMI → brand, for instant VIN identification without network. */
export const WMI_BRAND: Record<string, string> = {
  TMB: "Škoda",
  TMP: "Škoda",
  TM9: "Škoda",
  WVW: "VW",
  WVG: "VW",
  WV1: "VW",
  WV2: "VW",
  WV3: "VW",
  AAW: "VW",
  WAU: "Audi",
  WAP: "Audi",
  TRU: "Audi",
  WUA: "Audi",
  VSS: "Seat",
  WBA: "BMW",
  WBS: "BMW",
  WBY: "BMW",
  WBW: "BMW",
  WMX: "BMW",
  WDD: "Mercedes",
  WDF: "Mercedes",
  WDC: "Mercedes",
  W1K: "Mercedes",
  W1N: "Mercedes",
  W1V: "Mercedes",
  WD4: "Mercedes",
  WF0: "Ford",
  SFA: "Ford",
  W0L: "Opel",
  W0V: "Opel",
  VF3: "Peugeot",
  VF7: "Citroën",
  VR1: "DS",
  VF1: "Renault",
  VF6: "Renault",
  UU1: "Dacia",
  VF8: "Matra",
  ZFA: "Fiat",
  ZAR: "Alfa Romeo",
  ZLA: "Lancia",
  ZFF: "Ferrari",
  ZHW: "Lamborghini",
  SAL: "Land Rover",
  SAJ: "Jaguar",
  YV1: "Volvo",
  YV4: "Volvo",
  JHM: "Honda",
  SHH: "Honda",
  NMT: "Toyota",
  SB1: "Toyota",
  JT1: "Toyota",
  JT2: "Toyota",
  JT3: "Toyota",
  JT8: "Lexus",
  JTD: "Toyota",
  JTE: "Toyota",
  JTH: "Lexus",
  KMH: "Hyundai",
  TMA: "Hyundai",
  U5Y: "Kia",
  U6Y: "Kia",
  KNA: "Kia",
  KNM: "Renault Samsung",
  SJN: "Nissan",
  VNV: "Nissan",
  JMZ: "Mazda",
  JM1: "Mazda",
  WP0: "Porsche",
  WP1: "Porsche",
  ZAM: "Maserati",
  SCB: "Bentley",
  SCA: "Rolls-Royce",
  VF9: "Bugatti",
  "5YJ": "Tesla",
  "7SA": "Tesla",
  LRW: "Tesla",
  XP7: "Tesla",
  WME: "Smart",
  WMI: "Mini",
  WMW: "Mini",
  WMZ: "Mini",
  "1G1": "Chevrolet",
  KL1: "Chevrolet",
  "1C4": "Jeep",
  "1C6": "RAM",
  "2C4": "Chrysler",
  "3VW": "VW",
  "1VW": "VW",
  LGX: "BYD",
  LC0: "BYD",
  LSJ: "MG",
  L6T: "Geely",
  L6W: "Lynk & Co",
  LRD: "GWM",
  LVG: "Dongfeng",
  LZW: "SAIC",
  NLE: "Ford Otosan",
  TSM: "Suzuki",
  JSA: "Suzuki",
  JA3: "Mitsubishi",
  MM0: "Mazda Thailand",
  PN1: "Hyundai Indonesia",
  MAL: "Hyundai India",
  XW8: "VW",
  XTA: "Lada",
  SUF: "Fiat Poland",
  TSK: "Suzuki",
};

export function brandFromVin(vin: string): string | undefined {
  const u = vin.toUpperCase();
  return WMI_BRAND[u.slice(0, 3)] ?? WMI_BRAND[u.slice(0, 2)];
}

export function yearFromVin(vin: string): number | undefined {
  const c = vin.toUpperCase()[9];
  const map = "ABCDEFGHJKLMNPRSTVWXY123456789";
  // 2010=A … 2019=K, 2020=L … 2029=Y, then 1–9. Ambiguous pre-2010.
  const idx = map.indexOf(c);
  if (idx < 0) return undefined;
  if (idx < 20) return 2010 + idx; // A=2010 … Y=2029 (skip I,O,Q,U,Z)
  return 2001 + (idx - 20); // 1=2001 … — weak for 2031+
}
