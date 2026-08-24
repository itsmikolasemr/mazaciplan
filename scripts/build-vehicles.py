#!/usr/bin/env python3
"""Parse HART vehicles.js + extras → compact JSON catalog."""
from __future__ import annotations

import json
import re
from pathlib import Path

SRC = Path("/tmp/vehicles-src.js")
OUT = Path("/workspace/src/data/vehicles.json")
MODELS_OUT = Path("/workspace/src/data/models.json")

KNOWN_BRANDS = sorted(
    [
        "Alfa Romeo",
        "Aston Martin",
        "Land Rover",
        "Rolls-Royce",
        "Lynk & Co",
        "Great Wall",
        "Range Rover",
        "Mercedes-Benz",
        "Mercedes",
        "Škoda",
        "VW",
        "Audi",
        "Seat",
        "Cupra",
        "Peugeot",
        "Citroën",
        "Citroen",
        "DS",
        "BMW",
        "Ford",
        "Renault",
        "Dacia",
        "Opel",
        "Toyota",
        "Lexus",
        "Honda",
        "Hyundai",
        "Kia",
        "Volvo",
        "Fiat",
        "Jeep",
        "Jaguar",
        "Mazda",
        "Mitsubishi",
        "Nissan",
        "Subaru",
        "Suzuki",
        "Porsche",
        "Mini",
        "MINI",
        "Smart",
        "Iveco",
        "Tesla",
        "Chevrolet",
        "Cadillac",
        "Chrysler",
        "Dodge",
        "Saab",
        "MG",
        "SsangYong",
        "KGM",
        "Lada",
        "Maserati",
        "Bentley",
        "Ferrari",
        "Lamborghini",
        "McLaren",
        "Lancia",
        "BYD",
        "Polestar",
        "Genesis",
        "GWM",
        "Haval",
        "Ora",
        "Leapmotor",
        "XPENG",
        "NIO",
        "Zeekr",
        "Voyah",
        "VinFast",
        "Alpine",
        "Abarth",
        "Maybach",
        "Alpina",
        "Lotus",
        "Bugatti",
        "Koenigsegg",
        "Isuzu",
        "MAN",
        "Maxus",
        "JAC",
        "Chery",
        "Omoda",
        "Jaecoo",
        "Geely",
        "Infiniti",
        "Acura",
        "Lincoln",
        "RAM",
        "Rivian",
        "Lucid",
        "Hummer",
        "Daihatsu",
        "Proton",
        "Tata",
        "Mahindra",
        "DFSK",
        "Forthing",
        "Seres",
        "Fisker",
        "Pontiac",
        "Rover",
        "Datsun",
        "Cupra",
        "Ineos",
        "Skywell",
        "Aiways",
        "MG Motor",
    ],
    key=len,
    reverse=True,
)


def detect_multi_word_model(brand: str, tokens: list[str]) -> tuple[str, int]:
    if not tokens:
        return "", 0
    if brand == "BMW" and len(tokens) > 1 and tokens[1] == "Series":
        if len(tokens) > 3 and tokens[2] == "Active" and tokens[3] == "Tourer":
            return tokens[0] + " Series Active Tourer", 4
        return tokens[0] + " Series", 2
    if brand == "Land Rover":
        if tokens[0] == "Range" and len(tokens) > 1 and tokens[1] == "Rover":
            if len(tokens) > 2 and tokens[2] in {"Sport", "Evoque", "Velar"}:
                return "Range Rover " + tokens[2], 3
            return "Range Rover", 2
        if tokens[0] == "Discovery" and len(tokens) > 1 and tokens[1] == "Sport":
            return "Discovery Sport", 2
    if brand == "Toyota":
        if tokens[0] == "Land" and len(tokens) > 1 and tokens[1] == "Cruiser":
            if len(tokens) > 2 and tokens[2] in {"Prado", "250", "300"}:
                return "Land Cruiser " + tokens[2], 3
            return "Land Cruiser", 2
        if tokens[0] == "Yaris" and len(tokens) > 1 and tokens[1] == "Cross":
            return "Yaris Cross", 2
        if tokens[0] == "Corolla" and len(tokens) > 1 and tokens[1] == "Cross":
            return "Corolla Cross", 2
        if tokens[0] == "Urban" and len(tokens) > 1 and tokens[1] == "Cruiser":
            return "Urban Cruiser", 2
        if tokens[0] == "Proace" and len(tokens) > 1 and tokens[1] in {"City", "Verso"}:
            return "Proace " + tokens[1], 2
    if brand == "Tesla" and tokens[0] == "Model" and len(tokens) > 1:
        return "Model " + tokens[1], 2
    if brand in {"Citroën", "Citroen"}:
        if tokens[0] == "Grand" and len(tokens) > 2 and tokens[1] == "C4":
            return "Grand C4 " + tokens[2], 3
        if tokens[0] == "C4" and len(tokens) > 1 and tokens[1] in {
            "Cactus",
            "Picasso",
            "SpaceTourer",
            "Aircross",
            "X",
        }:
            return "C4 " + tokens[1], 2
        if tokens[0] in {"C3", "C5"} and len(tokens) > 1 and tokens[1] == "Aircross":
            return tokens[0] + " Aircross", 2
        if tokens[0] == "Xsara" and len(tokens) > 1 and tokens[1] == "Picasso":
            return "Xsara Picasso", 2
        if tokens[0] == "Berlingo" and len(tokens) > 1 and tokens[1] == "Van":
            return "Berlingo Van", 2
    if brand == "Ford":
        if tokens[0] == "Transit" and len(tokens) > 1 and tokens[1] in {
            "Custom",
            "Connect",
            "Courier",
        }:
            return "Transit " + tokens[1], 2
        if tokens[0] == "Tourneo" and len(tokens) > 1 and tokens[1] in {
            "Custom",
            "Connect",
            "Courier",
        }:
            return "Tourneo " + tokens[1], 2
        if tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "Tourneo":
            return "Grand Tourneo", 2
        if tokens[0] == "Mustang" and len(tokens) > 1 and tokens[1] == "Mach-E":
            return "Mustang Mach-E", 2
        if tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "C-MAX":
            return "Grand C-MAX", 2
    if brand == "VW":
        if tokens[0] == "ID." and len(tokens) > 1:
            return "ID. " + tokens[1], 2
        if tokens[0] == "Golf" and len(tokens) > 1 and tokens[1] in {
            "Plus",
            "Sportsvan",
            "Alltrack",
            "Variant",
            "GTE",
            "R",
            "GTI",
            "GTD",
        }:
            return "Golf " + tokens[1], 2
        if tokens[0] == "Passat" and len(tokens) > 1 and tokens[1] in {
            "Alltrack",
            "Variant",
            "CC",
        }:
            return "Passat " + tokens[1], 2
        if tokens[0] == "Tiguan" and len(tokens) > 1 and tokens[1] == "Allspace":
            return "Tiguan Allspace", 2
        if tokens[0] == "Caddy" and len(tokens) > 1 and tokens[1] in {"Maxi", "Life", "Cargo"}:
            return "Caddy " + tokens[1], 2
        if tokens[0] == "Arteon" and len(tokens) > 1 and tokens[1] == "Shooting":
            return "Arteon Shooting Brake", 3
    if brand == "Audi":
        if tokens[0] == "Q4" and len(tokens) > 1 and tokens[1] == "e-tron":
            return "Q4 e-tron", 2
        if tokens[0] == "Q8" and len(tokens) > 1 and tokens[1] == "e-tron":
            return "Q8 e-tron", 2
        if tokens[0] == "e-tron" and len(tokens) > 1 and tokens[1] == "GT":
            return "e-tron GT", 2
        if tokens[0] == "A6" and len(tokens) > 1 and tokens[1] in {"Allroad", "Avant", "e-tron"}:
            return "A6 " + tokens[1], 2
        if tokens[0] == "A4" and len(tokens) > 1 and tokens[1] in {"Allroad", "Avant"}:
            return "A4 " + tokens[1], 2
    if brand == "Jeep" and tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "Cherokee":
        return "Grand Cherokee", 2
    if brand == "Chrysler" and tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "Voyager":
        return "Grand Voyager", 2
    if brand == "Porsche" and tokens[0] == "718" and len(tokens) > 1:
        return "718 " + tokens[1], 2
    if brand == "Renault":
        if tokens[0] == "Megane" and len(tokens) > 1 and tokens[1] in {"E-Tech", "Grandtour", "RS", "Conquest"}:
            return "Megane " + tokens[1], 2
        if tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "Scenic":
            return "Grand Scenic", 2
        if tokens[0] == "Kangoo" and len(tokens) > 1 and tokens[1] in {"Van", "E-Tech"}:
            return "Kangoo " + tokens[1], 2
        if tokens[0] == "Trafic" and len(tokens) > 1 and tokens[1] == "Passenger":
            return "Trafic Passenger", 2
    if brand == "Hyundai" and tokens[0] == "Ioniq" and len(tokens) > 1:
        return "Ioniq " + tokens[1], 2
    if brand == "Hyundai" and tokens[0] == "Santa" and len(tokens) > 1 and tokens[1] == "Fe":
        return "Santa Fe", 2
    if brand == "Hyundai" and tokens[0] == "Grand" and len(tokens) > 1 and tokens[1] == "Santa":
        return "Grand Santa Fe", 3
    if brand == "Kia" and tokens[0] == "Ceed" and len(tokens) > 1 and tokens[1] in {"SW", "GT", "Proceed"}:
        return "Ceed " + tokens[1], 2
    if brand == "Kia" and tokens[0] == "ProCeed":
        return "ProCeed", 1
    if brand == "Honda" and tokens[0] in {"CR-V", "HR-V", "ZR-V"}:
        return tokens[0], 1
    if brand == "Mercedes" and tokens[0].endswith("-Class"):
        return tokens[0], 1
    if brand == "Peugeot" and tokens[0] == "Partner" and len(tokens) > 1 and tokens[1] == "Tepee":
        return "Partner Tepee", 2
    if brand == "Peugeot" and tokens[0] == "Rifter" and len(tokens) > 1 and tokens[1] == "Long":
        return "Rifter Long", 2
    if brand == "Opel" and tokens[0] == "Grandland" and len(tokens) > 1 and tokens[1] == "X":
        return "Grandland X", 2
    if brand == "Opel" and tokens[0] == "Crossland" and len(tokens) > 1 and tokens[1] == "X":
        return "Crossland X", 2
    if brand == "Opel" and tokens[0] == "Zafira" and len(tokens) > 1 and tokens[1] in {"Tourer", "Life", "Combo"}:
        return "Zafira " + tokens[1], 2
    if brand == "Fiat" and tokens[0] == "Grande" and len(tokens) > 1 and tokens[1] == "Panda":
        return "Grande Panda", 2
    if brand == "Fiat" and tokens[0] == "500" and len(tokens) > 1 and tokens[1] in {"X", "L", "e", "C"}:
        return "500" + tokens[1] if tokens[1] != "e" else "500e", 2 if tokens[1] != "X" else 2
    if brand == "Alfa Romeo" and tokens[0] == "Giulia" and len(tokens) > 1 and tokens[1] == "Quadrifoglio":
        return "Giulia Quadrifoglio", 2
    if brand == "Volvo" and tokens[0] == "XC40" and len(tokens) > 1 and tokens[1] == "Recharge":
        return "XC40 Recharge", 2
    if brand == "Mini" or brand == "MINI":
        if tokens[0] == "Cooper" and len(tokens) > 1 and tokens[1] in {"S", "SE", "Clubman", "Countryman", "Cabrio"}:
            return "Cooper " + tokens[1], 2
        if tokens[0] == "Countryman":
            return "Countryman", 1
        if tokens[0] == "Clubman":
            return "Clubman", 1
        if tokens[0] == "Paceman":
            return "Paceman", 1
        if tokens[0] == "Aceman":
            return "Aceman", 1
    if brand == "BYD" and tokens[0] == "Seal" and len(tokens) > 1 and tokens[1] == "U":
        return "Seal U", 2
    if brand == "BYD" and tokens[0] == "Atto" and len(tokens) > 1:
        return "Atto " + tokens[1], 2
    if brand == "Škoda" and tokens[0] == "Enyaq" and len(tokens) > 1 and tokens[1] in {"Coupe", "RS", "iV"}:
        if tokens[1] == "Coupe":
            return "Enyaq Coupe", 2
        return "Enyaq", 1
    return tokens[0], 1


