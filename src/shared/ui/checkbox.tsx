"use client";

import { Check } from "lucide-react";
import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

/** Native checkbox (keyboard/AT friendly) drawn at the Figma size of 20px. */
export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className={cn("text-body inline-flex cursor-pointer items-center gap-2.5 text-base", className)}>
      <span className="relative inline-flex size-5 shrink-0">
        <input id={inputId} type="checkbox" className="peer border-outline checked:bg-primary checked:border-primary bg-surface absolute inset-0 size-5 cursor-pointer appearance-none rounded-[4px] border" {...props} />
        <Check className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden />
      </span>
      {label}
    </label>
  );
}
