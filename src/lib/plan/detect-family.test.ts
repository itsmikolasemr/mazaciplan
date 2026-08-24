import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPlan } from "./build-plan.ts";
import { detectFamily, familySpec } from "./families.ts";
import type { Vehicle } from "./types.ts";
import { matchVinToVehicle } from "./vehicles.ts";
import { mergeVinDecode, resolveVinVehicle, vehicleFromDecode } from "./vin.ts";

function v(partial: Partial<Vehicle> & Pick<Vehicle, "brand" | "model">): Vehicle {
  return {
    id: "t",
    generation: "",
    variant: "",
    codes: [],
    yearFrom: 2016,
    yearTo: null,
    fuel: "petrol",
    drive: "fwd",
    powerKw: null,
    displacement: null,
    ...partial,
  };
}

describe("detectFamily", () => {
  it("maps Giulia 2.2 JTDM to GME diesel, not PSA DV6", () => {
    const det = detectFamily(
      v({
        brand: "Alfa Romeo",
        model: "Giulia",
        variant: "2.2 JTDM 132 kW",
        codes: ["55273835"],
        fuel: "diesel",
        drive: "rwd",
        powerKw: 132,
        displacement: "2.2",
      }),
    );
    assert.equal(det.id, "fca-gme22");
    const spec = familySpec(det.id);
    assert.equal(spec.volumeL, 4.7);
    assert.ok(spec.specs.some((s) => /9\.55535-DS1/.test(s)));
    assert.equal(spec.name.includes("PSA"), false);
  });

  it("maps Giulia 2.0 Turbo to GME petrol", () => {
    const det = detectFamily(
      v({
        brand: "Alfa Romeo",
        model: "Giulia",
        variant: "2.0 Turbo 147 kW",
        codes: ["55273832", "GME"],
        displacement: "2.0",
        powerKw: 147,
        drive: "rwd",
      }),
    );
    assert.equal(det.id, "fca-gme20");
  });

  it("keeps Octavia 2.0 TDI on EA288", () => {
    const det = detectFamily(
      v({
        brand: "Škoda",
        model: "Octavia",
        variant: "2.0 TDI",
        codes: ["CRLB"],
        fuel: "diesel",
        displacement: "2.0",
        yearFrom: 2015,
      }),
    );
    assert.equal(det.id, "vag-ea288");
  });

  it("maps Peugeot 1.6 HDi to DV6", () => {
    const det = detectFamily(
      v({
        brand: "Peugeot",
        model: "308",
        variant: "1.6 HDi",
        fuel: "diesel",
        displacement: "1.6",
        yearFrom: 2014,
      }),
    );
    assert.equal(det.id, "psa-dv6");
  });

  it("maps Ford Transit 2.0 EcoBlue to EcoBlue ~6.4 l, not generic 4.5", () => {
    const veh = v({
      brand: "FORD",
      model: "Transit",
      variant: "2.0 EcoBlue",
      fuel: "diesel",
      displacement: "2.0",
      yearFrom: 2019,
    });
    const det = detectFamily(veh);
    assert.equal(det.id, "ford-ecoblue");
    const plan = buildPlan(veh);
    const oil = plan.sekce.find((s) => s.id === "motor")?.polozky[0];
    assert.equal(oil?.objem, "6,4 l");
    assert.ok(oil?.specifikace.some((s) => /950-A/.test(s)));
  });

  it("maps uppercase FORD without displacement away from 1.0 EcoBoost", () => {
    const det = detectFamily(
      v({
        brand: "FORD",
        model: "Focus",
        fuel: "petrol",
        yearFrom: 2019,
      }),
    );
    assert.equal(det.id, "ford-duratec");
  });

  it("maps Transit 2.2 TDCi to Duratorq van volume", () => {
    const veh = v({
      brand: "Ford",
      model: "Transit",
      variant: "2.2 TDCi",
      fuel: "diesel",
      displacement: "2.2",
      yearFrom: 2014,
    });
    const det = detectFamily(veh);
    assert.equal(det.id, "ford-duratorq");
    const plan = buildPlan(veh);
    const oil = plan.sekce.find((s) => s.id === "motor")?.polozky[0];
    assert.equal(oil?.objem, "6,2 l");
  });

  it("does not give Transit Connect 1.5 TDCi the 2.2 van fill", () => {
    const veh = v({
      brand: "Ford",
      model: "Transit Connect",
      variant: "1.5 TDCi 88 kW",
      codes: ["XWCC"],
      fuel: "diesel",
      displacement: "1.5",
      yearFrom: 2014,
    });
    const det = detectFamily(veh);
    assert.notEqual(det.id, "ford-duratorq");
    const plan = buildPlan(veh);
    const oil = plan.sekce.find((s) => s.id === "motor")?.polozky[0];
    const n = Number((oil?.objem ?? "").replace(",", ".").replace(" l", ""));
    assert.ok(n <= 5.2, `expected ~5 l, got ${oil?.objem}`);
  });
});

