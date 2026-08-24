import {
  ChevronRight,
  Database,
  Droplets,
  History,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FloatWindow } from "@/components/ui/window";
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
    <div className="os-root">
      <div className="relative mx-auto flex max-w-3xl flex-col gap-4">
        <header className="menubar">
          <div className="flex min-w-0 items-center gap-2.5 pl-1.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-hart text-on-hart shadow-sm">
              <Droplets className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold leading-tight tracking-tight text-fg sm:text-lg">
                Mazací plán
              </h1>
              <p className="text-xs text-subtle">HART</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowCat(true)}
              title="Katalog HART"
              className="relative size-11"
            >
              <Database className="size-4" />
              {catalog.length > 0 ? (
                <span className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-hart" />
              ) : null}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Motiv"
              className="size-11"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </header>

        <FloatWindow collapsible={false}>
          <div className="seg mb-3">
            {(
              [
                ["text", "Text & VIN"],
                ["db", "Databáze"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={cn("seg-btn", mode === id && "is-on")}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "db" ? (
            <div className="pb-1">
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="Značka">
                  <select
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      setModel("");
                      setVariantId("");
                    }}
                    className="field"
                  >
                    <option value="">Vyberte značku</option>
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Model">
                  <select
                    value={model}
                    disabled={!brand}
                    onChange={(e) => {
                      setModel(e.target.value);
                      setVariantId("");
                    }}
                    className="field"
                  >
                    <option value="">{brand ? "Vyberte model" : "Nejdřív značka"}</option>
                    {brand
                      ? modelsForBrand(brand).map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))
                      : null}
                  </select>
                </Field>
                <Field label="Motorizace">
                  <select
                    value={variantId}
                    disabled={!model}
                    onChange={(e) => setVariantId(e.target.value)}
                    className="field"
                  >
                    <option value="">
                      {model
                        ? variants.length
                          ? "Vyberte motor"
                          : "Bez motorizace — použijte text/VIN"
                        : "Nejdřív model"}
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
              <div className="mt-4 flex justify-end">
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
            <div className="relative pb-1">
              <div className="spotlight">
                <Search className="size-4 shrink-0 text-subtle" />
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
                  placeholder="Octavia 2.0 TDI, VIN nebo kód motoru"
                  className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-subtle"
                  suppressHydrationWarning
                />
                <Button
                  disabled={loading || !query.trim()}
                  onClick={() => void generate()}
                  size="sm"
                  className="shrink-0 px-3.5"
                >
                  {loading ? "VIN…" : "Sestavit"}
                  <ChevronRight className="size-4" />
                </Button>
              </div>
              {showSug ? (
                <ul className="glass-strong absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-auto rounded-xl p-1.5">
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
                          "flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-[var(--motion-quick)]",
                          hi === i ? "bg-fg/10 text-fg" : "text-muted hover:bg-fg/6 hover:text-fg",
                        )}
                      >
                        <span className="flex-1 truncate">{vehicleLabel(s)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </FloatWindow>

        {history.length > 0 && !plan ? (
          <div className="px-1">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-subtle">
              <History className="size-3.5" /> Poslední
            </p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {history.map((h) => (
                <button
                  key={h.ts + h.query}
                  type="button"
                  onClick={() => void generate(h.query)}
                  className="chip"
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {loading ? (
          <FloatWindow title="Dekódování VIN" className="win-enter" collapsible={false}>
            <div className="px-2 py-10 text-center">
              <Droplets className="mx-auto mb-3 size-8 animate-pulse text-hart" />
              <p className="text-lg font-semibold text-fg">Čtu výrobce z NHTSA…</p>
              <p className="mt-1 text-sm text-muted">VIN se ověřuje živě, bez jazykového modelu.</p>
            </div>
          </FloatWindow>
        ) : null}

        {error && !loading ? <div className="toast-error">{error}</div> : null}

        {plan && !loading ? (
          <PlanResult
            plan={plan}
            onClose={() => setPlan(null)}
            onAi={plan.confidence !== "high" ? runAi : undefined}
            aiBusy={aiBusy}
            aiNote={aiNote}
          />
        ) : null}

        {!plan && !loading && !showSug ? <EmptyState onPick={(q) => void generate(q)} /> : null}

        <p className="dock mt-2">{`${STATS.vehicles.toLocaleString("cs")} motorizací · ${STATS.brands} značek · ${STATS.models.toLocaleString("cs")} modelů`}</p>
      </div>

      <CatalogDialog
        open={showCat}
        count={catalog.length}
        onClose={() => setShowCat(false)}
        onChange={setCatalog}
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-subtle">{label}</span>
      {children}
    </label>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  const examples = ["Octavia 2.0 TDI", "Golf 1.5 TSI", "BMW 320d"];
  return (
    <FloatWindow variant="widget" className="win-enter text-center">
      <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-3xl bg-fg/8">
        <Droplets className="size-8 text-hart" />
      </span>
      <p className="text-xl font-semibold tracking-tight text-fg">Zadejte vozidlo nebo VIN</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
        Plán se skládá z norem VW 504/507, BMW LL-04, MB 229.51 a dalších — ne z jazykového modelu.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {examples.map((q) => (
          <button key={q} type="button" className="chip" onClick={() => onPick(q)}>
            {q}
          </button>
        ))}
      </div>
    </FloatWindow>
  );
}
