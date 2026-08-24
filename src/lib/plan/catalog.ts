export type CatalogItem = { kod: string; nazev: string };

const KEY = "mazaci:catalog:v2";
const KEY_LEGACY = "mazaci:catalog";

export function loadCatalog(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as CatalogItem[];
    const legacy = localStorage.getItem(KEY_LEGACY);
    if (!legacy) return [];
    const items = legacy
      .split("\n")
      .map((line) => {
        const [kod, ...rest] = line.split("|");
        return { kod: (kod ?? "").trim(), nazev: rest.join("|").trim() };
      })
      .filter((x) => x.kod && x.nazev);
    saveCatalog(items);
    return items;
  } catch {
    return [];
  }
}

export function saveCatalog(items: CatalogItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function clearCatalog() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(KEY_LEGACY);
}

const OIL_HINTS = [
  "LIQ",
  "MOLY",
  "TOT",
  "SHELL",
  "RAV",
  "FEB",
  "MOBIL",
  "ELF",
  "MOTUL",
  "VAG",
  "BMW",
  "FORD",
  "GM",
  "OPEL",
  "HART",
  "OLEJ",
  "OIL",
  "ATF",
  "DOT",
  "G12",
  "G13",
  "CHLAD",
];

export function parseCatalogRows(rows: unknown[][]): CatalogItem[] {
  const out: CatalogItem[] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 2) continue;
    const kod = String(row[0] ?? "").trim();
    const nazev = String(row[1] ?? "").trim();
    if (!kod || !nazev || kod.length < 2) continue;
    const upper = nazev.toUpperCase();
    if (i === 0 && /kod|code|nazev|name|towar/i.test(kod + nazev)) continue;
    if (!OIL_HINTS.some((h) => upper.includes(h))) continue;
    out.push({ kod, nazev });
  }
  return out;
}

export function mergeCatalog(existing: CatalogItem[], incoming: CatalogItem[]): CatalogItem[] {
  const map = new Map<string, CatalogItem>();
  for (const x of [...existing, ...incoming]) {
    map.set(x.kod, x);
  }
  return [...map.values()];
}
