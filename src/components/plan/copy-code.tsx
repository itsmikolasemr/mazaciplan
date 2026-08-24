import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function CopyCode({ code, label = "Kód" }: { code: string; label?: string }) {
  const [ok, setOk] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setOk(true);
    window.setTimeout(() => setOk(false), 1400);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors",
        ok
          ? "border-ok/50 bg-ok/15 text-ok"
          : "border-brass/50 bg-brass/10 text-brass hover:bg-brass/20",
      )}
    >
      {ok ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {ok ? "Zkopírováno" : `${label}: ${code}`}
    </button>
  );
}
