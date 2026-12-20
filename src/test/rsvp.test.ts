import { describe, expect, it } from "vitest";

import { adminKeyMatches, rsvpInputSchema } from "@/lib/rsvp.shared";

describe("management key", () => {
  it("opens the response list only for the exact key", () => {
    expect(adminKeyMatches("bi-mat-123", "bi-mat-123")).toBe(true);
    expect(adminKeyMatches("bi-mat-124", "bi-mat-123")).toBe(false);
    expect(adminKeyMatches("bi-mat", "bi-mat-123")).toBe(false);
  });
  it("stays closed while no key is configured", () => {
    expect(adminKeyMatches("", undefined)).toBe(false);
    expect(adminKeyMatches("anything", undefined)).toBe(false);
    expect(adminKeyMatches("", "")).toBe(false);
  });
});

describe("guest response", () => {
  it("accepts only yes or no", () => {
    const base = { code: "abc123", name: "Bạn", time: "09:00" };
    expect(rsvpInputSchema.parse({ ...base, status: "yes" }).code).toBe("ABC123");
    expect(rsvpInputSchema.safeParse({ ...base, status: "maybe" }).success).toBe(false);
  });
});
