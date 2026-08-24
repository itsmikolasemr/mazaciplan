import { createServerFn } from "@tanstack/react-start";
import { brandFromVin, yearFromVin } from "./sources.ts";
import type { VinDecode } from "./types.ts";
import { mergeVinDecode } from "./vin.ts";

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
    try {
      const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`NHTSA HTTP ${res.status}`);
      const body = (await res.json()) as NhtsaFlat;
      const row = body.Results?.[0] ?? {};
      return { ok: true, decode: mergeVinDecode(vin, row) };
    } catch {
      const decode = mergeVinDecode(vin, null);
      if (decode.brand) return { ok: true, decode };
      if (brandFromVin(vin)) {
        return {
          ok: true,
          decode: {
            vin,
            brand: brandFromVin(vin),
            year: yearFromVin(vin),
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
