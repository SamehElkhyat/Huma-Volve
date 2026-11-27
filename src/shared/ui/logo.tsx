import Link from "next/link";
import { cn } from "@/shared/lib/cn";

export function Logo({ className, href = "/dashboard" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("font-rubik text-ink text-xl leading-4 font-normal", className)}>
      Collabspace
    </Link>
  );
}