def detect_fuel(text: str) -> str:
    t = text.lower()
    if any(
        k in t
        for k in (
            "elektromobil",
            "electric",
            " ev ",
            "bev",
            "e-golf",
            "e-tron",
            "id.",
            "enyaq",
            "born",
            "ioniq 5",
            "ioniq 6",
            "ioniq 9",
            "model 3",
            "model y",
            "model s",
            "model x",
            "eqc",
            "eqa",
            "eqb",
            "eqe",
            "eqs",
            "eqv",
            "ix ",
            "i3",
            "i4",
            "i5",
            "i7",
            "ix1",
            "ix3",
            "leaf",
            "zoe",
            "twingo e",
            "spring",
            "e-208",
            "e-2008",
            "e-c3",
            "e-c4",
            "ampera-e",
            "soul ev",
            "niro ev",
            "ev6",
            "ev9",
            "ev3",
            "ev4",
            "mx-30",
            "bz4x",
            "solterra",
            "ariya",
            "mach-e",
            "id.3",
            "id.4",
            "id.5",
            "id.7",
            "id. buzz",
            "kona electric",
            "500e",
            "elroq",
        )
    ) and "hybrid" not in t and "phev" not in t and "i.v" not in t and "plug" not in t:
        if "hybrid" in t or "phev" in t or "plugin" in t or "plug-in" in t or " i.v" in t:
            pass
        elif re.search(r"\b(tdi|tsi|tfsi|mpi|dci|cdti|crdi|ecoboost|tce|gdi)\b", t):
            pass
        else:
            if "kW (elektromobil)" in text or "elektromobil" in t or re.search(
                r"\b(id\.|eq[abcse]|e-tron|enyaq|elroq|born|leaf|zoe|ev[0-9]|model [sxy3])\b", t
            ):
                return "electric"
    if any(k in t for k in ("phev", "plug-in", "plugin", "e-hybrid", "recharge twin", "i.v phev")):
        return "phev"
    if any(k in t for k in ("hybrid", " i.v", " e-tech", "hse", "hev", "mhev", "mild")):
        if any(k in t for k in ("phev", "plug")):
            return "phev"
        return "hybrid"
    if any(k in t for k in ("g-tec", "tgi", "cng", "metano", "earth dream cng")):
        return "cng"
    if "lpg" in t or "autogas" in t:
        return "lpg"
    if any(
        k in t
        for k in (
            "tdi",
            "sdi",
            "cdi",
            "dci",
            "cdti",
            "crdi",
            "tdci",
            "hdi",
            "bluehdi",
            "jtd",
            "jtdm",
            "mjet",
            "skyactiv-d",
            "d-4d",
            "d4d",
            "did",
            "di-d",
            "crd",
            "multijet",
            "qashqai dci",
            "x-trail dci",
            "om6",
            "om4",
            "om5",
            "n47",
            "n57",
            "b47",
            "b57",
            "d20",
            "d30",
        )
    ) or re.search(r"\b\d{3}d\b", t) or re.search(r"\b(tdi|hdi|dci|cdti)\b", t):
        return "diesel"
    return "petrol"


def detect_drive(text: str, brand: str) -> str:
    t = text.lower()
    if any(
        k in t
        for k in (
            "4x4",
            "4motion",
            "quattro",
            "xdrive",
            "4wd",
            "awd",
            "4drive",
            "haldex",
            "4matic",
            "all4",
            "syncro",
            "super select",
            "sh-awd",
            "s-awt",
            "x-trail 4",
            "all-wheel",
            "4×4",
        )
    ):
        return "awd"
    if brand in {"BMW", "Mercedes", "Porsche", "Jaguar", "Lexus", "Alfa Romeo", "Maserati"}:
        if any(k in t for k in ("xdrive", "4matic", "quattro")):
            return "awd"
        # many modern BMW/MB are rwd or awd; default rwd for classic
        if re.search(r"\b(1 series|2 series|a-class|b-class|cla|gla|glc|x1|x2)\b", t):
            return "fwd" if "a-class" in t or "b-class" in t or "cla" in t else "rwd"
        return "rwd"
    return "fwd"


YEAR_RE = re.compile(r"(\d{4})\s*[-–]\s*(\d{4}|\+)\s*$")
YEAR_PLUS_RE = re.compile(r"(\d{4})\s*\+\s*$")
YEAR_SINGLE_RE = re.compile(r"(\d{4})\s*$")
KW_RE = re.compile(r"(\d+(?:[.,]\d+)?)\s*kW", re.I)
DISP_RE = re.compile(r"\b(\d\.\d)\b")


def parse_entry(entry: str) -> dict | None:
    code_match = re.search(r"\[([A-Z0-9,\s\-\./]*)\]", entry)
    codes = []
    if code_match:
        codes = [c.strip() for c in code_match.group(1).split(",") if c.strip()]
    brand = next((b for b in KNOWN_BRANDS if entry.startswith(b + " ")), None)
    if not brand:
        return None
    if brand == "Citroen":
        brand = "Citroën"
    if brand == "MINI":
        brand = "Mini"
    if brand == "Mercedes-Benz":
        brand = "Mercedes"
    clean = entry[len(brand) + 1 :]
    if code_match:
        clean = clean.replace(code_match.group(0), "").strip()
    year_from = None
    year_to = None
    ym = YEAR_RE.search(clean)
    if ym:
        year_from = int(ym.group(1))
        year_to = None if ym.group(2) == "+" else int(ym.group(2))
        clean = clean[: ym.start()].strip()
    else:
        ym = YEAR_PLUS_RE.search(clean)
        if ym:
            year_from = int(ym.group(1))
            year_to = None
            clean = clean[: ym.start()].strip()
        else:
            ym = YEAR_SINGLE_RE.search(clean)
            if ym:
                year_from = int(ym.group(1))
                year_to = int(ym.group(1))
                clean = clean[: ym.start()].strip()
    tokens = clean.split()
    if not tokens:
        return None
    model, skip = detect_multi_word_model(brand, tokens)
    rest = tokens[skip:]
    motor_idx = -1
    for i, t in enumerate(rest):
        if re.match(r"^\d+\.\d+", t) or re.match(r"^\d+(?:i|d|D|T|si|ti)", t):
            motor_idx = i
            break
    if motor_idx == -1:
        for i, t in enumerate(rest):
            if t.isdigit() and 40 <= int(t) <= 900:
                motor_idx = i
                break
    if motor_idx == -1:
        generation = ""
        variant = " ".join(rest)
    else:
        generation = " ".join(rest[:motor_idx])
        variant = " ".join(rest[motor_idx:])
    kw = None
    mkw = KW_RE.search(entry)
    if mkw:
        kw = int(float(mkw.group(1).replace(",", ".")))
    disp = None
    md = DISP_RE.search(variant)
    if md:
        disp = md.group(1)
    fuel = detect_fuel(entry)
    drive = detect_drive(entry, brand)
    label = entry
    return {
        "brand": brand,
        "model": model,
        "generation": generation,
        "variant": variant,
        "codes": codes,
        "yearFrom": year_from,
        "yearTo": year_to,
        "fuel": fuel,
        "drive": drive,
        "powerKw": kw,
        "displacement": disp,
        "label": label,
    }


