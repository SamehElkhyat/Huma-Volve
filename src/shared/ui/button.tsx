import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-hover rounded-pill",
        outline: "border border-secondary text-ink bg-surface hover:bg-canvas rounded-card",
        soft: "bg-primary-soft text-primary hover:bg-primary/15 rounded-pill",
        ghost: "text-ink hover:bg-canvas rounded-card",
        danger: "bg-danger text-white hover:bg-danger/90 rounded-pill",
      },
      size: {
        md: "text-[14px] leading-none px-5 py-[13px]",
        sm: "text-[14px] leading-none px-4 py-2.5",
        icon: "size-10 rounded-card",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonStyles> {
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({ className, variant, size, loading, leftIcon, rightIcon, children, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonStyles({ variant, size }), className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
