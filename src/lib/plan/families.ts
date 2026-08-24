import { normalizeText } from "../utils.ts";
import { brandIs, canonicalBrand } from "./brands.ts";
import type { FilterRef, Vehicle } from "./types.ts";

export type FamilyId =
  | "ev"
  | "vag-ea189"
  | "vag-ea288"
  | "vag-ea288evo"
  | "vag-pd"
  | "vag-ea211"
  | "vag-ea211evo"
  | "vag-ea888"
  | "vag-mpi"
  | "vag-vr6"
  | "bmw-n47"
  | "bmw-b47"
  | "bmw-n57"
  | "bmw-b48"
  | "bmw-n20"
  | "bmw-n55"
  | "bmw-b58"
  | "bmw-n43"
  | "mb-om651"
  | "mb-om654"
  | "mb-m270"
  | "mb-m274"
  | "mb-m264"
  | "mb-m254"
  | "mb-m282"
  | "ford-ecoboost10"
  | "ford-ecoblue"
  | "ford-duratorq"
  | "ford-duratec"
  | "psa-dv5"
  | "psa-dv6"
  | "psa-puretech"
  | "psa-ep6"
  | "fca-gme22"
  | "fca-gme20"
  | "fca-jtdm13"
  | "fca-jtdm16"
  | "fca-690t"
  | "fca-firefly"
  | "fca-tjet"
  | "ren-k9k"
  | "ren-h5ht"
  | "ren-hybrid"
  | "toyota-2zr"
  | "toyota-m20"
  | "toyota-d4d"
  | "hyundai-gdi"
  | "hyundai-crdi"
  | "volvo-drivee"
  | "mazda-sky"
  | "honda-ehev"
  | "gm-dexos"
  | "generic-petrol"
  | "generic-diesel"
  | "generic-hybrid";

export type FamilySpec = {
  id: FamilyId;
  name: string;
  oilKey: string;
  viscosity: string;
  specs: string[];
  volumeL: number;
  interval: string;
  coolant: string;
  coolantL: number;
  trans: "mt" | "at" | "dsg" | "cvt" | "ev";
  transL: string;
  filters: FilterRef[];
  notes: string[];
};