# Extra 2022–2026 + missing-brand coverage (EU/CZ workshop reality)
EXTRAS = [
    # Škoda 2024+
    "Škoda Elroq 55 125 kW (elektromobil) 2024+",
    "Škoda Elroq 60 150 kW (elektromobil) 2024+",
    "Škoda Elroq 85 210 kW (elektromobil) 2024+",
    "Škoda Elroq 85x 4x4 210 kW (elektromobil) 2025+",
    "Škoda Enyaq Coupe RS 250 kW (elektromobil) 2022+",
    "Škoda Enyaq 85 210 kW (elektromobil) 2025+",
    "Škoda Enyaq 85x 4x4 210 kW (elektromobil) 2025+",
    "Škoda Kodiaq III 1.5 TSI mHEV 110 kW [DXDB] 2024+",
    "Škoda Kodiaq III 2.0 TSI 4x4 150 kW [DXEB] 2024+",
    "Škoda Kodiaq III 2.0 TDI 4x4 142 kW [DXVA] 2024+",
    "Škoda Kodiaq III iV PHEV 150 kW 2024+",
    "Škoda Superb IV 1.5 TSI mHEV 110 kW [DXDB] 2024+",
    "Škoda Superb IV 2.0 TSI 4x4 150 kW [DXEB] 2024+",
    "Škoda Superb IV 2.0 TDI 142 kW [DXVA] 2024+",
    "Škoda Superb IV iV PHEV 150 kW 2024+",
    "Škoda Octavia IV 1.5 TSI mHEV 110 kW [DXDB] 2024+",
    "Škoda Octavia IV 2.0 TSI 150 kW [DNFC] 2024+",
    "Škoda Octavia IV RS 2.0 TSI 195 kW [DNFC] 2024+",
    "Škoda Octavia IV 2.0 TDI 110 kW [DTUA] 2024+",
    "Škoda Octavia IV 2.0 TDI 4x4 147 kW [DTUB] 2024+",
    "Škoda Scala 1.0 TSI 85 kW [DLAA] 2024+",
    "Škoda Kamiq 1.0 TSI 85 kW [DLAA] 2024+",
    "Škoda Fabia IV 1.0 TSI 85 kW [DLAA] 2024+",
    "Škoda Karoq 1.5 TSI 110 kW [DPCA] 2022+",
    "Škoda Karoq 2.0 TDI 4x4 110 kW [DTRB] 2022+",
    # VW 2023+
    "VW Tiguan III 1.5 eTSI 110 kW [DXDB] 2024+",
    "VW Tiguan III 2.0 TSI 4Motion 150 kW [DXEB] 2024+",
    "VW Tiguan III 2.0 TDI 4Motion 142 kW [DXVA] 2024+",
    "VW Tiguan III eHybrid 200 kW 2024+",
    "VW Passat B9 1.5 eTSI 110 kW [DXDB] 2024+",
    "VW Passat B9 2.0 TSI 4Motion 195 kW 2024+",
    "VW Passat B9 2.0 TDI 142 kW [DXVA] 2024+",
    "VW Passat B9 eHybrid 200 kW 2024+",
    "VW Tayron 1.5 eTSI 110 kW 2025+",
    "VW Tayron 2.0 TDI 4Motion 142 kW 2025+",
    "VW Golf VIII 1.5 eTSI 85 kW [DUSA] 2024+",
    "VW Golf VIII 2.0 TSI GTI 195 kW [DNFC] 2024+",
    "VW Golf VIII R 2.0 TSI 4Motion 245 kW [DNFC] 2024+",
    "VW Golf VIII 2.0 TDI 110 kW [DTUA] 2024+",
    "VW ID.3 Pro 150 kW (elektromobil) 2023+",
    "VW ID.3 GTX 210 kW (elektromobil) 2024+",
    "VW ID.4 GTX 250 kW (elektromobil) 2024+",
    "VW ID.5 GTX 250 kW (elektromobil) 2024+",
    "VW ID.7 Pro 210 kW (elektromobil) 2023+",
    "VW ID.7 GTX 250 kW (elektromobil) 2024+",
    "VW ID. Buzz GTX 250 kW (elektromobil) 2024+",
    "VW ID. Buzz Cargo 150 kW (elektromobil) 2022+",
    "VW Caddy V 2.0 TDI 90 kW [DTRB] 2021+",
    "VW California 2.0 TDI 110 kW [DTUA] 2024+",
    "VW Amarok III 2.0 TDI 4Motion 151 kW 2023+",
    "VW Amarok III 3.0 TDI V6 4Motion 177 kW 2023+",
    "VW Transporter T7 2.0 TDI 110 kW 2025+",
    # Audi
    "Audi A3 8Y 1.5 TFSI 110 kW [DXDB] 2024+",
    "Audi A3 8Y 2.0 TDI 110 kW [DTUA] 2024+",
    "Audi S3 8Y 2.0 TFSI quattro 245 kW [DNFC] 2024+",
    "Audi A4 B10 2.0 TDI 150 kW 2025+",
    "Audi A5 B10 2.0 TFSI 150 kW 2024+",
    "Audi A5 B10 2.0 TDI 150 kW 2024+",
    "Audi A6 C9 e-tron 270 kW (elektromobil) 2025+",
    "Audi Q5 GU 2.0 TDI quattro 150 kW 2025+",
    "Audi Q6 e-tron 285 kW (elektromobil) 2024+",
    "Audi Q8 e-tron 300 kW (elektromobil) 2023+",
    "Audi e-tron GT RS 680 kW (elektromobil) 2024+",
    "Audi SQ8 e-tron 370 kW (elektromobil) 2023+",
    # Cupra / Seat
    "Cupra Formentor 1.5 eTSI 110 kW [DXDB] 2024+",
    "Cupra Formentor VZ 2.0 TSI 4Drive 245 kW [DNFC] 2024+",
    "Cupra Leon VZ 2.0 TSI 221 kW [DNFC] 2024+",
    "Cupra Terramar 1.5 eTSI 110 kW 2024+",
    "Cupra Terramar 2.0 TDI 4Drive 142 kW 2024+",
    "Cupra Terramar e-Hybrid 200 kW 2024+",
    "Cupra Tavascan 210 kW (elektromobil) 2024+",
    "Cupra Tavascan VZ 250 kW (elektromobil) 2024+",
    "Cupra Born VZ 240 kW (elektromobil) 2024+",
    "Seat Leon IV 1.5 eTSI 110 kW [DXDB] 2024+",
    "Seat Leon IV 2.0 TDI 110 kW [DTUA] 2024+",
    "Seat Ateca 1.5 TSI 110 kW [DPCA] 2021+",
    "Seat Ibiza V 1.0 TSI 85 kW [DLAA] 2022+",
    "Seat Arona 1.0 TSI 85 kW [DLAA] 2022+",
    # BMW Neue Klasse / 2023+
    "BMW 1 Series F70 120i 125 kW [B48B20] 2024+",
    "BMW 1 Series F70 120d 110 kW [B47D20] 2024+",
    "BMW 1 Series F70 M135 221 kW [B48B20] 2024+",
    "BMW 2 Series Gran Coupe F74 220i 135 kW [B48] 2025+",
    "BMW 5 Series G60 520i 153 kW [B48] 2023+",
    "BMW 5 Series G60 520d 145 kW [B47] 2023+",
    "BMW 5 Series G60 530e PHEV 220 kW [B48] 2023+",
    "BMW 5 Series G60 i5 eDrive40 250 kW (elektromobil) 2023+",
    "BMW 5 Series G60 i5 M60 xDrive 442 kW (elektromobil) 2023+",
    "BMW X1 U11 20i 125 kW [B48] 2022+",
    "BMW X1 U11 20d 120 kW [B47] 2022+",
    "BMW X1 U11 iX1 xDrive30 230 kW (elektromobil) 2022+",
    "BMW X2 U10 20i 125 kW [B48] 2024+",
    "BMW X2 U10 iX2 xDrive30 230 kW (elektromobil) 2024+",
    "BMW X3 G45 20d 145 kW [B47] 2024+",
    "BMW X3 G45 30e PHEV 220 kW 2024+",
    "BMW XM 480 kW PHEV [S68] 2023+",
    "BMW i4 eDrive40 250 kW (elektromobil) 2021+",
    "BMW i4 M50 400 kW (elektromobil) 2022+",
    "BMW i5 eDrive40 250 kW (elektromobil) 2023+",
    "BMW i7 xDrive60 400 kW (elektromobil) 2022+",
    "BMW iX xDrive40 240 kW (elektromobil) 2021+",
    "BMW iX xDrive50 385 kW (elektromobil) 2021+",
    "BMW iX M60 455 kW (elektromobil) 2022+",
    # Mercedes
    "Mercedes A-Class W177 A200 120 kW [M282] 2023+",
    "Mercedes A-Class W177 A180 d 85 kW [OM654] 2023+",
    "Mercedes CLA C118 200 120 kW [M282] 2023+",
    "Mercedes CLE C236 300 190 kW [M254] 2023+",
    "Mercedes CLE C236 220 d 145 kW [OM654] 2024+",
    "Mercedes C-Class W206 C220 d 147 kW [OM654] 2021+",
    "Mercedes C-Class W206 C300 e PHEV 230 kW [M254] 2022+",
    "Mercedes E-Class W214 E220 d 145 kW [OM654] 2023+",
    "Mercedes E-Class W214 E300 e PHEV 230 kW 2024+",
    "Mercedes GLC X254 220 d 145 kW [OM654] 2022+",
    "Mercedes GLC X254 300 e PHEV 230 kW 2023+",
    "Mercedes EQA 250 140 kW (elektromobil) 2021+",
    "Mercedes EQB 300 4MATIC 168 kW (elektromobil) 2021+",
    "Mercedes EQC 400 4MATIC 300 kW (elektromobil) 2019-2023",
    "Mercedes EQE 350 215 kW (elektromobil) 2022+",
    "Mercedes EQS 450 245 kW (elektromobil) 2021+",
    "Mercedes eSprinter 150 kW (elektromobil) 2024+",
    "Mercedes Vito W447 2.0 CDI 120 kW [OM654] 2021+",
    "Mercedes Sprinter W907 2.0 CDI 125 kW [OM654] 2021+",
    # Ford
    "Ford Puma 1.0 EcoBoost mHEV 92 kW [B7DA] 2020+",
    "Ford Puma 1.0 EcoBoost mHEV 114 kW [B7JB] 2020+",
    "Ford Puma Gen-E 125 kW (elektromobil) 2024+",
    "Ford Kuga III 1.5 EcoBoost 110 kW 2020+",
    "Ford Kuga III 2.5 Duratec PHEV 165 kW 2020+",
    "Ford Kuga III 2.0 EcoBlue 140 kW 2020+",
    "Ford Focus IV 1.0 EcoBoost 92 kW 2022+",
    "Ford Focus IV 1.5 EcoBlue 88 kW 2022+",
    "Ford Explorer EV 210 kW (elektromobil) 2024+",
    "Ford Capri EV 210 kW (elektromobil) 2024+",
    "Ford Ranger IV 2.0 EcoBlue 4x4 125 kW 2023+",
    "Ford Ranger IV 3.0 V6 EcoBlue 4x4 184 kW 2023+",
    "Ford Tourneo Custom 2.0 EcoBlue 100 kW 2024+",
    "Ford Transit Custom 2.0 EcoBlue 100 kW 2024+",
    # Toyota / Lexus
    "Toyota Yaris IV 1.5 Hybrid 85 kW [M15A-FXE] 2020+",
    "Toyota Yaris Cross 1.5 Hybrid 85 kW [M15A-FXE] 2021+",
    "Toyota Yaris Cross 1.5 Hybrid AWD 96 kW 2021+",
    "Toyota Corolla XII 1.8 Hybrid 103 kW [2ZR-FXE] 2019+",
    "Toyota Corolla XII 2.0 Hybrid 144 kW [M20A-FXS] 2019+",
    "Toyota Corolla Cross 2.0 Hybrid 145 kW [M20A-FXS] 2022+",
    "Toyota C-HR II 1.8 Hybrid 103 kW 2023+",
    "Toyota C-HR II 2.0 Hybrid 145 kW 2023+",
    "Toyota C-HR II PHEV 164 kW 2024+",
    "Toyota RAV4 V 2.5 Hybrid 163 kW [A25A-FXS] 2019+",
    "Toyota RAV4 V 2.5 PHEV 225 kW 2020+",
    "Toyota bZ4X 150 kW (elektromobil) 2022+",
    "Toyota bZ4X AWD 160 kW (elektromobil) 2022+",
    "Toyota Urban Cruiser 2 85 kW (elektromobil) 2025+",
    "Toyota Hilux 2.8 D-4D 4x4 150 kW [1GD-FTV] 2021+",
    "Toyota Proace City 1.5 BlueHDi 75 kW 2020+",
    "Toyota Proace 2.0 D 106 kW 2020+",
    "Lexus LBX 1.5 Hybrid 100 kW 2024+",
    "Lexus NX 350h 2.5 Hybrid 179 kW 2022+",
    "Lexus NX 450h+ PHEV 227 kW 2022+",
    "Lexus RZ 450e 230 kW (elektromobil) 2023+",
    "Lexus UX 300e 150 kW (elektromobil) 2020+",
    # Hyundai / Kia / Genesis
    "Hyundai i20 III 1.0 T-GDI 74 kW [G3LE] 2020+",
    "Hyundai i30 III 1.5 T-GDI 117 kW 2020+",
    "Hyundai i30 III 1.6 CRDi 100 kW 2020+",
    "Hyundai Tucson NX4 1.6 T-GDI 110 kW [G4FP] 2021+",
    "Hyundai Tucson NX4 1.6 T-GDI Hybrid 169 kW 2021+",
    "Hyundai Tucson NX4 1.6 CRDi 100 kW 2021+",
    "Hyundai Santa Fe V 1.6 T-GDI Hybrid 160 kW 2024+",
    "Hyundai Santa Fe V 1.6 T-GDI PHEV 186 kW 2024+",
    "Hyundai Kona II 1.6 T-GDI Hybrid 104 kW 2023+",
    "Hyundai Kona II Electric 160 kW (elektromobil) 2023+",
    "Hyundai Inster 71 kW (elektromobil) 2025+",
    "Hyundai Inster 85 kW (elektromobil) 2025+",
    "Hyundai Ioniq 5 N 478 kW (elektromobil) 2023+",
    "Hyundai Ioniq 6 168 kW (elektromobil) 2023+",
    "Hyundai Ioniq 9 230 kW (elektromobil) 2025+",
    "Kia Ceed CD 1.5 T-GDI 118 kW 2021+",
    "Kia Ceed CD 1.6 CRDi 100 kW 2020+",
    "Kia Sportage NQ5 1.6 T-GDI 132 kW 2022+",
    "Kia Sportage NQ5 1.6 T-GDI Hybrid 169 kW 2022+",
    "Kia Sportage NQ5 1.6 CRDi 100 kW 2022+",
    "Kia Niro II 1.6 GDI Hybrid 104 kW 2022+",
    "Kia Niro II EV 150 kW (elektromobil) 2022+",
    "Kia EV3 150 kW (elektromobil) 2024+",
    "Kia EV4 150 kW (elektromobil) 2025+",
    "Kia EV6 GT 430 kW (elektromobil) 2022+",
    "Kia EV9 283 kW (elektromobil) 2023+",
    "Kia Sorento IV 1.6 T-GDI Hybrid 169 kW 2021+",
    "Kia Picanto III 1.0 MPI 49 kW 2024+",
    "Genesis GV60 360 kW (elektromobil) 2022+",
    "Genesis GV70 2.5 T-GDI 224 kW 2021+",
    "Genesis GV70 Electrified 360 kW (elektromobil) 2022+",
    "Genesis G80 Electrified 272 kW (elektromobil) 2022+",
    # Renault / Dacia / Alpine / Nissan
    "Renault Clio V 1.0 TCe 67 kW [H5Dt] 2019+",
    "Renault Clio V 1.6 E-Tech Hybrid 105 kW 2020+",
    "Renault Clio V 1.5 Blue dCi 85 kW [K9K] 2019+",
    "Renault Captur II 1.3 TCe 103 kW [H5Ht] 2020+",
    "Renault Captur II 1.6 E-Tech Hybrid 105 kW 2020+",
    "Renault Austral 1.2 E-Tech Hybrid 146 kW 2022+",
    "Renault Austral 1.3 TCe mHEV 116 kW [H5Ht] 2022+",
    "Renault Rafale 1.2 E-Tech Hybrid 147 kW 2024+",
    "Renault Rafale 1.2 E-Tech PHEV 220 kW 2024+",
    "Renault Scenic E-Tech 160 kW (elektromobil) 2024+",
    "Renault 5 E-Tech 110 kW (elektromobil) 2024+",
    "Renault 4 E-Tech 110 kW (elektromobil) 2025+",
    "Renault Megane E-Tech 160 kW (elektromobil) 2022+",
    "Renault Arkana 1.3 TCe 103 kW [H5Ht] 2021+",
    "Renault Arkana 1.6 E-Tech Hybrid 105 kW 2021+",
    "Renault Trafic IV 2.0 dCi 110 kW 2022+",
    "Dacia Sandero III 1.0 TCe 67 kW [H4D] 2021+",
    "Dacia Sandero III 1.0 ECO-G LPG 74 kW 2021+",
    "Dacia Duster III 1.2 TCe Hybrid 104 kW 2024+",
    "Dacia Duster III 1.6 ECO-G LPG 4x4 74 kW 2024+",
    "Dacia Duster III 1.2 TCe 4x4 96 kW 2024+",
    "Dacia Bigster 1.2 TCe Hybrid 116 kW 2025+",
    "Dacia Bigster 1.2 TCe 4x4 96 kW 2025+",
    "Dacia Jogger 1.6 Hybrid 103 kW 2023+",
    "Dacia Spring 48 kW (elektromobil) 2021+",
    "Dacia Spring 65 kW (elektromobil) 2024+",
    "Alpine A110 1.8 TCe 221 kW [M5Pt] 2017+",
    "Alpine A290 160 kW (elektromobil) 2024+",
    "Nissan Qashqai III 1.3 DIG-T 116 kW [HR13DDT] 2021+",
    "Nissan Qashqai III e-Power 140 kW 2022+",
    "Nissan Juke II 1.0 DIG-T 84 kW [HR10DDT] 2019+",
    "Nissan Juke II Hybrid 105 kW 2022+",
    "Nissan Ariya 178 kW (elektromobil) 2022+",
    "Nissan X-Trail IV e-Power 157 kW 2022+",
    "Nissan Townstar 1.3 TCe 96 kW 2022+",
    # Peugeot / Citroën / DS / Opel / Fiat / Alfa / Jeep
    "Peugeot 208 II 1.2 PureTech 74 kW [EB2ADTD] 2019+",
    "Peugeot 208 II 1.5 BlueHDi 75 kW [DV5] 2019+",
    "Peugeot 208 II e-208 100 kW (elektromobil) 2020+",
    "Peugeot 2008 II 1.2 PureTech 96 kW 2020+",
    "Peugeot 2008 II e-2008 115 kW (elektromobil) 2020+",
    "Peugeot 308 III 1.2 PureTech 96 kW 2021+",
    "Peugeot 308 III 1.5 BlueHDi 96 kW 2021+",
    "Peugeot 308 III Hybrid 132 kW PHEV 2021+",
    "Peugeot 3008 III 1.2 Hybrid 100 kW 2024+",
    "Peugeot 3008 III e-3008 157 kW (elektromobil) 2024+",
    "Peugeot 5008 III 1.2 Hybrid 100 kW 2024+",
    "Peugeot 5008 III e-5008 157 kW (elektromobil) 2024+",
    "Peugeot 508 II 1.6 PureTech 133 kW [EP6FADTX] 2018+",
    "Peugeot 508 II 1.5 BlueHDi 96 kW 2018+",
    "Peugeot 508 II Hybrid 165 kW PHEV 2020+",
    "Peugeot Partner III 1.5 BlueHDi 75 kW 2019+",
    "Peugeot Expert 2.0 BlueHDi 106 kW 2020+",
    "Citroën C3 IV 1.2 PureTech 74 kW 2024+",
    "Citroën C3 IV ë-C3 83 kW (elektromobil) 2024+",
    "Citroën C4 III 1.2 PureTech 96 kW 2021+",
    "Citroën C4 III ë-C4 100 kW (elektromobil) 2021+",
    "Citroën C5 Aircross 1.2 PureTech 96 kW 2022+",
    "Citroën C5 Aircross Hybrid 165 kW PHEV 2020+",
    "Citroën C5 X 1.2 PureTech 96 kW 2022+",
    "Citroën C5 X Hybrid 165 kW PHEV 2022+",
    "Citroën Berlingo III 1.5 BlueHDi 75 kW 2018+",
    "DS 3 1.2 PureTech 96 kW 2019+",
    "DS 3 E-Tense 115 kW (elektromobil) 2020+",
    "DS 4 1.2 PureTech 96 kW 2021+",
    "DS 7 1.6 PureTech 165 kW PHEV 2022+",
    "DS 9 1.6 PureTech 165 kW PHEV 2021+",
    "Opel Corsa F 1.2 Turbo 74 kW 2019+",
    "Opel Corsa F 1.5 Diesel 75 kW 2019+",
    "Opel Corsa F-e 100 kW (elektromobil) 2020+",
    "Opel Mokka B 1.2 Turbo 96 kW 2021+",
    "Opel Mokka-e 100 kW (elektromobil) 2021+",
    "Opel Astra L 1.2 Turbo 96 kW 2022+",
    "Opel Astra L 1.6 Hybrid 132 kW PHEV 2022+",
    "Opel Grandland II 1.2 Hybrid 100 kW 2024+",
    "Opel Frontera 1.2 Hybrid 74 kW 2024+",
    "Opel Frontera Electric 83 kW (elektromobil) 2024+",
    "Opel Combo E 1.5 Diesel 75 kW 2018+",
    "Opel Vivaro C 2.0 Diesel 106 kW 2019+",
    "Fiat 600 1.2 Hybrid 74 kW 2023+",
    "Fiat 600e 115 kW (elektromobil) 2023+",
    "Fiat Grande Panda 1.2 Hybrid 74 kW 2024+",
    "Fiat Grande Panda Electric 83 kW (elektromobil) 2024+",
    "Fiat 500e 87 kW (elektromobil) 2020+",
    "Fiat Tipo 1.0 T3 74 kW 2021+",
    "Fiat Doblo III 1.5 Diesel 75 kW 2022+",
    "Abarth 500e 114 kW (elektromobil) 2023+",
    "Abarth 600e 177 kW (elektromobil) 2024+",
    "Alfa Romeo Junior 1.2 Hybrid 100 kW 2024+",
    "Alfa Romeo Junior Elettrica 115 kW (elektromobil) 2024+",
    "Alfa Romeo Junior Veloce 207 kW (elektromobil) 2024+",
    "Alfa Romeo Tonale 1.5 Hybrid 96 kW 2022+",
    "Alfa Romeo Tonale 1.3 PHEV 206 kW 2022+",
    "Alfa Romeo Giulia 2.0 Turbo 206 kW [GME] 2023+",
    "Alfa Romeo Stelvio 2.0 Turbo Q4 206 kW 2023+",
    "Jeep Avenger 1.2 Turbo 74 kW 2023+",
    "Jeep Avenger Electric 115 kW (elektromobil) 2023+",
    "Jeep Compass II 1.5 Hybrid 96 kW 2022+",
    "Jeep Compass II 1.3 PHEV 4xe 176 kW 2020+",
    "Jeep Renegade 1.3 PHEV 4xe 176 kW 2020+",
    "Jeep Wrangler JL 2.0 Turbo 4xe 280 kW PHEV 2021+",
    # Volvo / Polestar
    "Volvo EX30 Single Motor 200 kW (elektromobil) 2024+",
    "Volvo EX30 Twin Motor 315 kW (elektromobil) 2024+",
    "Volvo EX90 Twin Motor 300 kW (elektromobil) 2024+",
    "Volvo EC40 185 kW (elektromobil) 2022+",
    "Volvo XC40 Recharge 175 kW (elektromobil) 2021+",
    "Volvo XC60 II 2.0 B4 145 kW [B420T] 2022+",
    "Volvo XC60 II 2.0 B5 184 kW 2022+",
    "Volvo XC60 II T6 PHEV 257 kW 2022+",
    "Volvo XC90 II B5 183 kW 2022+",
    "Volvo XC90 II T8 PHEV 335 kW 2022+",
    "Volvo V60 II B4 145 kW 2022+",
    "Volvo V90 B5 183 kW 2022+",
    "Polestar 2 Long Range 220 kW (elektromobil) 2020+",
    "Polestar 2 Performance 350 kW (elektromobil) 2021+",
    "Polestar 3 360 kW (elektromobil) 2024+",
    "Polestar 4 400 kW (elektromobil) 2024+",
    # Mazda / Honda / Subaru / Suzuki / Mitsubishi
    "Mazda 2 Hybrid 1.5 85 kW 2022+",
    "Mazda 3 BP 2.0 Skyactiv-G 110 kW [PE-VPS] 2019+",
    "Mazda 3 BP 2.0 Skyactiv-X 132 kW 2019+",
    "Mazda CX-30 2.0 Skyactiv-G 110 kW 2019+",
    "Mazda CX-30 2.0 Skyactiv-X 132 kW 2020+",
    "Mazda CX-5 KF 2.0 Skyactiv-G 121 kW 2022+",
    "Mazda CX-5 KF 2.2 Skyactiv-D 135 kW 2017+",
    "Mazda CX-60 3.3 e-Skyactiv D 187 kW 2022+",
    "Mazda CX-60 PHEV 241 kW 2022+",
    "Mazda CX-80 3.3 e-Skyactiv D 187 kW 2024+",
    "Mazda MX-5 ND 2.0 Skyactiv-G 135 kW 2019+",
    "Mazda 6e 190 kW (elektromobil) 2025+",
    "Honda Civic XI 2.0 e:HEV 135 kW [LFC] 2022+",
    "Honda ZR-V 2.0 e:HEV 135 kW 2023+",
    "Honda CR-V VI 2.0 e:HEV 148 kW 2023+",
    "Honda CR-V VI e:PHEV 151 kW 2023+",
    "Honda e:Ny1 150 kW (elektromobil) 2023+",
    "Honda Jazz IV 1.5 e:HEV 79 kW 2020+",
    "Honda HR-V III 1.5 e:HEV 96 kW 2021+",
    "Subaru Crosstrek 2.0 e-Boxer 100 kW 2024+",
    "Subaru Forester VI 2.0 e-Boxer 100 kW 2025+",
    "Subaru Solterra 160 kW (elektromobil) 2022+",
    "Subaru Outback VI 2.5 124 kW 2021+",
    "Suzuki Swift VI 1.2 DualJet Hybrid 61 kW 2024+",
    "Suzuki Vitara 1.4 BoosterJet Hybrid 95 kW 2020+",
    "Suzuki S-Cross 1.4 BoosterJet Hybrid 95 kW 2022+",
    "Suzuki e Vitara 95 kW (elektromobil) 2025+",
    "Suzuki Jimny 1.5 AllGrip 75 kW [K15B] 2018+",
    "Mitsubishi ASX II 1.3 DIG-T 116 kW 2023+",
    "Mitsubishi ASX II 1.6 Hybrid 116 kW 2023+",
    "Mitsubishi Colt VII 1.0 TCe 67 kW 2023+",
    "Mitsubishi Outlander IV PHEV 225 kW 2025+",
    "Mitsubishi L200 2.4 DI-D 4x4 135 kW 2019+",
    # Porsche
    "Porsche Macan Electric 300 kW (elektromobil) 2024+",
    "Porsche Macan Turbo Electric 470 kW (elektromobil) 2024+",
    "Porsche Cayenne Electric 2026+",
    "Porsche 911 992 Carrera 3.0 290 kW [DBA] 2019+",
    "Porsche 911 992 Carrera S 3.0 331 kW 2019+",
    "Porsche 911 992 GT3 4.0 375 kW 2021+",
    "Porsche Cayenne III 3.0 V6 250 kW 2018+",
    "Porsche Cayenne III E-Hybrid 340 kW 2019+",
    "Porsche Panamera III 2.9 V6 260 kW 2024+",
    "Porsche Taycan 300 kW (elektromobil) 2020+",
    "Porsche Taycan Turbo S 560 kW (elektromobil) 2020+",
    "Porsche 718 Cayman GTS 2.5 269 kW 2018+",
    "Porsche 718 Boxster GTS 2.5 269 kW 2018+",
    # Mini / Smart
    "Mini Cooper J01 1.5 115 kW 2024+",
    "Mini Cooper SE J01 160 kW (elektromobil) 2024+",
    "Mini Countryman U25 1.5 125 kW 2024+",
    "Mini Countryman U25 SE ALL4 230 kW (elektromobil) 2024+",
    "Mini Aceman SE 160 kW (elektromobil) 2024+",
    "Smart #1 Pro 200 kW (elektromobil) 2023+",
    "Smart #1 Brabus 315 kW (elektromobil) 2023+",
    "Smart #3 200 kW (elektromobil) 2024+",
    "Smart #5 340 kW (elektromobil) 2025+",
    # Tesla
    "Tesla Model 3 Highland RWD 208 kW (elektromobil) 2023+",
    "Tesla Model 3 Highland Long Range 366 kW (elektromobil) 2024+",
    "Tesla Model 3 Performance 338 kW (elektromobil) 2024+",
    "Tesla Model Y RWD 220 kW (elektromobil) 2022+",
    "Tesla Model Y Long Range 378 kW (elektromobil) 2022+",
    "Tesla Model Y Juniper 220 kW (elektromobil) 2025+",
    "Tesla Model S Plaid 760 kW (elektromobil) 2021+",
    "Tesla Model X Plaid 760 kW (elektromobil) 2021+",
    "Tesla Cybertruck 600 kW (elektromobil) 2024+",
    # BYD / MG / GWM / Chinese
    "BYD Seal 230 kW (elektromobil) 2023+",
    "BYD Seal Excellence 390 kW (elektromobil) 2023+",
    "BYD Seal U 160 kW (elektromobil) 2024+",
    "BYD Seal U DM-i PHEV 174 kW 2024+",
    "BYD Atto 3 150 kW (elektromobil) 2022+",
    "BYD Dolphin 130 kW (elektromobil) 2023+",
    "BYD Tang 380 kW (elektromobil) 2022+",
    "BYD Han 380 kW (elektromobil) 2023+",
    "BYD Sealion 7 230 kW (elektromobil) 2025+",
    "MG 4 125 kW (elektromobil) 2022+",
    "MG 4 Trophy 180 kW (elektromobil) 2022+",
    "MG 4 XPower 320 kW (elektromobil) 2023+",
    "MG 5 115 kW (elektromobil) 2022+",
    "MG ZS EV 115 kW (elektromobil) 2022+",
    "MG HS 1.5 TGI 119 kW 2020+",
    "MG HS PHEV 190 kW 2021+",
    "MG 3 Hybrid 143 kW 2024+",
    "MG Cyberster 250 kW (elektromobil) 2024+",
    "MG S5 EV 170 kW (elektromobil) 2025+",
    "GWM Ora 03 126 kW (elektromobil) 2022+",
    "GWM Ora 07 178 kW (elektromobil) 2024+",
    "Haval H6 1.5 Turbo 4WD 179 kW Hybrid 2024+",
    "Haval Jolion 1.5 Turbo 110 kW 2023+",
    "Leapmotor T03 70 kW (elektromobil) 2024+",
    "Leapmotor C10 160 kW (elektromobil) 2024+",
    "Leapmotor C10 REEV 160 kW 2025+",
    "XPENG G6 210 kW (elektromobil) 2024+",
    "XPENG G9 230 kW (elektromobil) 2024+",
    "NIO EL6 360 kW (elektromobil) 2023+",
    "NIO ET5 360 kW (elektromobil) 2023+",
    "Zeekr X 315 kW (elektromobil) 2024+",
    "Zeekr 001 400 kW (elektromobil) 2023+",
    "Zeekr 7X 310 kW (elektromobil) 2025+",
    "Voyah Free 360 kW (elektromobil) 2023+",
    "VinFast VF8 300 kW (elektromobil) 2023+",
    "VinFast VF6 150 kW (elektromobil) 2024+",
    "Chery Omoda 5 1.6 TGDI 137 kW 2023+",
    "Chery Omoda 5 EV 150 kW (elektromobil) 2024+",
    "Jaecoo 7 1.6 TGDI 137 kW 2024+",
    "Jaecoo 7 SHS PHEV 255 kW 2025+",
    "Geely EX5 160 kW (elektromobil) 2025+",
    "Lynk & Co 01 1.5 PHEV 192 kW 2021+",
    "Maxus eDeliver 3 90 kW (elektromobil) 2021+",
    "Maxus T90 EV 130 kW (elektromobil) 2023+",
    "Ineos Grenadier 3.0 B58 210 kW [B58] 2022+",
    "Ineos Grenadier 3.0 B57 Diesel 183 kW [B57] 2022+",
    "KGM Torres 1.5 Turbo 120 kW 2023+",
    "KGM Torres EVX 152 kW (elektromobil) 2024+",
    "KGM Tivoli 1.5 Turbo 120 kW 2024+",
    "SsangYong Korando 1.5 Turbo 120 kW 2020+",
    "SsangYong Rexton 2.2 e-XDi 4x4 148 kW 2021+",
    "Isuzu D-Max 1.9 Ddi 4x4 120 kW 2020+",
    "MAN TGE 2.0 TDI 130 kW 2018+",
    "Iveco Daily 2.3 HPI 100 kW 2019+",
    "Iveco Daily 3.0 HPI 132 kW 2019+",
    "Iveco eDaily 90 kW (elektromobil) 2023+",
    # Land Rover / Jaguar
    "Land Rover Defender L663 2.0 D200 147 kW 2020+",
    "Land Rover Defender L663 3.0 D300 221 kW 2020+",
    "Land Rover Defender L663 P400e PHEV 297 kW 2020+",
    "Land Rover Defender L663 3.0 P400 294 kW 2020+",
    "Land Rover Discovery Sport 2.0 D200 150 kW 2020+",
    "Land Rover Range Rover Evoque L551 2.0 D165 120 kW 2019+",
    "Land Rover Range Rover Evoque L551 P300e PHEV 227 kW 2020+",
    "Land Rover Range Rover Velar 2.0 D200 150 kW 2021+",
    "Land Rover Range Rover Sport L461 3.0 D350 258 kW 2022+",
    "Land Rover Range Rover Sport L461 P440e PHEV 324 kW 2022+",
    "Land Rover Range Rover L460 3.0 D350 258 kW 2022+",
    "Land Rover Range Rover L460 P550e PHEV 405 kW 2022+",
    "Jaguar F-Pace 2.0 D200 150 kW 2021+",
    "Jaguar F-Pace P400e PHEV 297 kW 2021+",
    "Jaguar E-Pace 2.0 D165 120 kW 2021+",
    "Jaguar I-Pace 294 kW (elektromobil) 2018+",
    "Jaguar F-Type 5.0 V8 331 kW 2020+",
    # Others
    "Ferrari 296 GTB 610 kW PHEV [F163] 2022+",
    "Ferrari Purosangue 4.0 V8 533 kW 2023+",
    "Ferrari Roma Spider 3.9 V8 456 kW 2023+",
    "Ferrari 12Cilindri 6.5 V12 610 kW 2024+",
    "Lamborghini Revuelto 747 kW PHEV 2023+",
    "Lamborghini Urus S 4.0 V8 490 kW [DCB] 2022+",
    "Lamborghini Urus SE PHEV 588 kW 2024+",
    "Lamborghini Temerario 677 kW 2025+",
    "Maserati Grecale 2.0 221 kW 2022+",
    "Maserati Grecale Folgore 410 kW (elektromobil) 2023+",
    "Maserati GranTurismo Folgore 560 kW (elektromobil) 2023+",
    "Maserati MC20 3.0 V6 463 kW 2021+",
    "Bentley Bentayga 4.0 V8 404 kW 2020+",
    "Bentley Continental GT 4.0 V8 404 kW 2019+",
    "Rolls-Royce Spectre 430 kW (elektromobil) 2023+",
    "Aston Martin DB12 4.0 V8 500 kW 2023+",
    "Aston Martin Vantage 4.0 V8 489 kW 2024+",
    "Aston Martin DBX707 4.0 V8 520 kW 2022+",
    "Lotus Emira 2.0 M139 265 kW 2022+",
    "Lotus Eletre 450 kW (elektromobil) 2023+",
    "Lotus Emeya 450 kW (elektromobil) 2024+",
    "McLaren Artura 500 kW PHEV 2022+",
    "McLaren 750S 4.0 V8 552 kW 2023+",
    "Lucid Air Touring 460 kW (elektromobil) 2022+",
    "Rivian R1T 620 kW (elektromobil) 2022+",
    "Rivian R1S 620 kW (elektromobil) 2022+",
    "Cadillac Lyriq 255 kW (elektromobil) 2023+",
    "Cadillac Escalade IQ 560 kW (elektromobil) 2025+",
    "Chevrolet Corvette C8 6.2 V8 365 kW [LT2] 2020+",
    "Dodge Hornet 1.3 PHEV 177 kW 2023+",
    "RAM 1500 5.7 HEMI 291 kW 2019+",
    "Lada Vesta 1.6 78 kW [VAZ-21129] 2015+",
    "Lada Niva Travel 1.7 4x4 61 kW 2021+",
    "Saab 9-3 YS3F 2.0 T 154 kW [B207] 2003-2014",
    "Infiniti Q50 2.0 T 155 kW [M274] 2014-2020",
    "Infiniti QX50 2.0 VC-Turbo 200 kW 2018+",
    "Acura Integra 1.5 Turbo 149 kW 2023+",
    "Hummer EV 746 kW (elektromobil) 2022+",
]

