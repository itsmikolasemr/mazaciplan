import { normalizeText } from "../utils.ts";

/** NHTSA / WMI / colloquial names → catalogue brand. */
const ALIASES: Record<string, string> = {
  ford: "Ford",
  "ford otosan": "Ford",
  "ford otomotiv sanayi": "Ford",
  "ford motor": "Ford",
  "ford motor company": "Ford",
  "ford werke": "Ford",
  "ford werke ag": "Ford",
  volkswagen: "VW",
  "volkswagen ag": "VW",
  "volkswagen commercial": "VW",
  "volkswagen nutzfahrzeuge": "VW",
  vw: "VW",
  skoda: "Škoda",
  "skoda auto": "Škoda",
  "škoda": "Škoda",
  audi: "Audi",
  "audi ag": "Audi",
  seat: "Seat",
  cupra: "Cupra",
  bmw: "BMW",
  "bmw ag": "BMW",
  mini: "Mini",
  "mini cooper": "Mini",
  mercedes: "Mercedes",
  "mercedes benz": "Mercedes",
  "mercedesbenz": "Mercedes",
  maybach: "Mercedes",
  smart: "Smart",
  opel: "Opel",
  vauxhall: "Opel",
  peugeot: "Peugeot",
  citroen: "Citroën",
  "citroën": "Citroën",
  ds: "DS",
  "ds automobiles": "DS",
  renault: "Renault",
  "renault group": "Renault",
  dacia: "Dacia",
  nissan: "Nissan",
  mitsubishi: "Mitsubishi",
  alpine: "Alpine",
  fiat: "Fiat",
  abarth: "Abarth",
  "alfa romeo": "Alfa Romeo",
  lancia: "Lancia",
  chrysler: "Chrysler",
  dodge: "Dodge",
  jeep: "Jeep",
  maserati: "Maserati",
  ferrari: "Ferrari",
  lamborghini: "Lamborghini",
  toyota: "Toyota",
  lexus: "Lexus",
  honda: "Honda",
  acura: "Acura",
  hyundai: "Hyundai",
  kia: "Kia",
  genesis: "Genesis",
  volvo: "Volvo",
  polestar: "Polestar",
  mazda: "Mazda",
  porsche: "Porsche",
  "land rover": "Land Rover",
  "range rover": "Land Rover",
  jaguar: "Jaguar",
  chevrolet: "Chevrolet",
  gm: "Chevrolet",
  "general motors": "Chevrolet",
  cadillac: "Cadillac",
  tesla: "Tesla",
  suzuki: "Suzuki",
  subaru: "Subaru",
  bentley: "Bentley",
  "rolls royce": "Rolls-Royce",
  "rolls-royce": "Rolls-Royce",
  iveco: "Iveco",
  man: "MAN",
  isuzu: "Isuzu",
  mg: "MG",
  byd: "BYD",
  geely: "Geely",
  "lynk co": "Lynk & Co",
  "lynk & co": "Lynk & Co",
  gwm: "GWM",
  haval: "Haval",
  saic: "MG",
  maxus: "Maxus",
  ssangyong: "SsangYong",
  kgm: "KGM",
  infiniti: "Infiniti",
  ram: "RAM",
  lotus: "Lotus",
  mclaren: "McLaren",
  "aston martin": "Aston Martin",
  saab: "Saab",
  lada: "Lada",
  nio: "NIO",
  xpeng: "XPENG",
  zeekr: "Zeekr",
  voyah: "Voyah",
  leapmotor: "Leapmotor",
  vinfast: "VinFast",
  lucid: "Lucid",
  rivian: "Rivian",
  ineos: "Ineos",
  jaecoo: "Jaecoo",
  chery: "Chery",
  hummer: "Hummer",
};

export function canonicalBrand(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const n = normalizeText(raw)
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!n) return undefined;
  if (ALIASES[n]) return ALIASES[n];
  const stripped = n
    .replace(/\b(ag|spa|sa|sro|gmbh|ltd|llc|inc|co|company|motor|motors|automotive|automobiles|auto|group|werke)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped && ALIASES[stripped]) return ALIASES[stripped];
  return raw.trim();
}

export function brandIs(brand: string | undefined, names: Iterable<string>): boolean {
  const c = canonicalBrand(brand);
  if (!c) return false;
  for (const name of names) {
    if (c === name || c === canonicalBrand(name)) return true;
  }
  return false;
}
