import { ChevronDown } from "lucide-react";
import type { Ref, SelectHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** `pill` = compact 12px control used in card headers; `outline` = 40px bordered filter used on list pages. */
  variant?: "pill" | "outline" | "field";
  wrapperClassName?: string;
  ref?: Ref<HTMLSelectElement>;
}

/** Native <select> (best mobile UX + full a11y) dressed to match the Figma dropdown chips. */
export function Select({ variant = "outline", className, wrapperClassName, children, ref, ...props }: SelectProps) {
  return (
    <span className={cn("relative inline-flex items-center", wrapperClassName)}>
      <select
        ref={ref}
        className={cn(
          "text-secondary w-full cursor-pointer appearance-none bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60",
          variant === "pill" && "py-1 pr-6 pl-1 text-xs font-medium",
          variant === "outline" && "font-rubik border-secondary h-10 rounded-card border bg-surface py-2.5 pr-10 pl-4 text-xs",
          variant === "field" && "border-outline bg-field text-ink h-14 rounded-field border px-4 pr-10 text-base",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className={cn("text-secondary pointer-events-none absolute", variant === "pill" ? "right-0 size-4" : "right-3 size-5")} aria-hidden />
    </span>
  );
}
