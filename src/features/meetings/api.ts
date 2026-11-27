import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { meetingDetailSchema, meetingPageSchema, summaryResponseSchema, type ConvertFormValues, type MeetingFormValues, type SummaryFormValues } from "./schemas";

export interface MeetingQuery {
  page?: number;
  per_page?: number;
  project_id?: number;
  time_filter?: "upcoming" | "past" | "today";
}

const withSeconds = (t: string) => (t.length === 5 ? `${t}:00` : t);

function payload(v: Partial<MeetingFormValues>) {
  return cleanParams({
    ...v,
    start_time: v.start_time ? withSeconds(v.start_time) : undefined,
    end_time: v.end_time ? withSeconds(v.end_time) : undefined,
    description: v.description || undefined,
  });
}

export const meetingsApi = {
  list: async (q: MeetingQuery) => (await request(meetingPageSchema, { method: "GET", url: "/meetings", params: cleanParams({ per_page: 100, ...q }) })).data,
  get: async (id: number) => (await request(meetingDetailSchema, { method: "GET", url: `/meetings/${id}` })).data,
  create: (v: MeetingFormValues) => request(meetingDetailSchema, { method: "POST", url: "/meetings", data: payload(v) }),
  update: (id: number, v: Partial<MeetingFormValues>) => request(meetingDetailSchema, { method: "PUT", url: `/meetings/${id}`, data: payload(v) }),
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/meetings/${id}` }),
  /** Body shape verified live: attendance = [{ user_id, attended }] (the Postman description says status, which is wrong). */
  setAttendance: (id: number, attendance: { user_id: number; attended: boolean }[]) =>
    request(messageResponseSchema, { method: "PATCH", url: `/meetings/${id}/attendance`, data: { attendance } }),
  /** Postman documents both `notes` and `transcript`; both are sent so either contract is satisfied. */
  generateSummary: async (id: number, text?: string) =>
    (await request(summaryResponseSchema, { method: "POST", url: `/meetings/${id}/summary/generate`, data: text ? { notes: text, transcript: text } : {} })).data,
  updateSummary: async (id: number, v: SummaryFormValues) =>
    (
      await request(summaryResponseSchema, {
        method: "PUT",
        url: `/meetings/${id}/summary`,
        data: { summary: v.summary, decisions_made: v.decisions.split("\n").map((s) => s.trim()).filter(Boolean) },
      })
    ).data,
  createTasks: (id: number, v: ConvertFormValues) =>
    request(messageResponseSchema, { method: "POST", url: `/meetings/${id}/summary/create-tasks`, data: cleanParams(v) }),
};
