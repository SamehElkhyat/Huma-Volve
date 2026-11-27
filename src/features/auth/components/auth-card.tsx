import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Sign-up uses the larger 36/700 heading from the design. */
  emphasis?: "default" | "bold";
}

/** 601px white card, 24px radius, 64px padding (Figma "Sign In"). Scales down on small screens. */
export function AuthCard({ title, subtitle, children, emphasis = "default" }: AuthCardProps) {
  return (
    <section className="bg-surface shadow-auth w-full max-w-[601px] rounded-3xl px-5 py-8 sm:px-10 sm:py-12 md:p-16">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-5 text-center">
          <h1 className={cn("text-heading", emphasis === "bold" ? "text-4xl leading-[1.25] font-bold" : "text-[31px] leading-[1.5] font-semibold")}>{title}</h1>
          <p className="text-body text-base">{subtitle}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

export function OrDivider() {
  return (
    <div className="text-body flex items-center gap-4 text-base" role="separator" aria-label="or">
      <span className="bg-body/60 h-px flex-1" />
      OR
      <span className="bg-body/60 h-px flex-1" />
    </div>
  );
}