# Complete model lists (picker coverage even without engine rows)
COMPLETE_MODELS: dict[str, list[str]] = {
    "Škoda": [
        "100", "105", "120", "130", "Favorit", "Forman", "Felicia", "Fabia", "Octavia",
        "Superb", "Roomster", "Yeti", "Rapid", "Citigo", "Kodiaq", "Karoq", "Kamiq",
        "Scala", "Enyaq", "Enyaq Coupe", "Elroq", "Kushaq", "Slavia", "Praktik",
        "Pickup", "1203", "105 S",
    ],
    "VW": [
        "Polo", "Golf", "Golf Plus", "Golf Sportsvan", "Golf Variant", "Jetta", "Passat",
        "Passat Variant", "Passat Alltrack", "Passat CC", "CC", "Arteon", "Arteon Shooting Brake",
        "Scirocco", "Beetle", "New Beetle", "Up", "Fox", "Lupo", "Bora", "Vento",
        "Sharan", "Touran", "Tiguan", "Tiguan Allspace", "T-Roc", "T-Cross", "Taigo",
        "Tayron", "Touareg", "Atlas", "ID.3", "ID.4", "ID.5", "ID.7", "ID. Buzz",
        "Caddy", "Caddy Maxi", "Caddy Life", "Transporter", "Multivan", "Caravelle",
        "California", "Crafter", "Amarok", "LT", "Phaeton", "Eos", "Taro",
    ],
    "Audi": [
        "A1", "A2", "A3", "A4", "A4 Allroad", "A4 Avant", "A5", "A6", "A6 Allroad",
        "A6 Avant", "A6 e-tron", "A7", "A8", "Q2", "Q3", "Q4 e-tron", "Q5", "Q6 e-tron",
        "Q7", "Q8", "Q8 e-tron", "TT", "TTS", "TT RS", "R8", "e-tron", "e-tron GT",
        "RS3", "RS4", "RS5", "RS6", "RS7", "RS Q3", "RS Q8", "S1", "S3", "S4", "S5",
        "S6", "S7", "S8", "SQ5", "SQ7", "SQ8", "80", "90", "100", "200", "Cabriolet",
    ],
    "Seat": [
        "Ibiza", "Leon", "Leon ST", "Toledo", "Cordoba", "Altea", "Altea XL", "Alhambra",
        "Exeo", "Mii", "Arona", "Ateca", "Tarraco", "Arosa", "Inca", "Malaga", "Marbella",
    ],
    "Cupra": [
        "Leon", "Formentor", "Ateca", "Born", "Tavascan", "Terramar", "Raval",
    ],
    "BMW": [
        "1 Series", "1 Series Active Tourer", "2 Series", "2 Series Active Tourer",
        "2 Series Gran Coupe", "2 Series Gran Tourer", "3 Series", "3 Series GT",
        "4 Series", "4 Series Gran Coupe", "5 Series", "5 Series GT", "6 Series",
        "7 Series", "8 Series", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "XM",
        "Z3", "Z4", "Z8", "i3", "i4", "i5", "i7", "i8", "iX", "iX1", "iX2", "iX3",
        "M2", "M3", "M4", "M5", "M8",
    ],
    "Mini": [
        "Cooper", "Cooper S", "Cooper SE", "Cooper Cabrio", "Clubman", "Countryman",
        "Paceman", "Aceman", "Cabrio", "Roadster", "Coupe", "One", "John Cooper Works",
    ],
    "Mercedes": [
        "A-Class", "B-Class", "C-Class", "CLA", "CLE", "CLK", "CLS", "E-Class",
        "S-Class", "CL", "SL", "SLC", "SLK", "SLR", "SLS", "AMG GT", "G-Class",
        "GLA", "GLB", "GLC", "GLE", "GLS", "GL", "ML", "R-Class", "V-Class",
        "Vito", "Viano", "Sprinter", "Citan", "T-Class", "X-Class", "EQA", "EQB",
        "EQC", "EQE", "EQS", "EQV", "EQT", "Maybach S-Class", "CLE Coupe",
    ],
    "Smart": ["Fortwo", "Forfour", "Roadster", "#1", "#3", "#5"],
    "Porsche": [
        "911", "718 Boxster", "718 Cayman", "Boxster", "Cayman", "Cayenne", "Macan",
        "Macan Electric", "Panamera", "Taycan", "944", "928", "968", "924",
    ],
    "Ford": [
        "Fiesta", "Focus", "Mondeo", "Fusion", "Puma", "EcoSport", "Kuga", "Escape",
        "Edge", "Explorer", "Explorer EV", "Mustang", "Mustang Mach-E", "Capri EV",
        "Ka", "Ka+", "B-MAX", "C-MAX", "S-Max", "Galaxy", "Cougar", "Probe",
        "Ranger", "Maverick", "Transit", "Transit Custom", "Transit Connect",
        "Transit Courier", "Tourneo Custom", "Tourneo Connect", "Tourneo Courier",
        "F-150", "Bronco", "GT", "Taurus", "Sierra",
    ],
    "Opel": [
        "Corsa", "Astra", "Insignia", "Vectra", "Omega", "Kadett", "Meriva", "Zafira",
        "Zafira Tourer", "Zafira Life", "Mokka", "Mokka-e", "Crossland", "Crossland X",
        "Grandland", "Grandland X", "Frontera", "Antara", "Combo", "Vivaro", "Movano",
        "Adam", "Karl", "Agila", "Tigra", "Speedster", "GT", "Ampera", "Ampera-e",
        "Signum", "Cascada", "Rocks-e",
    ],
    "Peugeot": [
        "107", "108", "206", "207", "208", "2008", "301", "306", "307", "308",
        "3008", "406", "407", "408", "4008", "508", "5008", "605", "607", "806",
        "807", "1007", "RCZ", "Partner", "Rifter", "Expert", "Traveller", "Boxer",
        "iOn", "e-208", "e-2008", "e-308", "e-3008", "e-5008", "404", "504", "205",
    ],
    "Citroën": [
        "C1", "C2", "C3", "C3 Aircross", "C3 Picasso", "C4", "C4 Cactus", "C4 Picasso",
        "C4 SpaceTourer", "Grand C4 SpaceTourer", "C4 X", "C4 Aircross", "C5",
        "C5 Aircross", "C5 X", "C6", "C8", "C-Elysee", "C-Zero", "DS3", "DS4", "DS5",
        "Berlingo", "Jumpy", "SpaceTourer", "Jumper", "Xsara", "Xsara Picasso",
        "Saxo", "Xantia", "XM", "AX", "ZX", "BX", "CX", "ë-C3", "ë-C4", "Ami",
    ],
    "DS": ["DS 3", "DS 3 Crossback", "DS 4", "DS 4S", "DS 5", "DS 7", "DS 7 Crossback", "DS 9"],
    "Renault": [
        "Twingo", "Clio", "Captur", "Modus", "Zoe", "Megane", "Megane E-Tech", "Fluence",
        "Laguna", "Talisman", "Latitude", "Vel Satis", "Scenic", "Grand Scenic",
        "Kadjar", "Koleos", "Austral", "Rafale", "Arkana", "Espace", "Avantime",
        "Kangoo", "Kangoo Van", "Trafic", "Master", "Express", "5 E-Tech", "4 E-Tech",
        "Scenic E-Tech", "R5", "R19", "R21", "Safrane", "Wind", "Symbol",
    ],
    "Dacia": [
        "Sandero", "Logan", "Duster", "Lodgy", "Dokker", "Jogger", "Spring", "Bigster",
        "Solenza", "Nova", "Pickup", "1300",
    ],
    "Alpine": ["A110", "A290", "A390"],
    "Nissan": [
        "Micra", "Note", "Juke", "Qashqai", "X-Trail", "Pathfinder", "Murano", "370Z",
        "350Z", "GT-R", "Leaf", "Ariya", "Navara", "NP300", "Townstar", "NV200",
        "Primera", "Almera", "Pulsar", "Tiida", "Cube", "Patrol", "Terrano", "Serena",
        "e-NV200", "Interstar", "Primastar",
    ],
    "Infiniti": ["Q30", "Q50", "Q60", "Q70", "QX30", "QX50", "QX70", "QX80", "G37", "FX", "EX", "M"],
    "Toyota": [
        "Aygo", "Aygo X", "Yaris", "Yaris Cross", "Corolla", "Corolla Cross", "Auris",
        "Avensis", "Camry", "Prius", "Prius+", "C-HR", "RAV4", "Highlander", "Land Cruiser",
        "Land Cruiser Prado", "Hilux", "Proace", "Proace City", "Proace Verso",
        "bZ4X", "Urban Cruiser", "Verso", "Verso-S", "IQ", "Urban Cruiser", "GT86",
        "GR86", "GR Yaris", "GR Supra", "Supra", "Celica", "MR2", "Picnic", "Previa",
        "Sienna", "Tacoma", "Tundra", "4Runner", "FJ Cruiser", "Sequoia",
    ],
    "Lexus": [
        "CT", "IS", "ES", "GS", "LS", "RC", "LC", "LBX", "UX", "NX", "RX", "GX", "LX",
        "RZ", "LM", "SC",
    ],
    "Honda": [
        "Jazz", "Civic", "Accord", "CR-V", "HR-V", "ZR-V", "FR-V", "Stream", "Legend",
        "NSX", "S2000", "e", "e:Ny1", "CR-Z", "Insight", "Prelude", "Integra", "City",
    ],
    "Hyundai": [
        "i10", "i20", "i30", "i40", "ix20", "ix35", "ix55", "Tucson", "Santa Fe",
        "Kona", "Bayon", "Ioniq", "Ioniq 5", "Ioniq 6", "Ioniq 9", "Inster", "Nexo",
        "Elantra", "Sonata", "Genesis", "Veloster", "Staria", "H-1", "H350", "Getz",
        "Atos", "Matrix", "Trajet", "Terracan", "Galloper", "Coupe", "Accent", "Lantra",
    ],
    "Kia": [
        "Picanto", "Rio", "Ceed", "Ceed SW", "ProCeed", "Cerato", "Optima", "Stinger",
        "Stonic", "Niro", "Sportage", "Sorento", "Soul", "Venga", "Carens", "Carnival",
        "EV3", "EV4", "EV6", "EV9", "PV5", "XCeed", "Telluride", "Pride", "Sephia",
        "Shuma", "Magentis", "Opirus", "Mohave", "Bongo",
    ],
    "Genesis": ["G70", "G80", "G90", "GV60", "GV70", "GV80"],
    "Volvo": [
        "C30", "C40", "C70", "S40", "S60", "S80", "S90", "V40", "V50", "V60", "V70",
        "V90", "XC40", "XC40 Recharge", "XC60", "XC70", "XC90", "EX30", "EX90", "EC40",
        "850", "940", "960", "240", "740", "760",
    ],
    "Polestar": ["1", "2", "3", "4", "5"],
    "Mazda": [
        "2", "3", "5", "6", "6e", "CX-3", "CX-30", "CX-5", "CX-60", "CX-7", "CX-80",
        "CX-9", "MX-5", "MX-30", "MX-3", "MX-6", "RX-8", "RX-7", "Premacy", "MPV",
        "Tribute", "BT-50", "323", "626", "Xedos", "Demio",
    ],
    "Mitsubishi": [
        "Colt", "Lancer", "ASX", "Eclipse Cross", "Outlander", "Pajero", "Pajero Sport",
        "L200", "Space Star", "Carisma", "Galant", "Grandis", "i-MiEV", "3000GT",
    ],
    "Subaru": [
        "Impreza", "Legacy", "Outback", "Forester", "XV", "Crosstrek", "Levorg",
        "BRZ", "WRX", "Tribeca", "Justy", "Solterra", "Ascent",
    ],
    "Suzuki": [
        "Alto", "Swift", "Ignis", "Baleno", "Celerio", "SX4", "S-Cross", "Vitara",
        "Grand Vitara", "Jimny", "Kizashi", "Splash", "Wagon R", "e Vitara", "Across",
        "Swace", "Samurai", "LJ", "Carry",
    ],
    "Fiat": [
        "Panda", "Grande Panda", "500", "500C", "500L", "500X", "500e", "Panda 4x4",
        "Punto", "Grande Punto", "Tipo", "Bravo", "Brava", "Stilo", "Croma", "Linea",
        "Doblo", "Qubo", "Fiorino", "Ducato", "Talento", "Fullback", "124 Spider",
        "Barchetta", "Coupe", "Multipla", "Sedici", "Uno", "600", "Scudo",
    ],
    "Abarth": ["500", "595", "695", "124 Spider", "500e", "600e", "Punto"],
    "Alfa Romeo": [
        "MiTo", "Giulietta", "Giulia", "Stelvio", "Tonale", "Junior", "159", "156",
        "147", "146", "145", "166", "GT", "GTV", "Spider", "Brera", "4C", "8C",
        "33", "75", "164", "155",
    ],
    "Lancia": ["Ypsilon", "Delta", "Musa", "Lybra", "Thesis", "Phedra", "Voyager", "Thema", "Kappa"],
    "Jeep": [
        "Renegade", "Compass", "Cherokee", "Grand Cherokee", "Wrangler", "Gladiator",
        "Avenger", "Patriot", "Commander", "Wagoneer", "Liberty", "CJ",
    ],
    "Dodge": ["Caliber", "Avenger", "Journey", "Nitro", "Durango", "Challenger", "Charger", "RAM", "Hornet", "Viper"],
    "Chrysler": ["300C", "300", "Voyager", "Grand Voyager", "Pacifica", "PT Cruiser", "Sebring", "Neon", "Crossfire"],
    "Chevrolet": [
        "Spark", "Aveo", "Cruze", "Orlando", "Captiva", "Trax", "Camaro", "Corvette",
        "Tahoe", "Suburban", "Silverado", "Volt", "Bolt", "Malibu", "Epica", "Lacetti",
        "Kalos", "Matiz", "Nubira",
    ],
    "Cadillac": ["CTS", "ATS", "XT4", "XT5", "XT6", "Escalade", "Lyriq", "CT4", "CT5", "CT6", "BLS", "SRX"],
    "Tesla": ["Model S", "Model 3", "Model X", "Model Y", "Cybertruck", "Roadster", "Semi"],
    "Land Rover": [
        "Defender", "Discovery", "Discovery Sport", "Freelander", "Range Rover",
        "Range Rover Sport", "Range Rover Evoque", "Range Rover Velar", "Series",
    ],
    "Jaguar": ["XE", "XF", "XJ", "F-Pace", "E-Pace", "I-Pace", "F-Type", "S-Type", "X-Type", "XK", "XKR"],
    "Bentley": ["Continental GT", "Continental Flying Spur", "Flying Spur", "Bentayga", "Mulsanne", "Arnage", "Azure"],
    "Rolls-Royce": ["Ghost", "Phantom", "Wraith", "Dawn", "Cullinan", "Spectre"],
    "Ferrari": [
        "488", "F8", "Roma", "Portofino", "SF90", "296", "812", "Purosangue", "12Cilindri",
        "California", "458", "F12", "GTC4Lusso", "LaFerrari", "Testarossa", "F40", "F50",
    ],
    "Lamborghini": ["Huracan", "Aventador", "Urus", "Revuelto", "Temerario", "Gallardo", "Murcielago", "Diablo"],
    "Maserati": ["Ghibli", "Quattroporte", "Levante", "Grecale", "GranTurismo", "GranCabrio", "MC20", "MC12"],
    "McLaren": ["540C", "570S", "600LT", "650S", "675LT", "720S", "750S", "765LT", "GT", "Artura", "P1", "Senna"],
    "Aston Martin": ["DB11", "DB12", "Vantage", "DBS", "DBX", "DBX707", "Rapide", "Vanquish", "Valhalla"],
    "Lotus": ["Elise", "Exige", "Evora", "Emira", "Eletre", "Emeya", "Evija"],
    "Iveco": ["Daily", "eDaily", "Eurocargo", "Stralis", "S-Way", "Massif"],
    "MAN": ["TGE", "TGS", "TGX", "TGL", "TGM"],
    "Isuzu": ["D-Max", "Trooper", "MU-X", "NPR", "NQR"],
    "SsangYong": ["Tivoli", "Korando", "Rexton", "Musso", "Actyon", "Kyron", "Rodius", "XLV", "Torres"],
    "KGM": ["Tivoli", "Torres", "Torres EVX", "Musso", "Rexton", "Korando"],
    "MG": ["3", "4", "5", "ZS", "HS", "Marvel R", "Cyberster", "S5", "TF", "ZR", "ZS EV", "6"],
    "BYD": ["Atto 3", "Dolphin", "Seal", "Seal U", "Sealion 7", "Tang", "Han", "Atto 2", "Song"],
    "GWM": ["Ora 03", "Ora 07", "Ora Funky Cat", "Poer", "Cannon"],
    "Haval": ["H6", "Jolion", "H9", "Dargo"],
    "Ora": ["03", "07", "Funky Cat"],
    "Leapmotor": ["T03", "C10", "C16", "B10"],
    "XPENG": ["G6", "G9", "P7", "G3"],
    "NIO": ["ET5", "ET7", "EL6", "EL7", "EL8", "ES8"],
    "Zeekr": ["001", "007", "7X", "X", "009"],
    "Voyah": ["Free", "Passion", "Courage"],
    "VinFast": ["VF6", "VF7", "VF8", "VF9", "VF e34"],
    "Chery": ["Omoda 5", "Tiggo 4", "Tiggo 7", "Tiggo 8", "Arrizo"],
    "Omoda": ["5", "E5", "9"],
    "Jaecoo": ["7", "8"],
    "Geely": ["EX5", "Coolray", "Atlas", "Geometry"],
    "Lynk & Co": ["01", "02", "03"],
    "Maxus": ["eDeliver 3", "eDeliver 7", "eDeliver 9", "T90 EV", "MIFA 9", "G10"],
    "Ineos": ["Grenadier", "Quartermaster"],
    "Saab": ["9-3", "9-5", "900", "9000", "9-4X", "9-7X"],
    "Lada": ["Niva", "Niva Travel", "Vesta", "Granta", "Kalina", "Priora", "XRAY", "2107", "4x4"],
    "Daihatsu": ["Terios", "Sirion", "Cuore", "Materia", "Charade", "Rocky"],
    "Lexus": [
        "CT", "IS", "ES", "GS", "LS", "RC", "LC", "LBX", "UX", "NX", "RX", "GX", "LX", "RZ", "LM",
    ],
    "Hummer": ["H2", "H3", "EV"],
    "Lucid": ["Air", "Gravity"],
    "Rivian": ["R1T", "R1S", "EDV"],
    "Bugatti": ["Veyron", "Chiron", "Tourbillon"],
    "Koenigsegg": ["Agera", "Regera", "Jesko", "Gemera"],
    "Maybach": ["57", "62", "S-Class", "EQS SUV"],
    "Alpina": ["B3", "B4", "B5", "B6", "B7", "B8", "D3", "D4", "D5", "XB7", "XD3", "XD4"],
    "RAM": ["1500", "2500", "3500", "ProMaster"],
    "Lincoln": ["Navigator", "Aviator", "Corsair", "Nautilus", "Continental"],
    "Acura": ["Integra", "TLX", "MDX", "RDX", "NSX"],
    "Pontiac": ["Firebird", "Trans Am", "GTO", "Solstice"],
    "Rover": ["75", "45", "25", "200", "400", "600", "800", "Streetwise"],
    "Tata": ["Safari", "Nexon", "Harrier"],
    "Mahindra": ["Thar", "XUV700", "Scorpio"],
    "Proton": ["Saga", "Persona", "X50", "X70"],
    "JAC": ["e-JS4", "T8", "iEV7s"],
    "DFSK": ["Seres 3", "Seres 5", "Glory"],
    "Fisker": ["Ocean", "Karma"],
    "Aiways": ["U5", "U6"],
}


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("š", "s").replace("ö", "o").replace("ü", "u")).strip("-")


