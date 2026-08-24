import { createServerFn } from "@tanstack/react-start";
import { brandFromVin, yearFromVin } from "./sources";
import type { VinDecode } from "./types";

type NhtsaFlat = {
  Results?: Array<Record<string, string>>;
};

export const decodeVinLive = createServerFn({ method: "POST" })
  .validator((input: { vin: string }) => input)
  .handler(async ({ data }): Promise<{ ok: true; decode: VinDecode } | { ok: false; error: string }> => {
    const vin = data.vin.toUpperCase().replace(/\s/g, "");
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
      return { ok: false, error: "VIN musí mít 17 znaků (bez I, O, Q)." };
    }
    const wmiBrand = brandFromVin(vin);
    const wmiYear = yearFromVin(vin);
    try {
      const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`NHTSA HTTP ${res.status}`);
      const body = (await res.json()) as NhtsaFlat;
      const row = body.Results?.[0] ?? {};
      const pick = (k: string) => {
        const v = row[k];
        return v && v !== "Not Applicable" && v !== "" ? v : undefined;
      };
      const decode: VinDecode = {
        vin,
        brand: pick("Make") ?? wmiBrand,
        model: pick("Model"),
        year: pick("ModelYear") ? Number(pick("ModelYear")) : wmiYear,
        displacement: pick("DisplacementL"),
        fuel: pick("FuelTypePrimary"),
        engine: pick("EngineModel") ?? pick("EngineConfiguration"),
        drive: pick("DriveType"),
        plant: pick("PlantCity"),
        body: pick("BodyClass"),
        raw: Object.fromEntries(
          Object.entries(row).filter(([, v]) => v && v !== "Not Applicable" && v !== ""),
        ) as Record<string, string>,
      };
      return { ok: true, decode };
    } catch {
      if (wmiBrand) {
        return {
          ok: true,
          decode: {
            vin,
            brand: wmiBrand,
            year: wmiYear,
            raw: { WMI: vin.slice(0, 3), note: "Lokální WMI, NHTSA nedostupné" },
          },
        };
      }
      return { ok: false, error: "VIN dekodér je dočasně nedostupný." };
    }
  });

export const enrichUnknownVehicle = createServerFn({ method: "POST" })
  .validator((input: { query: string }) => input)
  .handler(async ({ data }): Promise<{ ok: true; text: string } | { ok: false; error: string }> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "Doplnění z AI teď není k dispozici." };
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 700,
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content:
              "Jsi technik mazacích plánů. Vrať STRUČNĚ česky: značka, model, kód motoru pokud víš, OEM olejová norma, viskozita, objem oleje, interval, chladicí kapalina, brzdová kapalina. Žádný Castrol. HART první. Bez markdown.",
          },
          { role: "user", content: data.query.slice(0, 400) },
        ],
      }),
    });
    if (!res.ok) return { ok: false, error: `AI chyba ${res.status}` };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = body.choices?.[0]?.message?.content ?? "";
    if (!text) return { ok: false, error: "AI nic nevrátila." };
    return { ok: true, text };
  });
