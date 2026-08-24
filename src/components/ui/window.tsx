import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function FloatWindow({
  title,
  children,
  className,
  bodyClassName,
  toolbar,
  onClose,
  variant = "window",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  toolbar?: ReactNode;
  onClose?: () => void;
  variant?: "window" | "widget";
}) {
  if (variant === "widget") {
    return <section className={cn("win win-widget", className)}>{children}</section>;
  }

  const hasBar = Boolean(title || toolbar || onClose);

  return (
    <section className={cn("win", className)}>
      <header className={cn("win-chrome", !hasBar && "win-chrome-slim")}>
        <span className="win-grabber" aria-hidden />
        {hasBar ? (
          <div className="win-bar">
            {title ? <p className="win-title">{title}</p> : <span className="win-title" />}
            <div className="win-tools no-print">
              {toolbar}
              {onClose ? (
                <button type="button" className="win-x" aria-label="Zavřít" onClick={onClose}>
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>
      <div className={cn("win-body", bodyClassName)}>{children}</div>
    </section>
  );
}