describe("VIN resolve", () => {
  it("does not pick Fiesta when only brand is Ford", () => {
    const hits = matchVinToVehicle({ brand: "Ford", year: 2020 });
    assert.equal(hits.length, 0);
  });

  it("matches Transit 2020 diesel EcoBlue from catalogue", () => {
    const hits = matchVinToVehicle({
      brand: "FORD",
      model: "Transit",
      year: 2020,
      fuel: "diesel",
      displacement: "2.0",
    });
    assert.ok(hits[0], "expected a Transit hit");
    assert.match(hits[0].v.model, /Transit/);
    assert.equal(hits[0].v.fuel, "diesel");
    const det = detectFamily(hits[0].v);
    assert.equal(det.id, "ford-ecoblue");
  });

  it("NM0 WMI without NHTSA still yields Ford Transit diesel EcoBlue", () => {
    const d = mergeVinDecode("NM0LS7E28L1461234", null);
    assert.equal(d.brand, "Ford");
    assert.equal(d.model, "Transit");
    assert.equal(d.year, 2020);
    const { vehicle } = resolveVinVehicle(d);
    assert.equal(vehicle.brand, "Ford");
    assert.match(vehicle.model, /Transit/);
    assert.equal(vehicle.fuel, "diesel");
    const plan = buildPlan(vehicle);
    const oil = plan.sekce.find((s) => s.id === "motor")?.polozky[0];
    assert.equal(plan.familyId, "ford-ecoblue");
    assert.equal(oil?.objem, "6,4 l");
  });

  it("NHTSA uppercase FORD + Gasoline on EU van is treated as diesel", () => {
    const d = mergeVinDecode("NM0LS7E28L1461234", {
      Make: "FORD",
      Model: "Transit",
      ModelYear: "2020",
      DisplacementL: "2",
      FuelTypePrimary: "Gasoline",
      EngineConfiguration: "In-Line",
      BodyClass: "Cargo Van",
      ErrorCode: "1",
    });
    const veh = vehicleFromDecode(d);
    assert.equal(veh.brand, "Ford");
    assert.equal(veh.fuel, "diesel");
    assert.equal(detectFamily(veh).id, "ford-ecoblue");
    const plan = buildPlan(veh);
    assert.equal(plan.sekce.find((s) => s.id === "motor")?.polozky[0].objem, "6,4 l");
  });

  it("does not treat VIN as an engine code", () => {
    const veh = vehicleFromDecode({
      vin: "WF0XXXTTGLGY12345",
      brand: "Ford",
      model: "Transit",
      year: 2020,
      raw: {},
    });
    assert.equal(veh.codes.includes("WF0XXXTTGLGY12345"), false);
  });

  it("does not map Transit Connect onto full-size Transit fill", () => {
    const d = mergeVinDecode("NM0LS7E28L1461234", {
      Make: "FORD",
      Model: "Transit Connect",
      ModelYear: "2020",
      DisplacementL: "2",
      FuelTypePrimary: "Gasoline",
      BodyClass: "Cargo Van",
      ErrorCode: "1",
    });
    const { vehicle } = resolveVinVehicle(d);
    assert.equal(vehicle.model, "Transit Connect");
    const plan = buildPlan(vehicle);
    const oil = plan.sekce.find((s) => s.id === "motor")?.polozky[0];
    const n = Number((oil?.objem ?? "").replace(",", ".").replace(" l", ""));
    assert.ok(n <= 5.6, `Connect should not get Transit 6.4 l, got ${oil?.objem}`);
  });
});
