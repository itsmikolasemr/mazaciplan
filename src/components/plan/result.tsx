import {
  AlertCircle,
  ChevronDown,
  Clock,
  Cog,
  Disc,
  Droplets,
  ExternalLink,
  Filter,
  Info,
  Printer,
  Settings2,
  ShieldAlert,
  Snowflake,
} from "lucide-react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { CopyCode } from "@/components/plan/copy-code";
import type { FilterRef, LubricationPlan, PlanSection } from "@/lib/plan/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  motor: Cog,
  prevodovka: Settings2,
  diferencial: Disc,
  reduktor: Droplets,
  chlazeni: Snowflake,
  brzdy: ShieldAlert,
};

export function PlanResult({
  plan,
  onAi,
  aiBusy,
  aiNote,
}: {
  plan: LubricationPlan;
  onAi?: () => void;
  aiBusy?: boolean;
  aiNote?: string | null;
}) {
  const v = plan.vozidlo;
  return (
    <div className="space-y-6">
      <article className="border border-border-strong bg-surface/80">
        <div className="h-1 bg-linear-to-r from-transparent via-brass to-transparent" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-display text-xs tracking-[0.22em] text-brass">
                {plan.familyName}
                {plan.confidence === "high" ? " · ověřená řada" : " · odvozeno z norem"}
              </p>
              <h2 className="mt-2 font-display text-5xl leading-none text-fg sm:text-6xl">
                {v.znacka} <span className="text-brass">{v.model}</span>
              </h2>
              {v.generace ? (
                <p className="mt-2 font-display text-sm tracking-[0.18em] text-subtle uppercase">
                  Generace {v.generace}
                </p>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              {v.rok ? (
                <span className="font-mono text-3xl font-semibold text-hart">{v.rok}</span>
              ) : null}
              <Button variant="ghost" size="icon" className="no-print" onClick={() => window.print()} aria-label="Tisk">
                <Printer className="size-4" />
              </Button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-4">
            <Meta label="Kód motoru" value={v.kod_motoru} />
            <Meta label="Výkon" value={v.vykon} />
            <Meta label="Objem" value={v.objem_motoru} />
            <Meta label="Palivo" value={v.palivo} />
            <Meta label="Pohon" value={v.pohon} />
          </div>
          {plan.poznamka_identifikace ? (
            <p className="mt-5 flex gap-2 text-sm italic text-subtle">
              <Info className="mt-0.5 size-4 shrink-0 text-brass" />
              {plan.poznamka_identifikace}
            </p>
          ) : null}
        </div>
      </article>

      {plan.confidence !== "high" && onAi ? (
        <div className="no-print flex flex-col gap-3 border border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            Motorová řada je odhad. Můžete nechat doplnit kód a objemy z Grok.
          </p>
          <Button variant="subtle" size="sm" disabled={aiBusy} onClick={onAi}>
            {aiBusy ? "Doplňuji…" : "Doplnit z Grok"}
          </Button>
        </div>
      ) : null}
      {aiNote ? (
        <div className="border border-border bg-surface px-5 py-4 text-sm leading-relaxed text-muted whitespace-pre-wrap">
          {aiNote}
        </div>
      ) : null}

      <div className="space-y-3">
        {plan.sekce.map((s, i) => (
          <Section key={s.id} section={s} defaultOpen={i === 0} />
        ))}
      </div>

      {plan.filtry.length > 0 ? <FiltersBlock items={plan.filtry} /> : null}

      <div className="border border-border bg-surface p-5 sm:p-6">
        <h3 className="font-display text-2xl text-brass">Zdroje — živá data a katalogy</h3>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          REPXPERT a PartsLink24 nemají veřejné API. Otevřete je s VIN / kódem motoru. Olejové
          specifikace v plánu jsou z norem výrobců, ne z Gemini.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {plan.zdroje.map((z) => (
            <li key={z.id}>
              <a
                href={z.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-3 border border-border bg-bg/40 px-4 py-3 hover:border-brass/50"
              >
                <span>
                  <span className="block font-medium text-fg">{z.nazev}</span>
                  <span className="mt-1 block text-xs text-subtle">{z.popis}</span>
                </span>
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-brass" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {plan.technicke_poznamky.length > 0 ? (
        <div className="border border-border bg-surface p-5 sm:p-6">
          <h3 className="mb-4 font-display text-2xl text-brass">Technické poznámky</h3>
          <ul className="space-y-3">
            {plan.technicke_poznamky.map((n) => (
              <li key={n} className="flex gap-3 text-sm leading-relaxed text-muted">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-brass" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="border border-border bg-bg/30 p-3">
      <div className="font-display text-[11px] tracking-[0.16em] text-brass uppercase">{label}</div>
      <div className="mt-1 font-mono text-sm font-semibold text-fg">{value}</div>
    </div>
  );
}

function Section({ section, defaultOpen }: { section: PlanSection; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = ICONS[section.id] ?? Cog;
  const vol = section.polozky[0]?.objem;
  return (
    <section className={cn("border bg-surface/70", open ? "border-border-strong" : "border-border")}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-4 p-4 text-left hover:bg-surface-2 sm:p-5"
      >
        <span className="flex size-10 items-center justify-center border border-brass/30 bg-brass/10">
          <Icon className="size-5 text-brass" />
        </span>
        <h3 className="flex-1 font-display text-3xl leading-none text-fg">{section.nazev}</h3>
        {vol ? <span className="font-mono text-xl font-semibold text-hart sm:text-2xl">{vol}</span> : null}
        <ChevronDown className={cn("size-5 text-subtle transition-transform", open && "rotate-180 text-brass")} />
      </button>
      {open
        ? section.polozky.map((item) => (
            <div key={item.nazev} className="border-t border-border px-5 py-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                <h4 className="font-display text-2xl text-brass">{item.nazev}</h4>
                {item.objem ? (
                  <span className="font-display text-3xl text-hart">{item.objem}</span>
                ) : null}
              </div>
              <div className="mb-4 flex flex-wrap gap-2">
                {item.viskozita ? (
                  <span className="bg-brass px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-ink uppercase">
                    {item.viskozita}
                  </span>
                ) : null}
                {item.specifikace.map((s) => (
                  <span
                    key={s}
                    className="border border-border bg-surface-2 px-2.5 py-1 font-mono text-[11px] tracking-wider text-muted uppercase"
                  >
                    {s}
                  </span>
                ))}
              </div>
              {item.interval_vymeny ? (
                <p className="mb-4 flex items-center gap-2 border border-border bg-bg/40 px-3 py-2 font-mono text-xs text-subtle">
                  <Clock className="size-3.5 text-brass" />
                  {item.interval_vymeny}
                </p>
              ) : null}
              {item.poznamka ? <p className="mb-4 text-xs text-subtle">{item.poznamka}</p> : null}
              {item.alternativy.length > 0 ? (
                <div className="space-y-2">
                  <p className="font-display text-[11px] tracking-[0.18em] text-subtle uppercase">
                    HART a alternativy
                  </p>
                  {item.alternativy.map((a) => (
                    <div
                      key={a.brand + a.product}
                      className="flex flex-col justify-between gap-2 border border-border bg-bg/30 p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="text-sm font-semibold text-fg">{a.brand}</div>
                        <div className="mt-0.5 font-mono text-xs text-muted">{a.product}</div>
                      </div>
                      {a.kod_hart ? <CopyCode code={a.kod_hart} /> : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        : null}
    </section>
  );
}

function FiltersBlock({ items }: { items: FilterRef[] }) {
  return (
    <section className="border border-border bg-surface/70 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <Filter className="size-5 text-brass" />
        <h3 className="font-display text-3xl text-fg">Filtry</h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((f) => (
          <div key={f.kind + f.nazev} className="border border-border bg-bg/30 p-4">
            <p className="font-display text-lg text-brass">{f.nazev}</p>
            {f.oe.length > 0 ? (
              <p className="mt-2 font-mono text-xs text-muted">OE: {f.oe.join(" · ")}</p>
            ) : null}
            {f.aftermarket.length > 0 ? (
              <ul className="mt-2 space-y-1 font-mono text-xs text-subtle">
                {f.aftermarket.map((a) => (
                  <li key={a.brand + a.nr}>
                    {a.brand} {a.nr}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
