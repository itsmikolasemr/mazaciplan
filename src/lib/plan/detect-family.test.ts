import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectFamily, familySpec } from "./families.ts";
import type { Vehicle } from "./types.ts";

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
});
