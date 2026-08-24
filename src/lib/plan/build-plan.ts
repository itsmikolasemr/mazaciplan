import { formatYears } from "../utils.ts";
import { detectFamily, familySpec } from "./families.ts";
import { brakeProducts, coolantProducts, gearOils, oilsForSpec } from "./products.ts";
import { sourceLinks } from "./sources.ts";
import type { FilterRef, LubricationPlan, PlanItem, Vehicle } from "./types.ts";
import { vehicleLabel } from "./vehicles.ts";

function driveLabel(d: Vehicle["drive"]): string {
  if (d === "awd") return "4×4 / AWD";
  if (d === "rwd") return "zadní";
  return "přední";
}

function fuelLabel(f: Vehicle["fuel"]): string {
  const map = {
    petrol: "benzín",
    diesel: "nafta",
    hybrid: "hybrid",
    phev: "plug-in hybrid",
    electric: "elektromobil",
    lpg: "LPG",
    cng: "CNG",
  };
  return map[f];
}

function volumeStr(l: number): string {
  return `${l.toFixed(1).replace(".", ",")} l`;
}

export function buildPlan(
  v: Vehicle,
  opts?: { catalog?: { kod: string; nazev: string }[]; source?: LubricationPlan["source"] },
): LubricationPlan {
  const det = detectFamily(v);
  const fam = familySpec(det.id);
  const years = formatYears(v.yearFrom, v.yearTo);
  const oils = matchCatalog(oilsForSpec(fam.oilKey, fam.viscosity), opts?.catalog);
  const awd =
    v.drive === "awd" ||
    /\b(q4|4x4|quattro|xdrive|4matic|4motion|awd|allrad)\b/i.test(
      `${v.variant} ${v.model} ${v.generation}`,
    );

  const sekce: LubricationPlan["sekce"] = [];

  if (fam.id === "ev") {
    sekce.push({
      id: "reduktor",
      nazev: "Reduktor / e-axle",
      polozky: [
        {
          nazev: "Olej reduktoru",
          objem: volumeStr(fam.volumeL),
          viskozita: fam.viscosity,
          interval_vymeny: fam.interval,
          specifikace: fam.specs,
          alternativy: matchCatalog(gearOils("ev"), opts?.catalog),
        },
      ],
    });
  } else {
    const motorItem: PlanItem = {
      nazev: "Motorový olej",
      objem: volumeStr(oilVolumeL(v, fam)),
      viskozita: fam.viscosity,
      interval_vymeny: fam.interval,
      specifikace: fam.specs,
      alternativy: oils,
      poznamka: "Objem je orientační včetně filtru. Vždy kontrolujte hladinu na měrce po výměně.",
    };
    sekce.push({ id: "motor", nazev: "Motor", polozky: [motorItem] });

    const transKind = fam.trans === "ev" ? "at" : fam.trans;
    sekce.push({
      id: "prevodovka",
      nazev: "Převodovka",
      polozky: [
        {
          nazev:
            transKind === "dsg"
              ? "Olej DSG / DCT"
              : transKind === "at"
                ? "ATF automat"
                : transKind === "cvt"
                  ? "CVT / e-CVT fluid"
                  : "Olej manuální převodovky",
          objem: fam.transL,
          interval_vymeny:
            transKind === "mt"
              ? "60–90 tis. km / 6 let (dle výrobce)"
              : transKind === "dsg"
                ? "60 tis. km / 4 roky (mokrá DSG); DQ200 dle stavu mechatroniky"
                : "60–80 tis. km / 4–6 let",
          specifikace: [],
          alternativy: matchCatalog(gearOils(transKind), opts?.catalog),
        },
      ],
    });

    if (awd) {
      sekce.push({
        id: "diferencial",
        nazev: "Diferenciály / 4×4",
        polozky: [
          {
            nazev: "Haldex / spojka 4×4",
            objem: "0,7–0,9 l",
            interval_vymeny: "30–60 tis. km (Haldex filtr vždy s olejem)",
            specifikace: ["G 060 175 A2 / OEM Haldex"],
            alternativy: matchCatalog(gearOils("haldex"), opts?.catalog),
          },
          {
            nazev: "Olej diferenciálu",
            objem: "0,8–1,6 l",
            interval_vymeny: "60–100 tis. km",
            specifikace: ["GL-5 75W-140 / 75W-90 dle nápravy"],
            alternativy: matchCatalog(gearOils("diff"), opts?.catalog),
          },
        ],
      });
    }
  }

  sekce.push({
    id: "chlazeni",
    nazev: "Chladicí systém",
    polozky: [
      {
        nazev: fam.id === "ev" ? "Chladicí kapalina baterie / inverter" : "Chladicí kapalina",
        objem: volumeStr(fam.coolantL),
        interval_vymeny: fam.id === "ev" ? "dle výrobce, 5–8 let / 150 tis. km" : "5 let / 150–250 tis. km",
        specifikace: [coolantSpecName(fam.coolant)],
        alternativy: matchCatalog(coolantProducts(fam.coolant), opts?.catalog),
      },
    ],
  });

  sekce.push({
    id: "brzdy",
    nazev: "Brzdová kapalina",
    polozky: [
      {
        nazev: "DOT 4 LV",
        objem: "0,5–1,0 l",
        interval_vymeny: fam.id === "ev" ? "každé 1–2 roky (rekuperace)" : "každé 2 roky",
        specifikace: ["DOT 4", "ISO 4925 Class 6", "VW 501.14"],
        alternativy: matchCatalog(brakeProducts(), opts?.catalog),
      },
    ],
  });

  const filtry: FilterRef[] = fam.filters.filter((f) => f.kind !== "palivovy" || v.fuel === "diesel");

  const notes = [
    ...fam.notes,
    "Údaje vycházejí z norem výrobců (VW/Audi, BMW, MB, PSA, Ford, Toyota…) a běžných objemů dané motorové řady.",
    "Před nalitím zkontrolujte víčko oleje a servisní plán vozidla. LongLife vs. pevný interval mění viskozitu.",
    "HART kódy se doplní automaticky, pokud nahrajete katalog e-Store.",
  ];
  if (det.confidence !== "high") {
    notes.unshift(
      "Motorová řada je odvozena z značky, paliva a roku — ověřte kód motoru na štítku / ve VIN.",
    );
  }
  if (v.vin) {
    notes.unshift(`Identifikace z VIN ${v.vin}. Pokud nesedí motorizace, zvolte ji v databázi.`);
  }

  return {
    vozidlo: {
      znacka: v.brand,
      model: v.model,
      generace: v.generation,
      rok: years,
      kod_motoru: v.codes.join(", "),
      kod_prevodovky: "",
      vykon: v.powerKw ? `${v.powerKw} kW` : "",
      objem_motoru: v.displacement ? `${v.displacement} l` : "",
      pohon: driveLabel(awd ? "awd" : v.drive),
      palivo: fuelLabel(v.fuel),
    },
    poznamka_identifikace: vehicleLabel(v),
    familyId: fam.id,
    familyName: fam.name,
    confidence: det.confidence,
    source: opts?.source ?? "db",
    sekce,
    filtry,
    zdroje: sourceLinks(v),
    technicke_poznamky: notes,
  };
}

