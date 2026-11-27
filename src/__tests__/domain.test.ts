import { describe, expect, it } from "vitest";
import { can, primaryRole } from "@/core/auth/permissions";
import { ApiError, errorMessage } from "@/core/http/errors";
import { normalizePriority, normalizeStatus } from "@/shared/domain/task";
import { safeNext } from "@/shared/lib/forms";
import { summarySchema } from "@/features/meetings/schemas";

describe("task vocabulary normalisation (backend mixes casing)", () => {
  it("maps dashboard snake_case and task-endpoint Title Case to one canonical form", () => {
    expect(normalizeStatus("in_progress")).toBe("In Progress");
    expect(normalizeStatus("In Review")).toBe("In Review");
    expect(normalizeStatus("pending")).toBe("Pending");
    expect(normalizePriority("critical")).toBe("Critical");
    expect(normalizePriority("MEDIUM")).toBe("Medium");
  });
});

describe("role capability map (UI gating only; backend stays the authority)", () => {
  it("grants managers write access but only admins manage users and AI settings", () => {
    expect(can(["Project Manager"], "projects.manage")).toBe(true);
    expect(can(["Project Manager"], "users.manage")).toBe(false);
    expect(can(["Project Manager"], "users.read")).toBe(true);
    expect(can(["Administrator"], "ai.settings.write")).toBe(true);
    expect(can(["Team Member"], "tasks.create")).toBe(false);
    expect(can(undefined, "users.read")).toBe(false);
    expect(primaryRole(["Team Member", "Administrator"])).toBe("Administrator");
  });
});

describe("safeNext (open-redirect guard)", () => {
  it("only allows same-origin relative paths", () => {
    expect(safeNext("/projects/3?tab=files")).toBe("/projects/3?tab=files");
    expect(safeNext("//evil.com")).toBe("/dashboard");
    expect(safeNext("https://evil.com")).toBe("/dashboard");
    expect(safeNext(String.raw`/\evil.com`)).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
  });
});

describe("ApiError", () => {
  it("exposes status helpers, field messages and a friendly 403 message", () => {
    const e = new ApiError("The given data was invalid.", 422, { "members.0.role_in_team": ["bad role"] });
    expect(e.isValidation).toBe(true);
    expect(e.fieldMessage("members.0.role_in_team")).toBe("bad role");
    expect(errorMessage(new ApiError("x", 403))).toMatch(/permission/i);
    expect(errorMessage(new ApiError("down", 0))).toMatch(/reach the server/i);
  });
});

describe("meeting summary polymorphism (live backend returns strings OR objects)", () => {
  const base = { id: 1, meeting_id: 2, decisions_made: [], risks: [], next_steps: [], generated_by_ai: true };
  it("normalises action_items and assigned_tasks", () => {
    const a = summarySchema.parse({ ...base, action_items: ["Run the load test"], assigned_tasks: ["Alex: Run the load test"] });
    expect(a.action_items[0]).toEqual({ title: "Run the load test", assignee: null, priority: null });
    const b = summarySchema.parse({ ...base, action_items: [{ title: "Gather feedback", suggested_assignee: "Elena", priority: "High" }], assigned_tasks: { Elena: "Collect templates" } });
    expect(b.action_items[0]).toEqual({ title: "Gather feedback", assignee: "Elena", priority: "High" });
    expect(b.assigned_tasks).toEqual(["Elena: Collect templates"]);
  });
});
