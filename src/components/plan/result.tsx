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
import { FloatWindow } from "@/components/ui/window";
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
  onClose,
  onAi,
  aiBusy,
  aiNote,
}: {
  plan: LubricationPlan;
  onClose?: () => void;
  onAi?: () => void;
  aiBusy?: boolean;
  aiNote?: string | null;
}) {
  const v = plan.vozidlo;
  const metas = [
    ["Motor", v.kod_motoru],
    ["Výkon", v.vykon],
    ["Objem", v.objem_motoru],
    ["Palivo", v.palivo],
    ["Pohon", v.pohon],
  ].filter(([, val]) => val) as [string, string][];

  return (
    <FloatWindow
      className="win-enter"
      title={plan.familyName}
      onClose={onClose}
      toolbar={
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          onClick={() => window.print()}
          aria-label="Tisk"
        >
          <Printer className="size-4" />
        </Button>
      }
    >
      <p className="text-xs font-medium text-subtle">
        {plan.familyName}
        {plan.confidence === "high" ? " · ověřená řada" : " · odvozeno z norem"}
      </p>
      <h2 className="mt-1 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
        {v.znacka} {v.model}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {[v.generace ? `Generace ${v.generace}` : null, v.rok].filter(Boolean).join(" · ")}
      </p>

      {metas.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {metas.map(([label, value]) => (
            <span key={label} className="meta-pill">
              <span className="text-subtle">{label}</span>
              <span className="font-mono text-fg">{value}</span>
            </span>
          ))}
        </div>
      ) : null}

      {plan.poznamka_identifikace ? (
        <p className="mt-4 flex gap-2 text-sm leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-subtle" />
          {plan.poznamka_identifikace}
        </p>
      ) : null}

      {plan.confidence !== "high" && onAi ? (
        <div className="no-print mt-4 flex flex-col gap-3 rounded-2xl bg-fg/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">Motorová řada je odhad. Doplnit kód a objemy z Grok.</p>
          <Button variant="subtle" size="sm" disabled={aiBusy} onClick={onAi}>
            {aiBusy ? "Doplňuji…" : "Doplnit z Grok"}
          </Button>
        </div>
      ) : null}
      {aiNote ? (
        <div className="mt-3 rounded-2xl bg-fg/8 px-4 py-3 text-sm leading-relaxed text-muted whitespace-pre-wrap">
          {aiNote}
        </div>
      ) : null}

      <p className="ios-kicker">Maziva</p>
      <div className="ios-list">
        {plan.sekce.map((s, i) => (
          <Section key={s.id} section={s} defaultOpen={i === 0} />
        ))}
      </div>

      {plan.filtry.length > 0 ? <FiltersBlock items={plan.filtry} /> : null}

      <p className="ios-kicker">Katalogy</p>
      <div className="ios-list">
        {plan.zdroje.map((z) => (
          <a
            key={z.id}
            href={z.url}
            target="_blank"
            rel="noreferrer"
            className="ios-row hover:bg-fg/6"
          >
            <span className="ios-icon">
              <ExternalLink className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-fg">{z.nazev}</span>
              <span className="mt-0.5 block text-xs text-subtle">{z.popis}</span>
            </span>
          </a>
        ))}
      </div>

      {plan.technicke_poznamky.length > 0 ? (
        <>
          <p className="ios-kicker">Poznámky</p>
          <div className="ios-list px-4 py-3">
            <ul className="space-y-3">
              {plan.technicke_poznamky.map((n) => (
                <li key={n} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-subtle" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </FloatWindow>
  );
}

function Section({ section, defaultOpen }: { section: PlanSection; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = ICONS[section.id] ?? Cog;
  const vol = section.polozky[0]?.objem;
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} className="ios-row">
        <span className={cn("ios-icon", section.id === "motor" && "is-accent")}>
          <Icon className="size-4" />
        </span>
        <h3 className="flex-1 text-base font-semibold tracking-tight text-fg">{section.nazev}</h3>
        {vol ? (
          <span className="font-mono text-sm font-semibold tabular-nums text-hart">{vol}</span>
        ) : null}
        <ChevronDown
          className={cn(
            "size-4 text-subtle transition-transform duration-[var(--motion-fast)] ease-[var(--ease-out)]",
            open && "rotate-180",
          )}
        />
      </button>
      {open
        ? section.polozky.map((item) => (
            <div key={item.nazev} className="ios-panel">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-medium text-fg">{item.nazev}</h4>
                {item.objem ? (
                  <span className="font-mono text-base font-semibold tabular-nums text-hart">
                    {item.objem}
                  </span>
                ) : null}
              </div>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {item.viskozita ? (
                  <span className="rounded-full bg-hart px-2.5 py-1 font-mono text-[11px] font-semibold text-on-hart">
                    {item.viskozita}
                  </span>
                ) : null}
                {item.specifikace.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-fg/8 px-2.5 py-1 font-mono text-[11px] text-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>
              {item.interval_vymeny ? (
                <p className="mb-3 flex items-center gap-2 text-xs text-subtle">
                  <Clock className="size-3.5" />
                  {item.interval_vymeny}
                </p>
              ) : null}
              {item.poznamka ? <p className="mb-3 text-xs text-subtle">{item.poznamka}</p> : null}
              {item.alternativy.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-subtle">HART a alternativy</p>
                  {item.alternativy.map((a) => (
                    <div
                      key={a.brand + a.product}
                      className="flex flex-col justify-between gap-2 rounded-xl bg-fg/8 px-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="text-sm font-medium text-fg">{a.brand}</div>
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
    </>
  );
}

function FiltersBlock({ items }: { items: FilterRef[] }) {
  return (
    <>
      <p className="ios-kicker">Filtry</p>
      <div className="ios-list">
        {items.map((f) => (
          <div key={f.kind + f.nazev} className="ios-row items-start">
            <span className="ios-icon">
              <Filter className="size-4" />
            </span>
            <div className="min-w-0 flex-1 py-0.5">
              <p className="text-sm font-semibold text-fg">{f.nazev}</p>
              {f.oe.length > 0 ? (
                <p className="mt-1 font-mono text-xs text-muted">OE: {f.oe.join(" · ")}</p>
              ) : null}
              {f.aftermarket.length > 0 ? (
                <ul className="mt-1.5 space-y-1 font-mono text-xs text-subtle">
                  {f.aftermarket.map((a) => (
                    <li key={a.brand + a.nr}>
                      {a.brand} {a.nr}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