function coolantSpecName(id: string): string {
  const map: Record<string, string> = {
    G12: "VW TL 774-D/F G12+",
    G12plusplus: "VW TL 774-G G12++",
    G13: "VW TL 774-J G13",
    G12evo: "VW TL 774-L G12 evo",
    G48: "BMW LC-18 / G48",
    MB325: "MB 325.0 / 325.6",
    PSA: "PSA / orange silicate-free",
    Fiat: "Fiat Paraflu UP / 9.55523",
    Toyota: "Toyota Super Long Life (pink)",
    EV: "EV battery coolant (low-conductivity)",
  };
  return map[id] ?? id;
}

function matchCatalog(
  alts: { brand: string; product: string; kod_hart?: string | null }[],
  catalog?: { kod: string; nazev: string }[],
) {
  if (!catalog?.length) return alts;
  return alts.map((a) => {
    const hit = catalog.find((c) => fuzzy(c.nazev, a.brand, a.product));
    return hit ? { ...a, kod_hart: hit.kod, product: hit.nazev } : a;
  });
}

function fuzzy(name: string, brand: string, product: string): boolean {
  const n = name.toUpperCase();
  const b = brand.toUpperCase();
  if (!n.includes(b) && !(b === "HART" && n.includes("HART"))) return false;
  const visc = product.match(/\dW-\d{2}/i);
  if (visc && !n.includes(visc[0].toUpperCase())) return false;
  return true;
}

