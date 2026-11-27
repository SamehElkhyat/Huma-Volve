"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { meetingsApi, type MeetingQuery } from "./api";
import type { ConvertFormValues, MeetingFormValues, SummaryFormValues } from "./schemas";

export const meetingKeys = {
  all: ["meetings"] as const,
  list: (q: MeetingQuery) => ["meetings", "list", q] as const,
  detail: (id: number) => ["meetings", "detail", id] as const,
};

export const useMeetings = (q: MeetingQuery) => useQuery({ queryKey: meetingKeys.list(q), queryFn: () => meetingsApi.list(q), placeholderData: keepPreviousData });
export const useMeeting = (id: number) => useQuery({ queryKey: meetingKeys.detail(id), queryFn: () => meetingsApi.get(id) });

function useInvalidate() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: meetingKeys.all }), qc.invalidateQueries({ queryKey: ["dashboard"] })]);
}

export function useCreateMeeting() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: MeetingFormValues) => meetingsApi.create(v), onSuccess: invalidate });
}
export function useUpdateMeeting(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: Partial<MeetingFormValues>) => meetingsApi.update(id, v), onSuccess: invalidate });
}
export function useDeleteMeeting() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => meetingsApi.remove(id), onSuccess: invalidate });
}
export function useSetAttendance(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (a: { user_id: number; attended: boolean }[]) => meetingsApi.setAttendance(id, a), onSuccess: invalidate });
}
export function useGenerateSummary(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (text?: string) => meetingsApi.generateSummary(id, text), onSuccess: invalidate });
}
export function useUpdateSummary(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: SummaryFormValues) => meetingsApi.updateSummary(id, v), onSuccess: invalidate });
}
export function useCreateTasksFromSummary(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: ConvertFormValues) => meetingsApi.createTasks(id, v),
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: ["tasks"] }), qc.invalidateQueries({ queryKey: ["projects"] }), qc.invalidateQueries({ queryKey: ["dashboard"] })]),
  });
}
