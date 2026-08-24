import { Database } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { FloatWindow } from "@/components/ui/window";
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
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-overlay backdrop-blur-md"
        onClick={onClose}
        aria-label="Zavřít"
      />
      <FloatWindow
        title="Katalog produktů"
        onClose={onClose}
        collapsible={false}
        className="relative w-full max-w-md win-enter"
      >
        <p className="mb-4 text-sm leading-relaxed text-muted">
          Nahrajte export z e-Store (xlsx/csv). Soubory se slučují — motorové oleje, převodové i
          chladicí kapaliny můžete nahrát postupně.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
          }}
          className="mb-4 block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-hart file:px-4 file:py-2 file:text-xs file:font-medium file:text-on-hart"
        />
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-fg/8 px-4 py-3 text-sm text-muted">
          <Database className="size-4 text-subtle" />
          V paměti: <b className="font-medium text-fg">{count}</b> položek
        </div>
        <div className="flex justify-end gap-2">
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
            Hotovo
          </Button>
        </div>
      </FloatWindow>
    </div>
  );
}
