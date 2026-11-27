/* eslint-disable @next/next/no-img-element -- remote user avatars come from the API host; sizes are tiny */
import { cn } from "@/shared/lib/cn";
import { initials } from "@/shared/lib/format";

interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ name, src, size = 32, className }: AvatarProps) {
  return (
    <span
      className={cn("bg-violet-soft text-ink inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-medium", className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      title={name ?? undefined}
    >
      {src ? <img src={src} alt={name ?? ""} width={size} height={size} loading="lazy" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

export function AvatarStack({ users, max = 4, size = 24 }: { users: { id: number; name: string; avatar_url?: string | null }[]; max?: number; size?: number }) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <span className="flex items-center -space-x-1.5">
      {shown.map((u) => (
        <Avatar key={u.id} name={u.name} src={u.avatar_url} size={size} className="ring-surface ring-2" />
      ))}
      {extra > 0 ? (
        <span className="bg-canvas text-body ring-surface inline-flex items-center justify-center rounded-full text-[10px] font-medium ring-2" style={{ width: size, height: size }}>
          +{extra}
        </span>
      ) : null}
    </span>
  );
}
