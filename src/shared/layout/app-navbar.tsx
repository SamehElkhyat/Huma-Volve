"use client";

import { ChevronDown, LogOut, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { can, primaryRole } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useLogout, useSession } from "@/features/auth/hooks";
import { NotificationsBell } from "@/features/notifications/components/notifications-bell";
import { cn } from "@/shared/lib/cn";
import { Avatar } from "@/shared/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/shared/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Logo } from "@/shared/ui/logo";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Skeleton } from "@/shared/ui/skeleton";
import { ACCOUNT_LINKS, isActive, PRIMARY_NAV } from "./nav-config";

/** Search has no dedicated backend endpoint; it filters the project list (`/projects?search=`). */
function SearchForm({ className, onDone, autoFocus }: { className?: string; onDone?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/projects?search=${encodeURIComponent(term)}` : "/projects");
    onDone?.();
  }
  return (
    <form onSubmit={submit} role="search" className={cn("bg-canvas flex items-center gap-1 rounded-full p-1 focus-within:ring-1 focus-within:ring-primary", className)}>
      <Search className="text-ink size-6 shrink-0 p-0.5" aria-hidden />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        type="search"
        aria-label="Search projects"
        placeholder="Search"
        className="font-rubik text-ink placeholder:text-ink min-w-0 flex-1 bg-transparent text-sm outline-none"
      />
    </form>
  );
}

function PrimaryTabs({ vertical, onNavigate }: { vertical?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className={cn("bg-canvas rounded-full", vertical ? "flex flex-col gap-1 p-2" : "flex items-center gap-[19px] py-1 pr-2 pl-1")}>
      {PRIMARY_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "font-rubik rounded-full p-2.5 text-xs leading-4 transition-colors",
              active ? "bg-primary text-white" : "text-ink hover:bg-black/5",
              vertical && "px-4 text-sm",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountMenu() {
  const router = useRouter();
  const session = useSession();
  const logout = useLogout();
  const user = session.data;

  if (!user) return <Skeleton className="size-8 rounded-full" />;

  async function signOut() {
    try {
      await logout.mutateAsync();
    } catch (e) {
      toast.error(errorMessage(e));
    }
    router.replace("/login");
  }

  const links = ACCOUNT_LINKS.filter((l) => !l.permission || can(user.roles, l.permission));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex items-center gap-2 rounded-full" aria-label="Account menu">
          <span className="font-rubik hidden text-right text-xs leading-5 font-medium xl:block">
            {user.name}
            <br />
            <span className="text-black/60 font-normal">{user.job_title ?? primaryRole(user.roles)}</span>
          </span>
          <Avatar name={user.name} src={user.avatar_url} size={32} className="ring-1 ring-[#B5B5B5]" />
          <ChevronDown className="text-body size-4 xl:hidden" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          {user.email} · {primaryRole(user.roles) ?? "Member"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {links.map((l) => (
          <DropdownMenuItem key={l.href} asChild>
            <Link href={l.href}>{l.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={signOut}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppNavbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="shadow-nav sticky top-0 z-40 bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-16">
        <div className="flex items-center gap-3 xl:gap-6">
          {/* Mobile / tablet: drawer navigation */}
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <button type="button" aria-label="Open menu" className="hover:bg-canvas flex size-10 items-center justify-center rounded-full lg:hidden">
                <Menu className="size-6" />
              </button>
            </DialogTrigger>
            <DialogContent title="Menu" variant="sheet-left" className="gap-0">
              <div className="flex flex-col gap-4">
                <SearchForm onDone={() => setMenuOpen(false)} />
                <PrimaryTabs vertical onNavigate={() => setMenuOpen(false)} />
              </div>
            </DialogContent>
          </Dialog>
          <Logo />
          <div className="hidden lg:block">
            <PrimaryTabs />
          </div>
        </div>
        <div className="flex items-center gap-2 xl:gap-6">
          <SearchForm className="hidden w-[206px] xl:flex" />
          <Popover open={searchOpen} onOpenChange={setSearchOpen}>
            <PopoverTrigger asChild>
              <button type="button" aria-label="Search" className="hover:bg-canvas hidden size-10 items-center justify-center rounded-full lg:flex xl:hidden">
                <Search className="size-5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3">
              <SearchForm autoFocus onDone={() => setSearchOpen(false)} />
            </PopoverContent>
          </Popover>
          <NotificationsBell />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
