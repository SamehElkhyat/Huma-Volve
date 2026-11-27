"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/shared/lib/cn";

interface LabeledFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Settings-style input from the Figma profile screens: bold label above, pill input with 12px padding. */
export function LabeledField({ label, icon, error, hint, className, id, ref, readOnly, ...props }: LabeledFieldProps) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-sm font-bold text-[#1E293B]">
        {label}
      </label>
      <div className={cn("flex items-center gap-3 rounded-full border bg-white p-3 transition-colors focus-within:border-primary", error ? "border-danger" : "border-[#CBD5E1]", readOnly && "bg-[#F8FAFC]")}>
        {icon ? <span className="flex size-5 shrink-0 items-center justify-center text-[#475569] [&>svg]:size-5" aria-hidden>{icon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          readOnly={readOnly}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-[#475569] outline-none placeholder:text-[#475569]/60"
          {...props}
        />
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-danger px-3 text-xs">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="px-3 text-xs text-[#475569]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
