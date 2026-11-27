import type { Permission } from "@/core/auth/permissions";

export interface NavItem {
  href: string;
  label: string;
}

/** Primary tabs, in the order shown in the Figma navbar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projects" },
  { href: "/tasks", label: "Tasks" },
  { href: "/chats", label: "Chats" },
  { href: "/meetings", label: "Meetings" },
  { href: "/reports", label: "Reports" },
];

export interface MenuLink extends NavItem {
  /** Hidden unless the user holds this permission (UI convenience; the backend still enforces it). */
  permission?: Permission;
}

/** Secondary destinations reachable from the account menu. */
export const ACCOUNT_LINKS: MenuLink[] = [
  { href: "/profile", label: "My profile" },
  { href: "/ask-ai", label: "Ask AI" },
  { href: "/teams", label: "Teams" },
  { href: "/admin/users", label: "Users", permission: "users.read" },
  { href: "/admin/ai-settings", label: "AI settings", permission: "ai.settings.read" },
  { href: "/admin/audit-logs", label: "Audit logs", permission: "audit.read" },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
