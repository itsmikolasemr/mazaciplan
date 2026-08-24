import { Database, X } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  clearCatalog,
  mergeCatalog,
  parseCatalogRows,
  saveCatalog,
  type CatalogItem,
} from "@/lib/plan/catalog";

export function CatalogDialog({
  open,
  count,
  onClose,
  onChange,
}: {
  open: boolean;
  count: number;
  onClose: () => void;
  onChange: (items: CatalogItem[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  async function onFile(file: File) {
    try {
      const buf = await file.arrayBuffer();
      const XLSX = await import("xlsx");
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0] ?? ""];
      if (!sheet) return;
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
      const incoming = parseCatalogRows(rows);
      const existing = JSON.parse(localStorage.getItem("mazaci:catalog:v2") || "[]") as CatalogItem[];
      const merged = mergeCatalog(existing, incoming);
      saveCatalog(merged);
      onChange(merged);
    } catch {
      window.alert("Soubor se nepodařilo načíst. Použijte Excel nebo CSV z e-Store HART.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div className="w-full max-w-md border border-border-strong bg-bg-elevated p-6 shadow-[var(--shadow-panel)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-xs tracking-[0.2em] text-brass">E-STORE HART</p>
            <h2 className="mt-1 font-display text-3xl text-fg">Katalog produktů</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Zavřít">
            <X className="size-4" />
          </Button>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-muted">
          Nahrajte export z e-Store (xlsx/csv). Soubory se slučují — motorové oleje, převodové i chladicí
          kapaliny můžete nahrát postupně. Kódy HART se pak doplní do plánu.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
          }}
          className="mb-4 block w-full text-sm text-muted file:mr-3 file:border-0 file:bg-hart file:px-3 file:py-2 file:font-display file:text-xs file:tracking-widest file:text-white"
        />
        <div className="mb-6 flex items-center gap-3 border border-border bg-surface px-4 py-3 font-mono text-sm text-muted">
          <Database className="size-4 text-brass" />
          V paměti: <b className="text-fg">{count}</b> položek
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearCatalog();
              onChange([]);
            }}
          >
            Vymazat
          </Button>
          <Button size="sm" onClick={onClose}>
            Zavřít
          </Button>
        </div>
      </div>
    </div>
  );
}
