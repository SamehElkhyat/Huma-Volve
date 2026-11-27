import { describe, expect, it } from "vitest";
import { z } from "zod";
import { dataEnvelope, nestedPageSchema, paginatorSchema, topLevelPageEnvelope } from "@/core/http/envelope";

const item = z.object({ id: z.number() });
const meta = { current_page: 2, last_page: 5, per_page: 15, total: 70 };

describe("pagination envelopes (four backend shapes are normalised to Page<T>)", () => {
  it("shape A: data.{data,meta}", () => {
    const r = dataEnvelope(nestedPageSchema(item)).parse({ success: true, data: { data: [{ id: 1 }], links: {}, meta } });
    expect(r.data.items).toEqual([{ id: 1 }]);
    expect(r.data.meta).toEqual({ currentPage: 2, lastPage: 5, perPage: 15, total: 70 });
  });
  it("shape B: top-level data[] + meta, extra counters preserved", () => {
    const r = topLevelPageEnvelope(item).parse({ success: true, data: [{ id: 9 }], meta: { ...meta, unread_count: 4 } });
    expect(r.items).toHaveLength(1);
    expect(r.extra).toEqual({ unread_count: 4 });
  });
  it("shape C: Laravel paginator inside data", () => {
    const r = dataEnvelope(paginatorSchema(item)).parse({ success: true, data: { data: [{ id: 3 }], current_page: 1, last_page: 1, per_page: 10, total: 1 } });
    expect(r.data.meta.total).toBe(1);
  });
  it("rejects malformed payloads instead of letting them leak into the UI", () => {
    expect(dataEnvelope(nestedPageSchema(item)).safeParse({ success: true, data: { data: [{ id: "x" }], meta } }).success).toBe(false);
  });
});
