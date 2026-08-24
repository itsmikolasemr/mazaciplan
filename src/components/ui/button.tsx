import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-display tracking-[0.14em] uppercase transition-transform duration-[var(--motion-quick)] disabled:opacity-45 disabled:pointer-events-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/70",
  {
    variants: {
      variant: {
        primary: "bg-hart text-white hover:bg-hart-hover",
        brass: "bg-brass text-ink hover:brightness-110",
        ghost: "bg-transparent text-muted border border-border hover:bg-surface-2 hover:text-fg",
        subtle: "bg-surface-2 text-fg border border-border hover:border-border-strong",
      },
      size: {
        sm: "h-10 px-3 text-xs",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-5 text-sm",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
