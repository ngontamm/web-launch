import { describe, expect, it } from "vitest";

import { adminKeyMatches, changePasswordSchema, rsvpInputSchema } from "@/lib/rsvp.shared";

describe("management key", () => {
  it("opens the response list only for the exact key", () => {
    expect(adminKeyMatches("bi-mat-123", "bi-mat-123")).toBe(true);
    expect(adminKeyMatches("bi-mat-124", "bi-mat-123")).toBe(false);
    expect(adminKeyMatches("bi-mat", "bi-mat-123")).toBe(false);
  });
  it("ignores letter case, so it can be typed in the invite-code box", () => {
    expect(adminKeyMatches("BI-MAT-123", "bi-mat-123")).toBe(true);
    // bàn phím điện thoại tự thêm dấu cách, viết hoa hoặc dấu tiếng Việt
    expect(adminKeyMatches(" Dang Tam Nha ", "dangtamnha")).toBe(true);
    expect(adminKeyMatches("Đặng Tâm Nhã", "dangtamnha")).toBe(true);
    expect(adminKeyMatches("dangtamnhaa", "dangtamnha")).toBe(false);
  });
  it("needs at least 8 characters for a new password", () => {
    expect(changePasswordSchema.safeParse({ key: "cu", newKey: "1234567" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ key: "cu", newKey: "12345678" }).success).toBe(true);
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
