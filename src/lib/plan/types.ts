export type Fuel =
  | "petrol"
  | "diesel"
  | "hybrid"
  | "phev"
  | "electric"
  | "lpg"
  | "cng";

export type Drive = "fwd" | "rwd" | "awd";

export type Vehicle = {
  id: string;
  brand: string;
  model: string;
  generation: string;
  variant: string;
  codes: string[];
  yearFrom: number | null;
  yearTo: number | null;
  fuel: Fuel;
  drive: Drive;
  powerKw: number | null;
  displacement: string | null;
  vin?: string;
};

export type ProductAlt = {
  brand: string;
  product: string;
  kod_hart?: string | null;
};

export type FilterRef = {
  kind: "olejovy" | "vzduchovy" | "kabiny" | "palivovy" | "pepy";
  nazev: string;
  oe: string[];
  aftermarket: { brand: string; nr: string }[];
};

export type PlanItem = {
  nazev: string;
  objem: string;
  viskozita?: string;
  interval_vymeny?: string;
  specifikace: string[];
  alternativy: ProductAlt[];
  filtry?: FilterRef[];
  poznamka?: string;
};

export type PlanSection = {
  id: string;
  nazev: string;
  polozky: PlanItem[];
};

export type PlanVehicle = {
  znacka: string;
  model: string;
  generace: string;
  rok: string;
  kod_motoru: string;
  kod_prevodovky: string;
  vykon: string;
  objem_motoru: string;
  pohon: string;
  palivo: string;
};

export type SourceLink = {
  id: string;
  nazev: string;
  popis: string;
  url: string;
};

export type LubricationPlan = {
  vozidlo: PlanVehicle;
  poznamka_identifikace: string;
  familyId: string;
  familyName: string;
  confidence: "high" | "medium" | "low";
  source: "db" | "vin" | "heuristic" | "ai";
  sekce: PlanSection[];
  filtry: FilterRef[];
  zdroje: SourceLink[];
  technicke_poznamky: string[];
};

export type VinDecode = {
  vin: string;
  brand?: string;
  model?: string;
  year?: number;
  displacement?: string;
  fuel?: string;
  engine?: string;
  drive?: string;
  plant?: string;
  body?: string;
  raw: Record<string, string>;
};