const F: Record<FamilyId, Omit<FamilySpec, "id">> = {
  ev: {
    name: "Elektromobil",
    oilKey: "EV-REDUCER",
    viscosity: "75W",
    specs: ["reduktor / e-axle fluid"],
    volumeL: 0.9,
    interval: "dle výrobce, často lifetime / 150–180 tis. km",
    coolant: "EV",
    coolantL: 8,
    trans: "ev",
    transL: "0,7–1,5 l",
    filters: [
      cabin("kabinový / HEPA"),
    ],
    notes: [
      "Nemá motorový olej. Kapaliny: reduktor, chlazení baterie/inverteru, brzdy.",
      "Brzdová kapalina se mění častěji kvůli rekuperaci (méně mechanického brzdění).",
    ],
  },
  "vag-ea189": {
    name: "VAG EA189 TDI",
    oilKey: "504/507",
    viscosity: "5W-30",
    specs: ["VW 507.00", "ACEA C3"],
    volumeL: 4.3,
    interval: "LongLife 15–30 tis. km / 2 roky (podle WIV)",
    coolant: "G13",
    coolantL: 8,
    trans: "dsg",
    transL: "DSG 5–7 l / manuál 1,9–2,3 l",
    filters: [
      oil("03L 115 562 / 03L 115 562 A", [["Mann", "HU 7008/2 z"], ["Mahle", "OX 388D"], ["Bosch", "F026407013"]]),
      air("1K0 129 620"),
      cabin("1K0 819 644"),
      fuel("3C0 127 401 F"),
    ],
    notes: ["Pozor na rozvody a dual-mass setrvačník u EA189. Olej výhradně 507.00."],
  },
  "vag-ea288": {
    name: "VAG EA288 TDI",
    oilKey: "504/507",
    viscosity: "5W-30",
    specs: ["VW 507.00", "ACEA C3"],
    volumeL: 4.7,
    interval: "LongLife 15–30 tis. km / 2 roky",
    coolant: "G13",
    coolantL: 8.5,
    trans: "dsg",
    transL: "DSG DQ250/DQ381 6–7,6 l / manuál 1,9–2,3 l",
    filters: [
      oil("03N 115 562 / 04L 115 562", [["Mann", "HU 816 x"], ["Mahle", "OX 1141D"], ["Bosch", "F026407177"]]),
      air("5Q0 129 620"),
      cabin("5Q0 819 644"),
      fuel("04L 127 177"),
    ],
    notes: ["AdBlue u Euro 6. Filtr pevných částic — jen Low SAPS 507.00."],
  },
  "vag-ea288evo": {
    name: "VAG EA288 evo TDI",
    oilKey: "504/507",
    viscosity: "5W-30",
    specs: ["VW 507.00", "ACEA C3"],
    volumeL: 5.5,
    interval: "LongLife 15–30 tis. km / 2 roky",
    coolant: "G12evo",
    coolantL: 9,
    trans: "dsg",
    transL: "DSG DQ381 7,6 l",
    filters: [
      oil("04L 115 562 D", [["Mann", "HU 816 x"], ["Mahle", "OX 1141D"]]),
      cabin("5Q0 819 644 A"),
    ],
    notes: ["Některé 2024+ motorizace (DXVA) mohou vyžadovat VW 508.00 0W-20 — ověřte v víčku oleje."],
  },
  "vag-pd": {
    name: "VAG PD TDI (Pumpe-Düse)",
    oilKey: "505.01",
    viscosity: "5W-40",
    specs: ["VW 505.01", "ACEA B4"],
    volumeL: 4.3,
    interval: "15 tis. km / 1 rok",
    coolant: "G12",
    coolantL: 6.5,
    trans: "mt",
    transL: "manuál 1,9–2,1 l",
    filters: [
      oil("038 115 561 B", [["Mann", "W 719/8"], ["Mahle", "OC 47"]]),
      fuel("1K0 127 401"),
    ],
    notes: ["PD jednotky vyžadují 505.01. Rozvody 90–120 tis. km."],
  },
  "vag-ea211": {
    name: "VAG EA211 TSI/MPI",
    oilKey: "502/505",
    viscosity: "5W-40",
    specs: ["VW 502.00", "VW 504.00", "ACEA A3/B4"],
    volumeL: 4.0,
    interval: "15 tis. km / 1 rok (nebo LL 30 tis. s 504.00)",
    coolant: "G13",
    coolantL: 5.6,
    trans: "dsg",
    transL: "DQ200 suchá — olej 1,7 l (mechatronika) / MQ200 1,9 l",
    filters: [
      oil("04E 115 561 H / 04C 115 561 B", [["Mann", "W 712/95"], ["Mahle", "OX 388D"], ["Bosch", "F026407225"]]),
      air("04C 129 620"),
      cabin("6R0 819 644"),
    ],
    notes: ["1.0/1.2/1.4 TSI — rozvodový řemen v oleji (1.0 TSI). 504.00 je vhodnější volba pro LL."],
  },
  "vag-ea211evo": {
    name: "VAG EA211 evo 1.5 TSI / 1.0 TSI evo",
    oilKey: "508/509",
    viscosity: "0W-20",
    specs: ["VW 508.00", "VW 509.00", "ACEA C5"],
    volumeL: 4.3,
    interval: "LongLife 15–30 tis. km / 2 roky",
    coolant: "G12evo",
    coolantL: 6.5,
    trans: "dsg",
    transL: "DQ200 / DQ381 dle výbavy",
    filters: [
      oil("04E 115 561 J", [["Mann", "HU 7025 z"], ["Mahle", "OX 388D"]]),
      cabin("5Q0 819 644"),
    ],
    notes: ["ACT odpojování válců. Pouze 0W-20 508.00 — 5W-30 507.00 sem nepatří."],
  },
  "vag-ea888": {
    name: "VAG EA888 TSI/TFSI",
    oilKey: "502/505",
    viscosity: "5W-40",
    specs: ["VW 502.00", "VW 504.00", "ACEA A3/B4"],
    volumeL: 5.7,
    interval: "15 tis. km / 1 rok (LL 30 tis. s 504.00)",
    coolant: "G13",
    coolantL: 8.5,
    trans: "dsg",
    transL: "DQ250 6,9 l / DQ381 7,6 l",
    filters: [
      oil("06L 115 562 B", [["Mann", "HU 7020 z"], ["Mahle", "OX 388D"], ["Bosch", "F026407177"]]),
      cabin("5Q0 819 644"),
    ],
    notes: ["Gen.3 timing chain — kontrola napínáku. Gen.3b / 2024+ některé 2.0 TSI vyžadují 508.00."],
  },
  "vag-mpi": {
    name: "VAG MPI / starší benzín",
    oilKey: "502/505",
    viscosity: "5W-40",
    specs: ["VW 502.00", "ACEA A3/B4"],
    volumeL: 3.6,
    interval: "15 tis. km / 1 rok",
    coolant: "G12",
    coolantL: 5.5,
    trans: "mt",
    transL: "1,9–2,1 l 75W-90",
    filters: [oil("06A 115 561 B", [["Mann", "W 719/5"], ["Mahle", "OC 47"]])],
    notes: [],
  },
  "vag-vr6": {
    name: "VAG VR6 / W8",
    oilKey: "502/505",
    viscosity: "5W-40",
    specs: ["VW 502.00"],
    volumeL: 6.5,
    interval: "15 tis. km / 1 rok",
    coolant: "G13",
    coolantL: 9,
    trans: "at",
    transL: "AT 6–9 l",
    filters: [oil("071 115 562", [["Mann", "HU 719/8 x"]])],
    notes: [],
  },
  "bmw-n47": {
    name: "BMW N47 2.0d",
    oilKey: "LL-04",
    viscosity: "5W-30",
    specs: ["BMW LL-04", "ACEA C3"],
    volumeL: 5.2,
    interval: "CBS 15–30 tis. km / 2 roky",
    coolant: "G48",
    coolantL: 7,
    trans: "at",
    transL: "ZF 8HP 8–11 l",
    filters: [
      oil("11 42 7 807 763", [["Mann", "HU 816 x"], ["Mahle", "OX 387D"], ["Bosch", "F026407005"]]),
    ],
    notes: ["N47 timing chain — známá závada. LL-04 povinně u DPF."],
  },
  "bmw-b47": {
    name: "BMW B47/B37 4vál. diesel",
    oilKey: "LL-04",
    viscosity: "5W-30",
    specs: ["BMW LL-04", "ACEA C3"],
    volumeL: 5.0,
    interval: "CBS 15–30 tis. km / 2 roky",
    coolant: "G48",
    coolantL: 7.5,
    trans: "at",
    transL: "ZF 8HP 8–11 l",
    filters: [oil("11 42 8 649 555", [["Mann", "HU 816/2 x"], ["Mahle", "OX 1141D"]])],
    notes: ["AdBlue. Některé B47C 2018+ LL-17 FE+ 0W-20 — ověřte víčko."],
  },
  "bmw-n57": {
    name: "BMW N57 3.0d",
    oilKey: "LL-04",
    viscosity: "5W-30",
    specs: ["BMW LL-04", "ACEA C3"],
    volumeL: 6.5,
    interval: "CBS 15–30 tis. km / 2 roky",
    coolant: "G48",
    coolantL: 8,
    trans: "at",
    transL: "ZF 8HP 8–11 l",
    filters: [oil("11 42 7 807 763", [["Mann", "HU 816 x"], ["Mahle", "OX 387D"]])],
    notes: [],
  },
  "bmw-b48": {
    name: "BMW B48 2.0 turbo",
    oilKey: "LL-01",
    viscosity: "0W-20",
    specs: ["BMW LL-17 FE+", "BMW LL-01", "ACEA C5"],
    volumeL: 5.25,
    interval: "CBS 15–25 tis. km / 2 roky",
    coolant: "G48",
    coolantL: 7.5,
    trans: "at",
    transL: "ZF 8HP 8–11 l",
    filters: [oil("11 42 8 649 555", [["Mann", "HU 816/2 x"]])],
    notes: ["2018+ většinou LL-17 FE+ 0W-20. Starší B48: LL-01 0W-30/5W-30."],
  },
  "bmw-n20": {
    name: "BMW N20 2.0 turbo",
    oilKey: "LL-01",
    viscosity: "5W-30",
    specs: ["BMW LL-01", "ACEA A3/B4"],
    volumeL: 5.0,
    interval: "CBS 15–25 tis. km",
    coolant: "G48",
    coolantL: 7,
    trans: "at",
    transL: "ZF 8HP",
    filters: [oil("11 42 7 566 327", [["Mann", "HU 816 x"]])],
    notes: ["Timing chain — kontrola. LL-01, ne LL-04."],
  },
  "bmw-n55": {
    name: "BMW N55 3.0 turbo",
    oilKey: "LL-01",
    viscosity: "5W-30",
    specs: ["BMW LL-01"],
    volumeL: 6.5,
    interval: "CBS 15–25 tis. km",
    coolant: "G48",
    coolantL: 8.5,
    trans: "at",
    transL: "ZF 8HP",
    filters: [oil("11 42 7 566 327", [["Mann", "HU 816 x"]])],
    notes: [],
  },
  "bmw-b58": {
    name: "BMW B58 3.0 turbo",
    oilKey: "LL-01",
    viscosity: "0W-30",
    specs: ["BMW LL-01 FE", "BMW LL-17 FE+"],
    volumeL: 6.5,
    interval: "CBS 15–25 tis. km",
    coolant: "G48",
    coolantL: 8.5,
    trans: "at",
    transL: "ZF 8HP",
    filters: [oil("11 42 8 649 555", [["Mann", "HU 816/2 x"]])],
    notes: [],
  },
  "bmw-n43": {
    name: "BMW N43/N46 Valvetronic",
    oilKey: "LL-01",
    viscosity: "5W-30",
    specs: ["BMW LL-01"],
    volumeL: 4.25,
    interval: "15 tis. km / 1 rok",
    coolant: "G48",
    coolantL: 7,
    trans: "at",
    transL: "6HP 7–9 l",
    filters: [oil("11 42 7 566 327", [["Mann", "HU 925/4 x"]])],
    notes: ["N43 náchylný k cívkám a High Precision Injection."],
  },
  "mb-om651": {
    name: "Mercedes OM651 CDI",
    oilKey: "229.51",
    viscosity: "5W-30",
    specs: ["MB 229.51", "MB 229.52", "ACEA C3"],
    volumeL: 6.5,
    interval: "Assyst 15–25 tis. km / 1 rok",
    coolant: "MB325",
    coolantL: 8,
    trans: "at",
    transL: "7G-Tronic 8–9 l",
    filters: [oil("A 651 180 01 09", [["Mann", "HU 718/1 k"], ["Mahle", "OX 379D"]])],
    notes: ["OM651 — vstřikovače a EGR. Jen Low SAPS 229.51/52."],
  },
  "mb-om654": {
    name: "Mercedes OM654/OM608 CDI",
    oilKey: "229.51",
    viscosity: "5W-30",
    specs: ["MB 229.51", "MB 229.52", "ACEA C3"],
    volumeL: 6.0,
    interval: "Assyst 15–25 tis. km",
    coolant: "MB325",
    coolantL: 8.5,
    trans: "at",
    transL: "9G-Tronic 9–10 l",
    filters: [oil("A 654 180 00 00", [["Mann", "HU 7040 z"]])],
    notes: ["AdBlue. Některé OM654 229.71 0W-20 — ověřte víčko."],
  },
  "mb-m270": {
    name: "Mercedes M270 1.6/2.0",
    oilKey: "229.5",
    viscosity: "5W-30",
    specs: ["MB 229.5", "ACEA A3/B4"],
    volumeL: 5.8,
    interval: "Assyst 15–25 tis. km",
    coolant: "MB325",
    coolantL: 7.5,
    trans: "at",
    transL: "7G-DCT 6–7 l",
    filters: [oil("A 270 180 01 09", [["Mann", "HU 7029 z"]])],
    notes: [],
  },
  "mb-m274": {
    name: "Mercedes M274 2.0 turbo",
    oilKey: "229.5",
    viscosity: "5W-30",
    specs: ["MB 229.5"],
    volumeL: 6.5,
    interval: "Assyst 15–25 tis. km",
    coolant: "MB325",
    coolantL: 8,
    trans: "at",
    transL: "7G/9G-Tronic",
    filters: [oil("A 274 180 01 09", [["Mann", "HU 7029 z"]])],
    notes: [],
  },
  "mb-m264": {
    name: "Mercedes M264 1.5/2.0",
    oilKey: "229.51",
    viscosity: "5W-30",
    specs: ["MB 229.51", "MB 229.71"],
    volumeL: 6.0,
    interval: "Assyst 15–25 tis. km",
    coolant: "MB325",
    coolantL: 8,
    trans: "at",
    transL: "8G/9G-DCT",
    filters: [oil("A 264 180 00 00", [["Mann", "HU 7040 z"]])],
    notes: [],
  },
  "mb-m254": {
    name: "Mercedes M254 2.0 mild-hybrid",
    oilKey: "229.71",
    viscosity: "0W-20",
    specs: ["MB 229.71", "ACEA C5"],
    volumeL: 6.0,
    interval: "Assyst 15–25 tis. km",
    coolant: "MB325",
    coolantL: 8.5,
    trans: "at",
    transL: "9G-Tronic",
    filters: [oil("A 254 180 00 00", [["Mann", "HU 7040 z"]])],
    notes: ["ISG 48V. Pouze 0W-20 229.71."],
  },
  "mb-m282": {
    name: "Mercedes M282 1.3 turbo (Renault)",
    oilKey: "229.71",
    viscosity: "0W-20",
    specs: ["MB 229.71", "RN17 FE"],
    volumeL: 4.5,
    interval: "Assyst 15–20 tis. km",
    coolant: "MB325",
    coolantL: 6.5,
    trans: "dsg",
    transL: "7G-DCT 6 l",
    filters: [oil("A 282 180 00 00", [["Mann", "W 712/95"]])],
    notes: ["Spolupráce Renault (H5Ht). Řetěz rozvodů."],
  },
  "ford-ecoboost10": {
    name: "Ford 1.0 EcoBoost",
    oilKey: "948-B",
    viscosity: "5W-20",
    specs: ["WSS-M2C948-B", "ACEA C5"],
    volumeL: 4.6,
    interval: "20 tis. km / 1 rok (mHEV 20 tis.)",
    coolant: "G12plusplus",
    coolantL: 5.8,
    trans: "mt",
    transL: "B6 1,9 l 75W-90 / 8F DCT dle výbavy",
    filters: [oil("1 887 517 / 2 244 598", [["Mann", "W 712/95"], ["Mahle", "OC 1404"]])],
    notes: ["Wet belt — jen schválený 5W-20 948-B. Interval řemene 150–240 tis. km."],
  },
  "ford-ecoblue": {
    name: "Ford EcoBlue diesel",
    oilKey: "950-A",
    viscosity: "0W-30",
    specs: ["WSS-M2C950-A", "ACEA C2"],
    volumeL: 6.4,
    interval: "20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 8,
    trans: "mt",
    transL: "6MT 1,9–2,2 l",
    filters: [oil("2 241 562", [["Mann", "HU 7020 z"]])],
    notes: [
      "AdBlue. Wet belt u 2.0 EcoBlue — schválený olej nutný.",
      "Transit / Custom / Ranger 2.0: 6,2–6,4 l (RWD až ~7,2 l). Osobní 1.5 EcoBlue ~5,0 l, 2.0 ~5,7 l.",
    ],
  },
  "ford-duratorq": {
    name: "Ford Duratorq TDCi (Transit 2.2/2.4)",
    oilKey: "913-D",
    viscosity: "5W-30",
    specs: ["WSS-M2C913-C/D", "ACEA A5/B5"],
    volumeL: 6.2,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 8,
    trans: "mt",
    transL: "6MT 2,0–2,4 l",
    filters: [oil("1 710 040", [["Mann", "W 712/75"]])],
    notes: ["Transit 2.2 TDCi ~6,0–6,2 l s filtrem. 2.4 / 3.2 pětiválec více."],
  },
  "ford-duratec": {
    name: "Ford Duratec / starší",
    oilKey: "913-D",
    viscosity: "5W-30",
    specs: ["WSS-M2C913-C/D", "ACEA A5/B5"],
    volumeL: 4.3,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12",
    coolantL: 6,
    trans: "mt",
    transL: "1,9–2,3 l",
    filters: [oil("1 710 040", [["Mann", "W 712/75"]])],
    notes: [],
  },
  "psa-dv5": {
    name: "Stellantis 1.5 BlueHDi (DV5)",
    oilKey: "B71-2290",
    viscosity: "5W-30",
    specs: ["PSA B71 2290", "ACEA C2"],
    volumeL: 4.0,
    interval: "15–20 tis. km / 1 rok",
    coolant: "PSA",
    coolantL: 6.5,
    trans: "mt",
    transL: "BVM6 1,8 l / EAT8 3,5–7 l",
    filters: [oil("16 079 065 80", [["Mann", "HU 7025 z"], ["Mahle", "OX 388D"]])],
    notes: ["AdBlue, mokré rozvody. Jen C2 B71 2290."],
  },
  "psa-dv6": {
    name: "PSA 1.6 HDi (DV6)",
    oilKey: "B71-2290",
    viscosity: "5W-30",
    specs: ["PSA B71 2290", "ACEA C2"],
    volumeL: 3.75,
    interval: "15 tis. km / 1 rok",
    coolant: "PSA",
    coolantL: 6,
    trans: "mt",
    transL: "1,9 l",
    filters: [oil("1109.Y9", [["Mann", "W 712/95"], ["Mahle", "OC 1052"]])],
    notes: ["Rozvodový řemen 180–240 tis. km. Turbo — čistý olej zásadní."],
  },
  "psa-puretech": {
    name: "Stellantis 1.2 PureTech (EB2)",
    oilKey: "B71-2312",
    viscosity: "0W-30",
    specs: ["PSA B71 2312", "ACEA C3"],
    volumeL: 3.5,
    interval: "15–20 tis. km / 1 rok",
    coolant: "PSA",
    coolantL: 5.5,
    trans: "at",
    transL: "EAT8 7 l / manuál 1,8 l",
    filters: [oil("16 079 063 80", [["Mann", "W 712/95"], ["Mahle", "OC 1404"]])],
    notes: ["Wet belt — jen B71 2312. Řemen v oleji kontrolovat při každém servisu."],
  },
  "psa-ep6": {
    name: "PSA 1.6 THP (EP6)",
    oilKey: "B71-2290",
    viscosity: "5W-30",
    specs: ["PSA B71 2290", "BMW LL-01 (Prince)"],
    volumeL: 4.3,
    interval: "15 tis. km / 1 rok",
    coolant: "PSA",
    coolantL: 6.5,
    trans: "at",
    transL: "AM6 7 l",
    filters: [oil("1109.Y9", [["Mann", "W 712/95"]])],
    notes: ["Prince engine (BMW/PSA) — timing chain, High Pressure pump."],
  },
  "fca-gme22": {
    name: "Alfa / FCA 2.2 JTDM (GME)",
    oilKey: "FIAT-DS1",
    viscosity: "0W-30",
    specs: ["Fiat 9.55535-DS1", "ACEA C2"],
    volumeL: 4.7,
    interval: "15–20 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 6.5,
    trans: "at",
    transL: "ZF 8HP 8–9 l",
    filters: [
      oil("55247712 / 71754231", [["Mann", "HU 7029 z"], ["Mahle", "OX 388D"]]),
      air("50547323"),
      cabin("50547321"),
      fuel("55266770"),
    ],
    notes: [
      "Giorgio 2.2 Multijet II — není PSA HDi. Olej Selenia WR Forward 0W-30 (DS1), ne B71 2290.",
      "Q4 = zadní pohon + spojka, servis oleje spojky dle plánu ZF/Alfa.",
    ],
  },
  "fca-gme20": {
    name: "Alfa / FCA 2.0 Turbo (GME)",
    oilKey: "FIAT-GS1",
    viscosity: "0W-30",
    specs: ["Fiat 9.55535-GS1", "ACEA C2"],
    volumeL: 5.0,
    interval: "15–20 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 6.5,
    trans: "at",
    transL: "ZF 8HP 8–9 l",
    filters: [oil("55247712", [["Mann", "HU 7029 z"]])],
    notes: ["GME 2.0 benzín (Giulia/Stelvio). Selenia Digitek 0W-30 GS1."],
  },
  "fca-jtdm13": {
    name: "FCA 1.3 Multijet",
    oilKey: "FIAT-S2",
    viscosity: "5W-30",
    specs: ["Fiat 9.55535-S1 / S3", "ACEA C2"],
    volumeL: 3.2,
    interval: "15–20 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 5.5,
    trans: "mt",
    transL: "1,8–2,2 l 75W-85",
    filters: [oil("55230804", [["Mann", "W 67/1"]])],
    notes: ["Malý Multijet (MiTo, Punto, 500X). Low SAPS kvůli DPF."],
  },
  "fca-jtdm16": {
    name: "FCA 1.6 / 2.0 Multijet",
    oilKey: "FIAT-S2",
    viscosity: "5W-30",
    specs: ["Fiat 9.55535-S2 / S3", "ACEA C2"],
    volumeL: 4.4,
    interval: "15–20 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 6.5,
    trans: "mt",
    transL: "1,9–2,4 l / DDCT dle výbavy",
    filters: [oil("55230804 / 71754231", [["Mann", "HU 7025 z"]])],
    notes: ["Giulietta / 159 / Compass 1.6–2.0 JTDM. Není PSA DV6."],
  },
  "fca-690t": {
    name: "Alfa 2.9 V6 BiTurbo (690T)",
    oilKey: "FIAT-GH2",
    viscosity: "5W-40",
    specs: ["Fiat 9.55535-GH2", "ACEA C3"],
    volumeL: 6.5,
    interval: "10–15 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 10,
    trans: "at",
    transL: "ZF 8HP 9 l",
    filters: [oil("690T", [["Mann", "HU 7029 z"]])],
    notes: ["Quadrifoglio. Kratší interval, jen schválený 5W-40 GH2."],
  },
  "fca-firefly": {
    name: "FCA GSE FireFly 1.0/1.3/1.5",
    oilKey: "FIAT-GS1",
    viscosity: "0W-30",
    specs: ["Fiat 9.55535-GS1", "ACEA C2"],
    volumeL: 4.0,
    interval: "15–20 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 5.5,
    trans: "dsg",
    transL: "7DCT / 6AT dle výbavy",
    filters: [oil("6810 0998AA", [["Mann", "W 67/1"]])],
    notes: ["Tonale / 500 / Compass e-Hybrid. Mild-hybrid 48V."],
  },
  "fca-tjet": {
    name: "FCA 1.4 T-Jet / MultiAir",
    oilKey: "FIAT-S2",
    viscosity: "5W-40",
    specs: ["Fiat 9.55535-S2", "ACEA C3"],
    volumeL: 3.5,
    interval: "15 tis. km / 1 rok",
    coolant: "Fiat",
    coolantL: 5.5,
    trans: "mt",
    transL: "1,8–2,2 l",
    filters: [oil("55230804", [["Mann", "W 67/1"]])],
    notes: [],
  },
  "ren-k9k": {
    name: "Renault 1.5 dCi (K9K)",
    oilKey: "RN0720",
    viscosity: "5W-30",
    specs: ["RN0720", "ACEA C4"],
    volumeL: 4.5,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6,
    trans: "mt",
    transL: "2,0–2,5 l 75W-80",
    filters: [oil("15 20 087 46R", [["Mann", "W 75/3"], ["Mahle", "OC 1053"]])],
    notes: ["FAP — jen RN0720 Low SAPS. Rozvodový řemen 90–160 tis. km dle roku."],
  },
  "ren-h5ht": {
    name: "Renault 1.3 TCe (H5Ht)",
    oilKey: "RN17",
    viscosity: "5W-30",
    specs: ["RN17", "ACEA C3"],
    volumeL: 5.5,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "dsg",
    transL: "EDC 7DCT 6–7 l / manuál 2,0 l",
    filters: [oil("15 20 087 46R", [["Mann", "HU 7029 z"]])],
    notes: ["Spolupráce Daimler. Řetěz."],
  },
  "ren-hybrid": {
    name: "Renault E-Tech hybrid",
    oilKey: "RN17FE",
    viscosity: "0W-20",
    specs: ["RN17 FE", "ACEA C5"],
    volumeL: 4.5,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "ev",
    transL: "multimode clutchless — speciální olej",
    filters: [oil("15 20 087 46R", [["Mann", "HU 7029 z"]])],
    notes: ["Unikátní bezspojková převodovka — jen RN17 FE."],
  },
  "toyota-2zr": {
    name: "Toyota 1.8 Hybrid (2ZR-FXE)",
    oilKey: "0W-16",
    viscosity: "0W-16",
    specs: ["API SP", "ILSAC GF-6B", "Toyota 0W-16"],
    volumeL: 4.2,
    interval: "15 tis. km / 1 rok",
    coolant: "Toyota",
    coolantL: 6.5,
    trans: "cvt",
    transL: "e-CVT 3,6 l WS",
    filters: [oil("90915-YZZN1", [["Mann", "W 610/6"], ["Mahle", "OC 1234"]])],
    notes: ["e-CVT (P810) — Toyota WS ATF, interval cca 60–90 tis. km dle trhu."],
  },
  "toyota-m20": {
    name: "Toyota 2.0 Hybrid (M20A)",
    oilKey: "0W-16",
    viscosity: "0W-16",
    specs: ["API SP", "ILSAC GF-6B"],
    volumeL: 4.5,
    interval: "15 tis. km / 1 rok",
    coolant: "Toyota",
    coolantL: 7,
    trans: "cvt",
    transL: "e-CVT 4,0 l WS",
    filters: [oil("04152-YZZA6", [["Mann", "W 610/6"]])],
    notes: [],
  },
  "toyota-d4d": {
    name: "Toyota D-4D diesel",
    oilKey: "C2",
    viscosity: "5W-30",
    specs: ["ACEA C2", "Toyota"],
    volumeL: 5.5,
    interval: "15 tis. km / 1 rok",
    coolant: "Toyota",
    coolantL: 8,
    trans: "mt",
    transL: "2,2–2,6 l",
    filters: [oil("04152-YZZA5", [["Mann", "W 610/6"]])],
    notes: ["Hilux/Land Cruiser 1GD/2GD — 5,9–7,5 l dle modelu."],
  },
  "hyundai-gdi": {
    name: "Hyundai/Kia T-GDI / Kappa",
    oilKey: "0W-20-SP",
    viscosity: "0W-20",
    specs: ["API SP", "ILSAC GF-6", "ACEA C5"],
    volumeL: 4.8,
    interval: "15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "dsg",
    transL: "7DCT 6,5 l / IVT 7 l",
    filters: [oil("26300-35505", [["Mann", "W 811/80"], ["Mahle", "OC 1404"]])],
    notes: ["Theta II / Kappa — GDI karbon sání. 0W-20 u novějších, 5W-30 u starších."],
  },
  "hyundai-crdi": {
    name: "Hyundai/Kia CRDi",
    oilKey: "C3",
    viscosity: "5W-30",
    specs: ["ACEA C3", "API SN"],
    volumeL: 5.3,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 7,
    trans: "at",
    transL: "6AT 7 l",
    filters: [oil("26320-2A500", [["Mann", "HU 7020 z"]])],
    notes: ["DPF — Low SAPS C3."],
  },
  "volvo-drivee": {
    name: "Volvo Drive-E (VEA)",
    oilKey: "VCC-0W20",
    viscosity: "0W-20",
    specs: ["Volvo VCC RBS0-2AE", "ACEA A1/B1"],
    volumeL: 5.6,
    interval: "15–30 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 8,
    trans: "at",
    transL: "Aisin 8AT 7 l",
    filters: [oil("31372724", [["Mann", "HU 816 x"], ["Mahle", "OX 388D"]])],
    notes: ["Výhradně 0W-20 VCC RBS0-2AE. B4/B5 mild-hybrid stejná vana."],
  },
  "mazda-sky": {
    name: "Mazda Skyactiv-G/X/D",
    oilKey: "0W-20-SP",
    viscosity: "0W-20",
    specs: ["API SN/SP", "ILSAC GF-6", "Mazda"],
    volumeL: 4.2,
    interval: "15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "at",
    transL: "Skyactiv-Drive 7–8 l",
    filters: [oil("PEY1-14-302", [["Mann", "W 811/80"]])],
    notes: ["Skyactiv-D 5W-30 C3. CX-60 3.3 I6 e-Skyactiv D ~6,5 l."],
  },
  "honda-ehev": {
    name: "Honda e:HEV hybrid",
    oilKey: "0W-20-SP",
    viscosity: "0W-20",
    specs: ["API SP", "ILSAC GF-6"],
    volumeL: 3.7,
    interval: "10–15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 5.5,
    trans: "ev",
    transL: "e-CVT ATF DW-1 3–4 l",
    filters: [oil("15400-PLM-A02", [["Mann", "W 67/1"]])],
    notes: [],
  },
  "gm-dexos": {
    name: "GM / Opel dexos2",
    oilKey: "DEXOS2",
    viscosity: "5W-30",
    specs: ["dexos2", "ACEA C3"],
    volumeL: 4.5,
    interval: "15–20 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "at",
    transL: "6T 8 l / 8AT",
    filters: [oil("65 36 054", [["Mann", "HU 612/2 x"]])],
    notes: ["Novější Opel na PSA platformě (Corsa F, Astra L) viz Stellantis specifikace."],
  },
  "generic-petrol": {
    name: "Benzín — obecná specifikace",
    oilKey: "C3",
    viscosity: "5W-30",
    specs: ["ACEA C3 / A3/B4", "API SP"],
    volumeL: 4.5,
    interval: "15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "mt",
    transL: "1,8–2,4 l 75W-90",
    filters: [],
    notes: ["Obecná norma. Ověřte víčko oleje a servisní knihu."],
  },
  "generic-diesel": {
    name: "Diesel s DPF — obecná specifikace",
    oilKey: "C3",
    viscosity: "5W-30",
    specs: ["ACEA C3", "Low SAPS"],
    volumeL: 5.0,
    interval: "15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 7,
    trans: "mt",
    transL: "1,9–2,5 l",
    filters: [],
    notes: ["DPF vyžaduje Low SAPS (C3). Nikdy A3/B4 u filtru pevných částic."],
  },
  "generic-hybrid": {
    name: "Hybrid — obecná specifikace",
    oilKey: "0W-20-SP",
    viscosity: "0W-20",
    specs: ["API SP", "ACEA C5"],
    volumeL: 4.2,
    interval: "15 tis. km / 1 rok",
    coolant: "G12plusplus",
    coolantL: 6.5,
    trans: "cvt",
    transL: "e-CVT / ATF dle výrobce",
    filters: [],
    notes: [],
  },
};

