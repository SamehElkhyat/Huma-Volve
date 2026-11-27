export const ROLES = ["Administrator", "Project Manager", "Team Member"] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | "users.read"
  | "users.manage"
  | "teams.manage"
  | "projects.manage"
  | "tasks.create"
  | "tasks.assign"
  | "meetings.manage"
  | "reports.members"
  | "audit.read"
  | "ai.settings.read"
  | "ai.settings.write";

const MANAGER: Permission[] = [
  "users.read",
  "teams.manage",
  "projects.manage",
  "tasks.create",
  "tasks.assign",
  "meetings.manage",
  "reports.members",
  "audit.read",
  "ai.settings.read",
];

/**
 * UI-level capability map used ONLY to decide what to render. The backend remains the authority:
 * every mutation still surfaces a 403 as a toast. Verified live: Administrator and Project Manager
 * both read /users, /audit-logs and /ai/settings; only Administrator may update users and AI settings.
 */
const MATRIX: Record<Role, ReadonlySet<Permission>> = {
  Administrator: new Set<Permission>([...MANAGER, "users.manage", "ai.settings.write"]),
  "Project Manager": new Set<Permission>(MANAGER),
  "Team Member": new Set<Permission>([]),
};

export function can(roles: readonly string[] | undefined, permission: Permission): boolean {
  return !!roles?.some((r) => MATRIX[r as Role]?.has(permission));
}

export function primaryRole(roles: readonly string[] | undefined): Role | undefined {
  return ROLES.find((r) => roles?.includes(r));
}
