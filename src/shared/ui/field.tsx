"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/shared/lib/cn";

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Notched caption shown over the top border (Figma: 12px, white background). */
  label: string;
  icon?: ReactNode;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

/** 56px outlined input from the Figma auth screens. Password inputs get a reveal toggle. */
export function Field({ label, icon, error, className, type = "text", id, ref, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errId = `${inputId}-error`;
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        <div
          className={cn(
            "flex h-14 items-center gap-3 rounded-field border bg-field px-4 transition-colors focus-within:border-primary",
            error ? "border-danger" : "border-outline",
          )}
        >
          {icon ? <span className="text-body flex size-5 shrink-0 items-center justify-center [&>svg]:size-5" aria-hidden>{icon}</span> : null}
          <input
            ref={ref}
            id={inputId}
            type={isPassword && reveal ? "text" : type}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? errId : undefined}
            className="text-ink placeholder:text-body h-full min-w-0 flex-1 bg-transparent text-base outline-none"
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              onClick={() => setReveal((v) => !v)}
              aria-label={reveal ? "Hide password" : "Show password"}
              aria-pressed={reveal}
              className="text-body hover:text-ink flex size-8 shrink-0 items-center justify-center rounded-full"
            >
              {reveal ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          ) : null}
        </div>
        <label htmlFor={inputId} className="bg-surface text-body pointer-events-none absolute -top-[9px] left-[17px] px-1 text-xs leading-[18px]">
          {label}
        </label>
      </div>
      {error ? (
        <p id={errId} role="alert" className="text-danger mt-1.5 px-1 text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}
