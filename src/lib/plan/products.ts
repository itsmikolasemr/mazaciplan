import type { ProductAlt } from "./types";

/** HART first, then Liqui Moly → Total → Shell → Ravenol. Never Castrol. Never Febi for engine oil. */
export function oilsForSpec(specKey: string, viscosity: string): ProductAlt[] {
  const table: Record<string, ProductAlt[]> = {
    "504/507": [
      { brand: "HART", product: `HART ${viscosity} C3 LongLife (VW 504.00/507.00)` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "502/505": [
      { brand: "HART", product: `HART ${viscosity} A3/B4 (VW 502.00/505.00)` },
      { brand: "Liqui Moly", product: viscosity.includes("5W-40") ? "Synthoil High Tech 5W-40" : "Top Tec 4100 5W-40" },
      { brand: "Total", product: "Quartz 9000 Energy 5W-40" },
      { brand: "Shell", product: "Helix Ultra 5W-40" },
      { brand: "Ravenol", product: "HCS 5W-40" },
    ],
    "508/509": [
      { brand: "HART", product: "HART 0W-20 C5 (VW 508.00/509.00)" },
      { brand: "Liqui Moly", product: "Top Tec 6200 0W-20" },
      { brand: "Total", product: "Quartz INEO Xtra EC6 0W-20" },
      { brand: "Shell", product: "Helix Ultra ECT C5 0W-20" },
      { brand: "Ravenol", product: "VSE 0W-20" },
    ],
    "505.01": [
      { brand: "HART", product: `HART ${viscosity} 505.01 PD` },
      { brand: "Liqui Moly", product: "Top Tec 4100 5W-40" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra Professional AV 5W-30" },
      { brand: "Ravenol", product: "VSI 5W-40" },
    ],
    "LL-01": [
      { brand: "HART", product: `HART ${viscosity} LL-01` },
      { brand: "Liqui Moly", product: "Special Tec LL 5W-30" },
      { brand: "Total", product: "Quartz 9000 Future NFC 5W-30" },
      { brand: "Shell", product: "Helix Ultra 5W-30" },
      { brand: "Ravenol", product: "SSL 0W-40" },
    ],
    "LL-04": [
      { brand: "HART", product: `HART ${viscosity} C3 LL-04` },
      { brand: "Liqui Moly", product: "Top Tec 4600 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "LL-17": [
      { brand: "HART", product: "HART 0W-20 LL-17 FE+" },
      { brand: "Liqui Moly", product: "Special Tec V 0W-20" },
      { brand: "Total", product: "Quartz INEO Xtra C5 0W-20" },
      { brand: "Shell", product: "Helix Ultra ECT C5 0W-20" },
      { brand: "Ravenol", product: "EHS 0W-20" },
    ],
    "229.5": [
      { brand: "HART", product: `HART ${viscosity} MB 229.5` },
      { brand: "Liqui Moly", product: "Leichtlauf High Tech 5W-40" },
      { brand: "Total", product: "Quartz 9000 Energy 5W-40" },
      { brand: "Shell", product: "Helix Ultra 5W-40" },
      { brand: "Ravenol", product: "HCS 5W-40" },
    ],
    "229.51": [
      { brand: "HART", product: `HART ${viscosity} C3 MB 229.51` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "229.52": [
      { brand: "HART", product: `HART ${viscosity} C3 MB 229.52` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "229.71": [
      { brand: "HART", product: "HART 0W-20 MB 229.71" },
      { brand: "Liqui Moly", product: "Special Tec V 0W-20" },
      { brand: "Total", product: "Quartz INEO Xtra C5 0W-20" },
      { brand: "Shell", product: "Helix Ultra ECT C5 0W-20" },
      { brand: "Ravenol", product: "EHS 0W-20" },
    ],
    "913-D": [
      { brand: "HART", product: `HART ${viscosity} Ford 913-D` },
      { brand: "Liqui Moly", product: "Special Tec F 5W-30" },
      { brand: "Total", product: "Quartz 9000 Future NFC 5W-30" },
      { brand: "Shell", product: "Helix Ultra Professional AF 5W-30" },
      { brand: "Ravenol", product: "FDS 5W-30" },
    ],
    "948-B": [
      { brand: "HART", product: "HART 5W-20 Ford 948-B" },
      { brand: "Liqui Moly", product: "Special Tec F Eco 5W-20" },
      { brand: "Total", product: "Quartz 9000 Future FGC 5W-20" },
      { brand: "Shell", product: "Helix Ultra Professional AF-L 5W-20" },
      { brand: "Ravenol", product: "FES 5W-20" },
    ],
    "950-A": [
      { brand: "HART", product: "HART 0W-30 Ford 950-A" },
      { brand: "Liqui Moly", product: "Special Tec F Eco 0W-30" },
      { brand: "Total", product: "Quartz INEO FDE 0W-30" },
      { brand: "Shell", product: "Helix Ultra Professional AF 0W-30" },
      { brand: "Ravenol", product: "FEI 0W-30" },
    ],
    "B71-2290": [
      { brand: "HART", product: `HART ${viscosity} PSA B71 2290` },
      { brand: "Liqui Moly", product: "Top Tec 4300 5W-30" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C2 5W-30" },
      { brand: "Ravenol", product: "VES 5W-30" },
    ],
    "B71-2297": [
      { brand: "HART", product: `HART ${viscosity} PSA B71 2297` },
      { brand: "Liqui Moly", product: "Top Tec 4300 5W-30" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C2 5W-30" },
      { brand: "Ravenol", product: "VES 5W-30" },
    ],
    "B71-2312": [
      { brand: "HART", product: "HART 0W-30 PSA B71 2312" },
      { brand: "Liqui Moly", product: "Special Tec V 0W-30" },
      { brand: "Total", product: "Quartz INEO First 0W-30" },
      { brand: "Shell", product: "Helix Ultra Professional AV-L 0W-30" },
      { brand: "Ravenol", product: "VES 0W-30" },
    ],
    "RN0720": [
      { brand: "HART", product: `HART ${viscosity} RN0720` },
      { brand: "Liqui Moly", product: "Top Tec 4500 5W-30" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C4 5W-30" },
      { brand: "Ravenol", product: "RSP 5W-30" },
    ],
    "RN17": [
      { brand: "HART", product: `HART ${viscosity} RN17` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "RN17FE": [
      { brand: "HART", product: "HART 0W-20 RN17 FE" },
      { brand: "Liqui Moly", product: "Special Tec V 0W-20" },
      { brand: "Total", product: "Quartz INEO Xtra C5 0W-20" },
      { brand: "Shell", product: "Helix Ultra ECT C5 0W-20" },
      { brand: "Ravenol", product: "EHS 0W-20" },
    ],
    "A5/B5": [
      { brand: "HART", product: `HART ${viscosity} A5/B5` },
      { brand: "Liqui Moly", product: "Special Tec AA 5W-30" },
      { brand: "Total", product: "Quartz 9000 Future NFC 5W-30" },
      { brand: "Shell", product: "Helix Ultra 5W-30" },
      { brand: "Ravenol", product: "HLS 5W-30" },
    ],
    "C2": [
      { brand: "HART", product: `HART ${viscosity} C2` },
      { brand: "Liqui Moly", product: "Top Tec 4500 5W-30" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C2 5W-30" },
      { brand: "Ravenol", product: "FES 5W-30" },
    ],
    "C3": [
      { brand: "HART", product: `HART ${viscosity} C3` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "0W-16": [
      { brand: "HART", product: "HART 0W-16 API SP" },
      { brand: "Liqui Moly", product: "Special Tec AA 0W-16" },
      { brand: "Total", product: "Quartz 9000 XTRA 0W-16" },
      { brand: "Shell", product: "Helix Ultra 0W-16" },
      { brand: "Ravenol", product: "ECS 0W-16" },
    ],
    "0W-20-SP": [
      { brand: "HART", product: "HART 0W-20 API SP / ILSAC GF-6" },
      { brand: "Liqui Moly", product: "Special Tec AA 0W-20" },
      { brand: "Total", product: "Quartz 9000 Future GF6 0W-20" },
      { brand: "Shell", product: "Helix Ultra 0W-20" },
      { brand: "Ravenol", product: "ECS 0W-20" },
    ],
    "VCC-0W20": [
      { brand: "HART", product: "HART 0W-20 VCC RBS0-2AE" },
      { brand: "Liqui Moly", product: "Special Tec V 0W-20" },
      { brand: "Total", product: "Quartz INEO Xtra V-Drive 0W-20" },
      { brand: "Shell", product: "Helix Ultra Professional V-L 0W-20" },
      { brand: "Ravenol", product: "EHS 0W-20" },
    ],
    "DEXOS2": [
      { brand: "HART", product: `HART ${viscosity} dexos2` },
      { brand: "Liqui Moly", product: "Top Tec 4200 5W-30" },
      { brand: "Total", product: "Quartz INEO MC3 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C3 5W-30" },
      { brand: "Ravenol", product: "VMP 5W-30" },
    ],
    "FIAT-DS1": [
      { brand: "HART", product: `HART ${viscosity} C2 Fiat 9.55535-DS1` },
      { brand: "Liqui Moly", product: "Top Tec 4200 0W-30" },
      { brand: "Total", product: "Quartz INEO First 0W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C2 0W-30" },
      { brand: "Ravenol", product: "FES 0W-30" },
    ],
    "FIAT-GS1": [
      { brand: "HART", product: `HART ${viscosity} C2 Fiat 9.55535-GS1` },
      { brand: "Liqui Moly", product: "Special Tec V 0W-30" },
      { brand: "Total", product: "Quartz INEO First 0W-30" },
      { brand: "Shell", product: "Helix Ultra Professional AV-L 0W-30" },
      { brand: "Ravenol", product: "VES 0W-30" },
    ],
    "FIAT-S2": [
      { brand: "HART", product: `HART ${viscosity} Fiat 9.55535-S2` },
      { brand: "Liqui Moly", product: "Top Tec 4300 5W-30" },
      { brand: "Total", product: "Quartz INEO ECS 5W-30" },
      { brand: "Shell", product: "Helix Ultra ECT C2 5W-30" },
      { brand: "Ravenol", product: "FES 5W-30" },
    ],
    "FIAT-GH2": [
      { brand: "HART", product: `HART ${viscosity} C3 Fiat 9.55535-GH2` },
      { brand: "Liqui Moly", product: "Synthoil High Tech 5W-40" },
      { brand: "Total", product: "Quartz 9000 Energy 5W-40" },
      { brand: "Shell", product: "Helix Ultra 5W-40" },
      { brand: "Ravenol", product: "HCS 5W-40" },
    ],
    "EV-REDUCER": [
      { brand: "HART", product: "HART ATF / reduktor EV 75W" },
      { brand: "Liqui Moly", product: "Top Tec ATF 1800 / Gear Oil" },
      { brand: "Total", product: "Fluidmatic MV LV" },
      { brand: "Shell", product: "Spirax S6 ATF" },
      { brand: "Ravenol", product: "ATF CVT / EV Fluid" },
    ],
  };
  return table[specKey] ?? table.C3;
}

export function gearOils(kind: "mt" | "at" | "dsg" | "cvt" | "haldex" | "diff" | "ev"): ProductAlt[] {
  switch (kind) {
    case "mt":
      return [
        { brand: "HART", product: "HART Gear 75W-90 GL-4" },
        { brand: "Liqui Moly", product: "Hochleistungs-Getriebeöl 75W-90" },
        { brand: "Total", product: "Transmission Gear 8 75W-80" },
        { brand: "Shell", product: "Spirax S3 G 80W-90" },
        { brand: "Ravenol", product: "MFT-2 75W-90" },
        { brand: "Febi", product: "Getriebeöl 75W-90" },
      ];
    case "at":
      return [
        { brand: "HART", product: "HART ATF Dexron VI / MB 236.15" },
        { brand: "Liqui Moly", product: "Top Tec ATF 1800" },
        { brand: "Total", product: "Fluidmatic MV LV" },
        { brand: "Shell", product: "Spirax S6 ATF X" },
        { brand: "Ravenol", product: "ATF T-ULV" },
        { brand: "Febi", product: "ATF 39070" },
      ];
    case "dsg":
      return [
        { brand: "HART", product: "HART DSG / DCT G 052 182" },
        { brand: "Liqui Moly", product: "DSG Getriebeöl" },
        { brand: "Total", product: "Fluidmatic DCT MV" },
        { brand: "Shell", product: "Spirax S6 ATF DCT" },
        { brand: "Ravenol", product: "DSG Getriebeöl" },
        { brand: "Febi", product: "DSG olej 39071" },
      ];
    case "cvt":
      return [
        { brand: "HART", product: "HART CVT Fluid" },
        { brand: "Liqui Moly", product: "CVT Top Tec ATF 1400" },
        { brand: "Total", product: "Fluidmatic CVT MV" },
        { brand: "Shell", product: "Spirax S6 CVT" },
        { brand: "Ravenol", product: "CVT Fluid" },
      ];
    case "haldex":
      return [
        { brand: "HART", product: "HART Haldex G 060 175 A2" },
        { brand: "Liqui Moly", product: "Haldex Allradöl" },
        { brand: "Ravenol", product: "Haldex Transfer Fluid" },
        { brand: "Febi", product: "Haldex olej 101171" },
      ];
    case "diff":
      return [
        { brand: "HART", product: "HART Hypoid 75W-140 GL-5" },
        { brand: "Liqui Moly", product: "Hypoid-Getriebeöl GL5 LS 75W-140" },
        { brand: "Total", product: "Transmission Dual 9 FE 75W-90" },
        { brand: "Ravenol", product: "J1C 75W-140" },
        { brand: "Febi", product: "Hypoid 75W-140" },
      ];
    case "ev":
      return oilsForSpec("EV-REDUCER", "75W");
  }
}

export function coolantProducts(spec: string): ProductAlt[] {
  const map: Record<string, ProductAlt[]> = {
    G12: [
      { brand: "HART", product: "HART G12 / G12+ fialová" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 12+" },
      { brand: "Total", product: "Glacelf Auto Supra" },
      { brand: "Febi", product: "G12+ 26580" },
    ],
    G12plusplus: [
      { brand: "HART", product: "HART G12++ / G13 fialová" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 13" },
      { brand: "Total", product: "Glacelf Auto Supra" },
      { brand: "Febi", product: "G13 37400" },
    ],
    G13: [
      { brand: "HART", product: "HART G13 fialová" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 13" },
      { brand: "Total", product: "Glacelf Auto Supra" },
      { brand: "Febi", product: "G13 37400" },
    ],
    G12evo: [
      { brand: "HART", product: "HART G12 evo (VW TL 774-L)" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 12+" },
      { brand: "Total", product: "Glacelf Auto Supra" },
    ],
    G48: [
      { brand: "HART", product: "HART G48 / BMW LC-18 modrá" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 11" },
      { brand: "Total", product: "Glacelf MDX" },
      { brand: "Febi", product: "G48 26579" },
    ],
    MB325: [
      { brand: "HART", product: "HART MB 325.0 / 325.6" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 12+" },
      { brand: "Total", product: "Glacelf Auto Supra" },
    ],
    PSA: [
      { brand: "HART", product: "HART G12+ PSA / orange" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 12+" },
      { brand: "Total", product: "Glacelf Auto Supra" },
    ],
    Fiat: [
      { brand: "HART", product: "HART Paraflu UP / Fiat červená" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 12+" },
      { brand: "Total", product: "Glacelf Auto Supra" },
    ],
    Toyota: [
      { brand: "HART", product: "HART Super Long Life pink (Toyota)" },
      { brand: "Liqui Moly", product: "Kühlerfrostschutz KFS 13" },
      { brand: "Total", product: "Glacelf Auto Supra" },
    ],
    EV: [
      { brand: "HART", product: "HART EV Battery Coolant" },
      { brand: "Liqui Moly", product: "EV Battery Coolant" },
      { brand: "Total", product: "Glacelf Supra EV" },
    ],
  };
  return map[spec] ?? map.G12plusplus;
}

export function brakeProducts(): ProductAlt[] {
  return [
    { brand: "HART", product: "HART DOT 4 LV" },
    { brand: "Liqui Moly", product: "Bremsflüssigkeit DOT 4 SL.6" },
    { brand: "Total", product: "HBF 4 HP" },
    { brand: "Shell", product: "Donax DB" },
    { brand: "Febi", product: "DOT 4 26748" },
  ];
}