function oil(oe: string, after: [string, string][]): FilterRef {
  return {
    kind: "olejovy",
    nazev: "Olejový filtr",
    oe: oe.split("/").map((s) => s.trim()),
    aftermarket: after.map(([brand, nr]) => ({ brand, nr })),
  };
}
function air(oe: string): FilterRef {
  return { kind: "vzduchovy", nazev: "Vzduchový filtr", oe: [oe], aftermarket: [] };
}
function cabin(oe: string): FilterRef {
  return { kind: "kabiny", nazev: "Filtr kabiny", oe: [oe], aftermarket: [] };
}
function fuel(oe: string): FilterRef {
  return { kind: "palivovy", nazev: "Palivový filtr", oe: [oe], aftermarket: [] };
}

const PREFIX: { prefix: string; id: FamilyId }[] = [
  { prefix: "CRLB", id: "vag-ea288" }, { prefix: "CRBC", id: "vag-ea288" }, { prefix: "CRMB", id: "vag-ea288" },
  { prefix: "DCYA", id: "vag-ea288" }, { prefix: "DCYB", id: "vag-ea288" }, { prefix: "DFGA", id: "vag-ea288" },
  { prefix: "DFLA", id: "vag-ea288" }, { prefix: "DFHA", id: "vag-ea288" }, { prefix: "DETA", id: "vag-ea288" },
  { prefix: "DTRA", id: "vag-ea288" }, { prefix: "DTRB", id: "vag-ea288" }, { prefix: "DTUA", id: "vag-ea288evo" },
  { prefix: "DTUB", id: "vag-ea288evo" }, { prefix: "DXVA", id: "vag-ea288evo" },
  { prefix: "CUSA", id: "vag-ea288" }, { prefix: "CUSB", id: "vag-ea288" }, { prefix: "CUSC", id: "vag-ea288" },
  { prefix: "CAYA", id: "vag-ea189" }, { prefix: "CAYB", id: "vag-ea189" }, { prefix: "CAYC", id: "vag-ea189" },
  { prefix: "CFFB", id: "vag-ea189" }, { prefix: "CFHC", id: "vag-ea189" }, { prefix: "CBAB", id: "vag-ea189" },
  { prefix: "CLHA", id: "vag-ea189" }, { prefix: "CAGA", id: "vag-ea189" }, { prefix: "CSHA", id: "vag-ea189" },
  { prefix: "BLS", id: "vag-pd" }, { prefix: "BXE", id: "vag-pd" }, { prefix: "BKD", id: "vag-pd" },
  { prefix: "ATD", id: "vag-pd" }, { prefix: "AXR", id: "vag-pd" }, { prefix: "ASZ", id: "vag-pd" },
  { prefix: "AMF", id: "vag-pd" }, { prefix: "BMS", id: "vag-pd" },
  { prefix: "CHZB", id: "vag-ea211" }, { prefix: "CHZL", id: "vag-ea211" }, { prefix: "DKLA", id: "vag-ea211" },
  { prefix: "DKLD", id: "vag-ea211" }, { prefix: "DKRF", id: "vag-ea211" }, { prefix: "DLAA", id: "vag-ea211evo" },
  { prefix: "CHYA", id: "vag-ea211" }, { prefix: "CHYB", id: "vag-ea211" }, { prefix: "CHYE", id: "vag-ea211" },
  { prefix: "CZCA", id: "vag-ea211evo" }, { prefix: "CZDA", id: "vag-ea211evo" }, { prefix: "DADA", id: "vag-ea211evo" },
  { prefix: "DPCA", id: "vag-ea211evo" }, { prefix: "DXDB", id: "vag-ea211evo" }, { prefix: "DUSA", id: "vag-ea211evo" },
  { prefix: "CJZA", id: "vag-ea211" }, { prefix: "CJZB", id: "vag-ea211" }, { prefix: "CJZC", id: "vag-ea211" },
  { prefix: "CJZD", id: "vag-ea211" }, { prefix: "CBZA", id: "vag-ea211" }, { prefix: "CBZB", id: "vag-ea211" },
  { prefix: "CHHA", id: "vag-ea888" }, { prefix: "CHHB", id: "vag-ea888" }, { prefix: "CJXA", id: "vag-ea888" },
  { prefix: "CJXB", id: "vag-ea888" }, { prefix: "DNFC", id: "vag-ea888" }, { prefix: "DNFE", id: "vag-ea888" },
  { prefix: "DXEB", id: "vag-ea888" }, { prefix: "CZPB", id: "vag-ea888" }, { prefix: "CAVD", id: "vag-ea211" },
  { prefix: "CAXA", id: "vag-ea211" }, { prefix: "N47", id: "bmw-n47" }, { prefix: "B47", id: "bmw-b47" },
  { prefix: "B37", id: "bmw-b47" }, { prefix: "N57", id: "bmw-n57" }, { prefix: "B57", id: "bmw-n57" },
  { prefix: "B48", id: "bmw-b48" }, { prefix: "B38", id: "bmw-b48" }, { prefix: "N20", id: "bmw-n20" },
  { prefix: "N26", id: "bmw-n20" }, { prefix: "N55", id: "bmw-n55" }, { prefix: "B58", id: "bmw-b58" },
  { prefix: "S58", id: "bmw-b58" }, { prefix: "N43", id: "bmw-n43" }, { prefix: "N46", id: "bmw-n43" },
  { prefix: "OM651", id: "mb-om651" }, { prefix: "OM654", id: "mb-om654" }, { prefix: "OM608", id: "mb-om654" },
  { prefix: "M270", id: "mb-m270" }, { prefix: "M274", id: "mb-m274" }, { prefix: "M264", id: "mb-m264" },
  { prefix: "M254", id: "mb-m254" }, { prefix: "M282", id: "mb-m282" }, { prefix: "OM668", id: "mb-om651" },
  { prefix: "B7DA", id: "ford-ecoboost10" }, { prefix: "B7JB", id: "ford-ecoboost10" },
  { prefix: "BKFA", id: "ford-ecoblue" }, { prefix: "BKFB", id: "ford-ecoblue" },
  { prefix: "YMFS", id: "ford-ecoblue" }, { prefix: "YNFS", id: "ford-ecoblue" },
  { prefix: "YNFA", id: "ford-ecoblue" }, { prefix: "YN2S", id: "ford-ecoblue" },
  { prefix: "TYDB", id: "ford-ecoblue" }, { prefix: "TYDA", id: "ford-ecoblue" },
  { prefix: "XUCA", id: "ford-ecoblue" }, { prefix: "XHDA", id: "ford-ecoblue" },
  { prefix: "HJDA", id: "ford-ecoblue" }, { prefix: "DEPB", id: "ford-ecoblue" },
  { prefix: "CYFA", id: "ford-duratorq" }, { prefix: "CYFC", id: "ford-duratorq" },
  { prefix: "DRFC", id: "ford-duratorq" }, { prefix: "P8FA", id: "ford-duratorq" },
  { prefix: "DV5", id: "psa-dv5" }, { prefix: "DV6", id: "psa-dv6" }, { prefix: "EB2", id: "psa-puretech" },
  { prefix: "EP6", id: "psa-ep6" }, { prefix: "K9K", id: "ren-k9k" }, { prefix: "H5HT", id: "ren-h5ht" },
  { prefix: "H5Ht", id: "ren-h5ht" }, { prefix: "2ZR", id: "toyota-2zr" }, { prefix: "M15A", id: "toyota-2zr" },
  { prefix: "M20A", id: "toyota-m20" }, { prefix: "A25A", id: "toyota-m20" }, { prefix: "1GD", id: "toyota-d4d" },
  { prefix: "2WW", id: "toyota-d4d" }, { prefix: "G4FP", id: "hyundai-gdi" }, { prefix: "G4FJ", id: "hyundai-gdi" },
  { prefix: "D4FB", id: "hyundai-crdi" }, { prefix: "B420", id: "volvo-drivee" }, { prefix: "D420", id: "volvo-drivee" },
  { prefix: "PE-VPS", id: "mazda-sky" }, { prefix: "LFC", id: "honda-ehev" }, { prefix: "Z10XE", id: "gm-dexos" },
  { prefix: "Z12XE", id: "gm-dexos" }, { prefix: "Z13DT", id: "gm-dexos" },
  { prefix: "690T", id: "fca-690t" }, { prefix: "GSE13", id: "fca-firefly" },
];

