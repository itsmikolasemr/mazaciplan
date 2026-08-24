import {
  ChevronRight,
  Database,
  Droplets,
  History,
  Moon,
  Search,
  Sun,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CatalogDialog } from "@/components/plan/catalog-dialog";
import { PlanResult } from "@/components/plan/result";
import { buildPlan, syntheticVehicle } from "@/lib/plan/build-plan";
import { loadCatalog, type CatalogItem } from "@/lib/plan/catalog";
import { decodeVinLive, enrichUnknownVehicle } from "@/lib/plan/live";
import { brandFromVin, extractVin } from "@/lib/plan/sources";
import type { LubricationPlan, Vehicle } from "@/lib/plan/types";
import {
  BRANDS,
  modelsForBrand,
  searchVehicles,
  STATS,
  variantsFor,
  vehicleLabel,
} from "@/lib/plan/vehicles";
import { cn } from "@/lib/utils";

type Hist = { query: string; label: string; ts: number };

export function MazaciApp() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mode, setMode] = useState<"text" | "db">("text");
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [variantId, setVariantId] = useState("");
  const [suggestions, setSuggestions] = useState<Vehicle[]>([]);
  const [showSug, setShowSug] = useState(false);
  const [hi, setHi] = useState(-1);
  const [plan, setPlan] = useState<LubricationPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [showCat, setShowCat] = useState(false);
  const [history, setHistory] = useState<Hist[]>([]);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const variants = useMemo(() => (brand && model ? variantsFor(brand, model) : []), [brand, model]);

  useEffect(() => {
    const t = localStorage.getItem("mazaci:theme");
    if (t === "light" || t === "dark") setTheme(t);
    try {
      const h = localStorage.getItem("mazaci:history");
      if (h) setHistory(JSON.parse(h) as Hist[]);
    } catch {
      /* ignore */
    }
    setCatalog(loadCatalog());
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("mazaci:theme", theme);
  }, [theme]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setShowSug(false);
      return;
    }
    const found = searchVehicles(q, 10);
    setSuggestions(found);
    setShowSug(found.length > 0);
    setHi(-1);
  }, [query]);

  function persistHistory(q: string, p: LubricationPlan) {
    const entry: Hist = {
      query: q,
      label: `${p.vozidlo.znacka} ${p.vozidlo.model}`.trim(),
      ts: Date.now(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev.filter((x) => x.query !== q)].slice(0, 8);
      localStorage.setItem("mazaci:history", JSON.stringify(next));
      return next;
    });
  }

  function applyVehicle(v: Vehicle, source: LubricationPlan["source"] = "db") {
    const p = buildPlan(v, { catalog, source });
    setPlan(p);
    setError(null);
    setAiNote(null);
    persistHistory(vehicleLabel(v), p);
  }

  async function generate(raw?: string) {
    const q = (raw ?? query).trim();
    if (!q || loading) return;
    setQuery(q);
    setShowSug(false);
    setError(null);
    setAiNote(null);

    const vin = extractVin(q);
    const local = searchVehicles(q, 5);

    if (local[0] && !vin) {
      applyVehicle(local[0], "db");
      return;
    }

    if (vin) {
      setLoading(true);
      try {
        const res = await decodeVinLive({ data: { vin } });
        if (!res.ok) {
          const wmi = brandFromVin(vin);
          if (wmi && local[0]) {
            applyVehicle(local[0], "vin");
            return;
          }
          setError(res.error);
          return;
        }
        const d = res.decode;
        const match = searchVehicles(
          [d.brand, d.model, d.year, d.engine].filter(Boolean).join(" "),
          5,
        );
        if (match[0]) {
          applyVehicle(match[0], "vin");
          return;
        }
        const syn = syntheticVehicle({
          brand: d.brand ?? brandFromVin(vin) ?? "Neznámá značka",
          model: d.model ?? "model z VIN",
          year: d.year,
          query: `${d.engine ?? ""} ${d.fuel ?? ""} ${d.displacement ?? ""} ${d.body ?? ""}`,
        });
        syn.codes = [vin];
        applyVehicle(syn, "vin");
      } catch {
        setError("VIN dekodér neodpověděl. Zkuste značku a model.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (local[0]) {
      applyVehicle(local[0], "db");
      return;
    }

    const parts = q.split(/\s+/);
    const syn = syntheticVehicle({
      brand: parts[0] ?? "Vozidlo",
      model: parts.slice(1, 3).join(" ") || q,
      query: q,
    });
    applyVehicle(syn, "heuristic");
  }

  async function runAi() {
    if (!plan) return;
    setAiBusy(true);
    try {
      const res = await enrichUnknownVehicle({
        data: {
          query: `${plan.poznamka_identifikace} ${plan.vozidlo.znacka} ${plan.vozidlo.model} ${plan.vozidlo.kod_motoru}`,
        },
      });
      if (res.ok) setAiNote(res.text);
      else setError(res.error);
    } catch {
      setError("Doplnění z AI selhalo.");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="shop-grid pointer-events-none fixed inset-0 opacity-40" />
      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-3">
              <span className="h-8 w-1.5 bg-hart" />
              <span className="font-display text-sm tracking-[0.28em] text-brass">
                PROFESIONÁLNÍ NÁSTROJE HART
              </span>
            </div>
            <h1 className="font-display text-6xl leading-none text-fg sm:text-7xl">Mazací plán</h1>
            <div className="my-4 h-px bg-linear-to-r from-brass via-brass/50 to-transparent" />
            <p className="max-w-2xl text-base text-muted">
              Olejové normy, objemy a filtry podle motorových řad výrobců. VIN z NHTSA, katalogy
              REPXPERT a PartsLink24. {STATS.vehicles.toLocaleString("cs")} motorizací · {STATS.brands}{" "}
              značek · {STATS.models.toLocaleString("cs")} modelů. Bez Gemini.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="subtle"
              size="icon"
              onClick={() => setShowCat(true)}
              title="Katalog HART"
              className="relative"
            >
              <Database className="size-4" />
              {catalog.length > 0 ? (
                <span className="absolute top-2 right-2 size-1.5 rounded-full bg-brass" />
              ) : null}
            </Button>
            <Button
              variant="subtle"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Motiv"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </header>

        <div className="mb-4 inline-flex border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setMode("text")}
            className={cn(
              "font-display px-4 py-2 text-sm tracking-widest uppercase",
              mode === "text" ? "bg-brass text-ink" : "text-subtle",
            )}
          >
            Text & VIN
          </button>
          <button
            type="button"
            onClick={() => setMode("db")}
            className={cn(
              "font-display px-4 py-2 text-sm tracking-widest uppercase",
              mode === "db" ? "bg-brass text-ink" : "text-subtle",
            )}
          >
            Databáze
          </button>
        </div>

        {mode === "db" ? (
          <div className="mb-6 border border-border bg-surface/80 p-5 sm:p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="1. Značka">
                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setModel("");
                    setVariantId("");
                  }}
                  className="field"
                >
                  <option value="">— Vyberte značku —</option>
                  {BRANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="2. Model">
                <select
                  value={model}
                  disabled={!brand}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setVariantId("");
                  }}
                  className="field"
                >
                  <option value="">{brand ? "— Vyberte model —" : "— Nejdřív značka —"}</option>
                  {brand
                    ? modelsForBrand(brand).map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))
                    : null}
                </select>
              </Field>
              <Field label="3. Motorizace">
                <select
                  value={variantId}
                  disabled={!model}
                  onChange={(e) => setVariantId(e.target.value)}
                  className="field"
                >
                  <option value="">
                    {model
                      ? variants.length
                        ? "— Vyberte motor —"
                        : "— Bez motorizace v DB, použijte text/VIN —"
                      : "— Nejdřív model —"}
                  </option>
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.generation ? `${v.generation} · ` : ""}
                      {v.variant}
                      {v.codes[0] ? ` [${v.codes[0]}]` : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
              <Button
                disabled={loading || (!variantId && !(brand && model))}
                onClick={() => {
                  const v = variants.find((x) => x.id === variantId);
                  if (v) applyVehicle(v);
                  else if (brand && model) {
                    applyVehicle(syntheticVehicle({ brand, model }), "heuristic");
                  }
                }}
              >
                Sestavit plán <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative mb-6">
            <div className="flex flex-col gap-2 border border-border-strong bg-surface/90 p-2 sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3">
              <Search className="hidden size-5 shrink-0 text-brass sm:block" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setHi((n) => Math.min(n + 1, suggestions.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setHi((n) => Math.max(n - 1, 0));
                  } else if (e.key === "Enter") {
                    if (hi >= 0 && suggestions[hi]) {
                      applyVehicle(suggestions[hi]);
                      setQuery(vehicleLabel(suggestions[hi]));
                      setShowSug(false);
                    } else void generate();
                  } else if (e.key === "Escape") setShowSug(false);
                }}
                placeholder="Škoda Octavia 2.0 TDI CRLB · VIN · kód motoru"
                className="h-12 flex-1 bg-transparent font-mono text-base text-fg outline-none placeholder:text-subtle"
              />
              <Button disabled={loading || !query.trim()} onClick={() => void generate()}>
                {loading ? "Dekóduji VIN…" : "Sestavit plán"}
                <ChevronRight className="size-4" />
              </Button>
            </div>
            {showSug ? (
              <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-auto border border-border-strong bg-bg-elevated shadow-[var(--shadow-panel)]">
                {suggestions.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setHi(i)}
                      onClick={() => {
                        applyVehicle(s);
                        setQuery(vehicleLabel(s));
                        setShowSug(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left font-mono text-sm last:border-0",
                        hi === i ? "bg-surface-2 text-fg" : "text-muted",
                      )}
                    >
                      <span className="flex-1 truncate">{vehicleLabel(s)}</span>
                      <Zap className="size-3.5 text-brass" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}

        {history.length > 0 && !plan ? (
          <div className="mb-8">
            <p className="mb-2 flex items-center gap-2 font-display text-xs tracking-[0.2em] text-subtle">
              <History className="size-3.5" /> Poslední hledání
            </p>
            <div className="flex flex-wrap gap-2">
              {history.map((h) => (
                <button
                  key={h.ts + h.query}
                  type="button"
                  onClick={() => void generate(h.query)}
                  className="border border-border bg-surface px-3 py-1.5 text-xs text-muted hover:border-brass/50 hover:text-fg"
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {loading ? (
          <div className="border border-border bg-surface/70 px-6 py-16 text-center">
            <Droplets className="mx-auto mb-4 size-8 animate-pulse text-brass" />
            <p className="font-display text-3xl text-fg">Dekódování VIN…</p>
          </div>
        ) : null}

        {error && !loading ? (
          <div className="mb-6 flex gap-3 border border-warn/40 bg-warn/10 px-5 py-4">
            <p className="text-sm text-warn">{error}</p>
          </div>
        ) : null}

        {plan && !loading ? (
          <PlanResult plan={plan} onAi={plan.confidence !== "high" ? runAi : undefined} aiBusy={aiBusy} aiNote={aiNote} />
        ) : null}

        {!plan && !loading ? (
          <EmptyState />
        ) : null}
      </div>

      <CatalogDialog
        open={showCat}
        count={catalog.length}
        onClose={() => setShowCat(false)}
        onChange={setCatalog}
      />

      <style>{`
        .field {
          width: 100%;
          height: 48px;
          padding: 0 12px;
          background: var(--color-surface-2);
          border: 1px solid var(--color-border);
          color: var(--color-fg);
          font-family: var(--font-mono);
          font-size: 13px;
          outline: none;
        }
        .field:focus { border-color: var(--color-brass); }
        .field:disabled { opacity: 0.45; }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-display text-xs tracking-[0.18em] text-brass">{label}</span>
      {children}
    </label>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-border px-6 py-14 text-center">
      <Droplets className="mx-auto mb-4 size-8 text-brass" />
      <p className="font-display text-3xl text-fg">Zadejte vozidlo nebo VIN</p>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted">
        Plán se skládá z norem VW 504/507, BMW LL-04, MB 229.51 a dalších — ne z jazykového modelu.
        Gemini je pryč.
      </p>
    </div>
  );
}
