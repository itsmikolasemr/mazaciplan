import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function FloatWindow({
  title,
  children,
  className,
  bodyClassName,
  toolbar,
  onClose,
  collapsible = true,
  variant = "window",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  toolbar?: ReactNode;
  onClose?: () => void;
  collapsible?: boolean;
  variant?: "window" | "widget";
}) {
  const [min, setMin] = useState(false);

  if (variant === "widget") {
    return <section className={cn("win win-widget", className)}>{children}</section>;
  }

  return (
    <section className={cn("win", min && "win-min", className)}>
      <header className={cn("win-chrome", !title && !toolbar && "win-chrome-slim")}>
        <span className="win-grabber" aria-hidden />
        <div className="win-bar">
          <div className="win-lights">
            {onClose ? (
              <button type="button" className="tl tl-close" aria-label="Zavřít" onClick={onClose} />
            ) : (
              <span className="tl tl-close tl-idle" />
            )}
            {collapsible ? (
              <button
                type="button"
                className="tl tl-min"
                aria-label={min ? "Obnovit okno" : "Minimalizovat"}
                onClick={() => setMin((v) => !v)}
              />
            ) : (
              <span className="tl tl-min tl-idle" />
            )}
            <span className="tl tl-max tl-idle" />
          </div>
          {title ? <p className="win-title">{title}</p> : null}
          <div className="win-tools no-print">{toolbar}</div>
        </div>
      </header>
      {min ? null : <div className={cn("win-body", bodyClassName)}>{children}</div>}
    </section>
  );
}