const VAG = new Set(["Škoda", "VW", "Audi", "Seat", "Cupra"]);
const BMW = new Set(["BMW", "Mini", "Alpina"]);
const MB = new Set(["Mercedes", "Maybach", "Smart"]);
const PSA = new Set(["Peugeot", "Citroën", "DS"]);
const FCA = new Set(["Fiat", "Abarth", "Alfa Romeo", "Lancia", "Chrysler", "Dodge", "Maserati"]);
const REN = new Set(["Renault", "Dacia", "Nissan", "Mitsubishi", "Alpine"]);
const TOY = new Set(["Toyota", "Lexus"]);
const HK = new Set(["Hyundai", "Kia", "Genesis"]);

export function familySpec(id: FamilyId): FamilySpec {
  return { id, ...F[id] };
}

export function detectFamily(v: Vehicle): { id: FamilyId; confidence: "high" | "medium" | "low" } {
  if (v.fuel === "electric") return { id: "ev", confidence: "high" };

  const fuel = v.fuel;
  const disp = parseFloat(v.displacement ?? "0") || 0;
  const year = v.yearFrom ?? 2014;
  const brand = canonicalBrand(v.brand) ?? v.brand;
  const blob = normalizeText(
    `${v.brand} ${v.model} ${v.generation} ${v.variant} ${v.codes.join(" ")}`,
  );

  for (const code of v.codes) {
    const c = code.toUpperCase().replace(/\s/g, "");
    if (c.length < 3 || c.length > 10) continue;
    for (const p of PREFIX) {
      const pref = p.prefix.toUpperCase();
      if (c === pref || (pref.length >= 3 && c.startsWith(pref))) {
        return { id: p.id, confidence: "high" };
      }
    }
    if (/^552\d{4,}$/.test(c)) {
      if (fuel === "diesel" || disp >= 2.1 || /jtdm|2\.2/.test(blob)) {
        return { id: "fca-gme22", confidence: "high" };
      }
      if (disp >= 1.8 || /2\.0/.test(blob)) return { id: "fca-gme20", confidence: "high" };
      return { id: "fca-firefly", confidence: "medium" };
    }
  }

  if (/jtdm|\bmultijet\b|\bjtd\b/.test(blob)) {
    if (disp >= 2.1 || /2[.,]2/.test(blob)) return { id: "fca-gme22", confidence: "high" };
    if (disp > 0 && disp <= 1.4) return { id: "fca-jtdm13", confidence: "high" };
    return { id: "fca-jtdm16", confidence: "high" };
  }
  if (/quadrifoglio|2[.,]9|biturbo|690t/.test(blob) && (disp >= 2.7 || /v6/.test(blob))) {
    return { id: "fca-690t", confidence: "high" };
  }
  if (/puretech|\beb2\b/.test(blob)) return { id: "psa-puretech", confidence: "high" };
  if (/bluehdi|\bdv5\b/.test(blob)) return { id: "psa-dv5", confidence: "high" };
  if (/\bhdi\b|\bdv6\b/.test(blob) && !/jtdm|multijet/.test(blob)) {
    return { id: year >= 2017 ? "psa-dv5" : "psa-dv6", confidence: "medium" };
  }
  if (/\btdi\b|ea288|ea189|ea888|ea211/.test(blob) && brandIs(brand, VAG)) {
    if (fuel === "diesel") {
      if (year >= 2024) return { id: "vag-ea288evo", confidence: "medium" };
      if (year >= 2012) return { id: "vag-ea288", confidence: "high" };
      if (year >= 2008) return { id: "vag-ea189", confidence: "high" };
      return { id: "vag-pd", confidence: "medium" };
    }
    if (disp >= 1.8) return { id: "vag-ea888", confidence: "high" };
    return { id: "vag-ea211", confidence: "medium" };
  }
  if (/\bdci\b|k9k|\btce\b/.test(blob)) {
    if (fuel === "diesel") return { id: "ren-k9k", confidence: "high" };
    return { id: "ren-h5ht", confidence: "medium" };
  }
  if (/ecoblue/.test(blob)) return { id: "ford-ecoblue", confidence: "high" };
  if (/duratorq/.test(blob) || (/tdci|tddi/.test(blob) && disp >= 2.15)) {
    return { id: "ford-duratorq", confidence: "high" };
  }
  if (/ecoboost/.test(blob)) {
    return { id: disp > 0 && disp <= 1.1 ? "ford-ecoboost10" : "ford-duratec", confidence: "medium" };
  }
  if (/firefly|\bgse\b|mhev/.test(blob) && (brandIs(brand, FCA) || brandIs(brand, ["Jeep"]))) {
    return { id: "fca-firefly", confidence: "high" };
  }

  if (brandIs(brand, VAG)) {
    if (fuel === "diesel") {
      if (year >= 2024) return { id: "vag-ea288evo", confidence: "medium" };
      if (year >= 2012) return { id: "vag-ea288", confidence: "medium" };
      if (year >= 2008) return { id: "vag-ea189", confidence: "medium" };
      return { id: "vag-pd", confidence: "medium" };
    }
    if (fuel === "hybrid" || fuel === "phev") {
      return { id: year >= 2020 ? "vag-ea211evo" : "vag-ea211", confidence: "medium" };
    }
    if (disp >= 1.8) return { id: "vag-ea888", confidence: "medium" };
    if (year >= 2017 && (disp === 1.0 || disp === 1.5)) return { id: "vag-ea211evo", confidence: "medium" };
    if (year >= 2012) return { id: "vag-ea211", confidence: "medium" };
    return { id: "vag-mpi", confidence: "medium" };
  }

  if (brandIs(brand, BMW)) {
    if (fuel === "diesel") {
      if (disp >= 2.5) return { id: "bmw-n57", confidence: "medium" };
      if (year >= 2014) return { id: "bmw-b47", confidence: "medium" };
      return { id: "bmw-n47", confidence: "medium" };
    }
    if (disp >= 2.8) return { id: year >= 2016 ? "bmw-b58" : "bmw-n55", confidence: "medium" };
    if (year >= 2016) return { id: "bmw-b48", confidence: "medium" };
    if (year >= 2011) return { id: "bmw-n20", confidence: "medium" };
    return { id: "bmw-n43", confidence: "medium" };
  }

  if (brandIs(brand, MB)) {
    if (fuel === "diesel") return { id: year >= 2016 ? "mb-om654" : "mb-om651", confidence: "medium" };
    if (year >= 2021) return { id: "mb-m254", confidence: "medium" };
    if (disp <= 1.4 && year >= 2018) return { id: "mb-m282", confidence: "medium" };
    if (year >= 2018) return { id: "mb-m264", confidence: "medium" };
    return { id: "mb-m274", confidence: "medium" };
  }

  if (brandIs(brand, ["Ford"])) {
    const van = /transit|tourneo|ranger/.test(blob);
    const dieselish = fuel === "diesel" || (van && fuel !== "petrol" && !/ecoboost/.test(blob));
    if (dieselish) {
      if (/ecoblue/.test(blob)) return { id: "ford-ecoblue", confidence: "high" };
      if (van && year >= 2016 && (disp === 0 || disp >= 1.9)) {
        return { id: "ford-ecoblue", confidence: "high" };
      }
      if (van && (disp >= 2.15 || /2[.,]2|2[.,]4|3[.,]2/.test(blob))) {
        return { id: "ford-duratorq", confidence: "high" };
      }
      if (year >= 2018 && (disp === 0 || disp >= 1.9)) {
        return { id: "ford-ecoblue", confidence: "medium" };
      }
      return { id: van && year >= 2011 && disp >= 2.15 ? "ford-duratorq" : "ford-duratec", confidence: "medium" };
    }
    if (disp > 0 && disp <= 1.1) return { id: "ford-ecoboost10", confidence: "medium" };
    return { id: "ford-duratec", confidence: "medium" };
  }

  if ((brandIs(brand, FCA) || brandIs(brand, ["Jeep"])) && !/avenger/.test(blob)) {
    if (fuel === "diesel") {
      if (disp >= 2.1) return { id: "fca-gme22", confidence: "high" };
      if (disp > 0 && disp <= 1.4) return { id: "fca-jtdm13", confidence: "medium" };
      return { id: "fca-jtdm16", confidence: "medium" };
    }
    if (disp >= 2.7) return { id: "fca-690t", confidence: "medium" };
    if (disp >= 1.8) return { id: "fca-gme20", confidence: "medium" };
    if (year >= 2018 || fuel === "hybrid" || fuel === "phev") return { id: "fca-firefly", confidence: "medium" };
    return { id: "fca-tjet", confidence: "medium" };
  }

  if (brandIs(brand, PSA) || (brandIs(brand, ["Opel"]) && year >= 2018) || (brandIs(brand, ["Jeep"]) && /avenger/.test(blob))) {
    if (fuel === "diesel") return { id: year >= 2017 ? "psa-dv5" : "psa-dv6", confidence: "medium" };
    if (disp <= 1.2) return { id: "psa-puretech", confidence: "medium" };
    return { id: "psa-ep6", confidence: "medium" };
  }

  if (brandIs(brand, ["Opel"])) return { id: "gm-dexos", confidence: "medium" };

  if (brandIs(brand, REN)) {
    if (fuel === "hybrid" || fuel === "phev") return { id: "ren-hybrid", confidence: "medium" };
    if (fuel === "diesel") return { id: "ren-k9k", confidence: "medium" };
    return { id: "ren-h5ht", confidence: "medium" };
  }

  if (brandIs(brand, TOY)) {
    if (fuel === "diesel") return { id: "toyota-d4d", confidence: "medium" };
    if (disp >= 1.9) return { id: "toyota-m20", confidence: "medium" };
    return { id: "toyota-2zr", confidence: "medium" };
  }

  if (brandIs(brand, HK)) {
    if (fuel === "diesel") return { id: "hyundai-crdi", confidence: "medium" };
    return { id: "hyundai-gdi", confidence: "medium" };
  }

  if (brandIs(brand, ["Volvo", "Polestar"])) {
    return { id: "volvo-drivee", confidence: "medium" };
  }
  if (brandIs(brand, ["Mazda"])) return { id: "mazda-sky", confidence: "medium" };
  if (brandIs(brand, ["Honda"])) return { id: "honda-ehev", confidence: "medium" };
  if (brandIs(brand, ["Chevrolet"])) return { id: "gm-dexos", confidence: "medium" };

  if (fuel === "hybrid" || fuel === "phev") return { id: "generic-hybrid", confidence: "low" };
  if (fuel === "diesel") return { id: "generic-diesel", confidence: "low" };
  return { id: "generic-petrol", confidence: "low" };
}
