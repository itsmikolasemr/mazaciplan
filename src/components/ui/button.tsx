import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[transform,background-color,box-shadow,opacity] duration-[var(--motion-quick)] ease-[var(--ease-out)] disabled:opacity-40 disabled:pointer-events-none active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hart/45",
  {
    variants: {
      variant: {
        primary: "bg-hart text-on-hart hover:bg-hart-hover",
        ghost: "bg-transparent text-muted hover:bg-fg/8 hover:text-fg",
        subtle: "bg-fg/6 text-fg hover:bg-fg/10",
      },
      size: {
        sm: "h-10 px-3.5 text-sm",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-5 text-[15px]",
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