def main() -> None:
    raw = SRC.read_text(encoding="utf-8")
    strings = re.findall(r"'([^'\\]*(?:\\.[^'\\]*)*)'", raw)
    entries = [s.replace("\\'", "'") for s in strings if re.search(r"\d", s) and len(s) > 10]
    extras_ok = [e for e in EXTRAS]
    all_entries = entries + extras_ok

    vehicles = []
    seen = set()
    skipped = 0
    for e in all_entries:
        p = parse_entry(e)
        if not p:
            skipped += 1
            continue
        key = p["label"].lower()
        if key in seen:
            continue
        seen.add(key)
        p["id"] = slug(
            f"{p['brand']}-{p['model']}-{p['generation']}-{p['variant']}-{'-'.join(p['codes'][:2])}-{p['yearFrom']}"
        )[:80]
        del p["label"]
        vehicles.append(p)

    brands_models: dict[str, set[str]] = {}
    for v in vehicles:
        brands_models.setdefault(v["brand"], set()).add(v["model"])
    for brand, models in COMPLETE_MODELS.items():
        brands_models.setdefault(brand, set()).update(models)

    models_out = {b: sorted(list(ms), key=lambda x: x.lower()) for b, ms in sorted(brands_models.items())}

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(vehicles, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    MODELS_OUT.write_text(json.dumps(models_out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"vehicles={len(vehicles)} skipped={skipped} brands={len(models_out)}")
    print("top brands:")
    counts = {}
    for v in vehicles:
        counts[v["brand"]] = counts.get(v["brand"], 0) + 1
    for b, c in sorted(counts.items(), key=lambda x: -x[1])[:15]:
        print(f"  {b}: {c}")
    fuels = {}
    for v in vehicles:
        fuels[v["fuel"]] = fuels.get(v["fuel"], 0) + 1
    print("fuels", fuels)


if __name__ == "__main__":
    main()
