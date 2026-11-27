"use client";

import { useId, type ReactNode, type Ref, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";
import { Select } from "./select";

/** Shared "notched label over the border" wrapper, matching the Figma inputs. */
function Notched({ id, label, error, children, className }: { id: string; label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        {children}
        <label htmlFor={id} className="bg-surface text-body pointer-events-none absolute -top-[9px] left-[17px] px-1 text-xs leading-[18px]">
          {label}
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-danger mt-1.5 px-1 text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

export function TextAreaField({ label, error, className, id, ref, ...props }: TextAreaFieldProps) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <Notched id={inputId} label={label} error={error} className={className}>
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        rows={4}
        className={cn(
          "bg-field text-ink placeholder:text-body w-full resize-y rounded-field border px-4 py-4 text-base outline-none focus:border-primary",
          error ? "border-danger" : "border-outline",
        )}
        {...props}
      />
    </Notched>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  ref?: Ref<HTMLSelectElement>;
}

export function SelectField({ label, error, className, id, children, ref, ...props }: SelectFieldProps) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <Notched id={inputId} label={label} error={error} className={className}>
      <Select ref={ref} id={inputId} variant="field" wrapperClassName="w-full" aria-invalid={!!error || undefined} className={cn("focus:border-primary", error && "border-danger")} {...props}>
        {children}
      </Select>
    </Notched>
  );
}