export function syntheticVehicle(opts: {
  brand: string;
  model: string;
  year?: number;
  query?: string;
  vin?: string;
  fuel?: Vehicle["fuel"];
  displacement?: string | null;
  drive?: Vehicle["drive"];
  codes?: string[];
  variant?: string;
}): Vehicle {
  const q = `${opts.brand} ${opts.model} ${opts.query ?? ""} ${opts.variant ?? ""}`.toLowerCase();
  let fuel: Vehicle["fuel"] = opts.fuel ?? "petrol";
  if (!opts.fuel) {
    if (/(elektromobil|electric|\bev\b|e-tron|id\.|eq[abcse]|ioniq|model [sxy3])/.test(q))
      fuel = "electric";
    else if (/phev|plug-in|e-hybrid/.test(q)) fuel = "phev";
    else if (/hybrid/.test(q)) fuel = "hybrid";
    else if (/tdi|diesel|dci|hdi|cdti|crdi|cddi|ecoblue|duratorq|jtdm|tdci/.test(q)) fuel = "diesel";
  }
  const dispMatch = (opts.displacement ?? opts.query ?? "").replace(",", ".").match(/(\d+(?:\.\d+)?)\s*(?:l\b)?/i);
  const displacement =
    opts.displacement ??
    (dispMatch && Number(dispMatch[1]) > 0.5 && Number(dispMatch[1]) < 8 ? Number(dispMatch[1]).toFixed(1) : null);
  return {
    id: `syn-${opts.brand}-${opts.model}`.toLowerCase(),
    brand: opts.brand,
    model: opts.model,
    generation: "",
    variant: opts.variant ?? opts.query ?? "",
    codes: (opts.codes ?? []).filter((c) => c.length <= 10),
    yearFrom: opts.year ?? null,
    yearTo: opts.year ?? null,
    fuel,
    drive: opts.drive ?? (/4x4|quattro|xdrive|4matic|4motion|awd/.test(q) ? "awd" : "fwd"),
    powerKw: null,
    displacement,
    vin: opts.vin,
  };
}

function oilVolumeL(v: Vehicle, fam: { id: string; volumeL: number }): number {
  const blob = `${v.model} ${v.variant} ${v.generation}`.toLowerCase();
  const disp = parseFloat(v.displacement ?? "0") || 0;
  if (fam.id === "ford-ecoblue") {
    const bigVan = /ranger/.test(blob) || (/transit|tourneo/.test(blob) && !/connect/.test(blob));
    if (bigVan) return disp >= 2.8 ? 10.0 : 6.4;
    if (/connect/.test(blob)) return disp > 0 && disp <= 1.6 ? 5.0 : 5.5;
    if (disp > 0 && disp <= 1.6) return 5.0;
    return 5.7;
  }
  if (fam.id === "ford-duratorq") return disp >= 2.3 ? 7.0 : 6.2;
  return fam.volumeL;
}
