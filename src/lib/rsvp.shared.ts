import { z } from "zod";

export const rsvpInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{1,20}$/),
  name: z.string().trim().max(120),
  time: z.string().trim().max(60),
  status: z.enum(["yes", "no"]),
});

export const adminKeySchema = z.object({ key: z.string().min(1).max(200) });

export const changePasswordSchema = z.object({
  key: z.string().min(1).max(200),
  newKey: z.string().trim().min(8).max(64),
});

/** The management password ignores case and surrounding spaces (it can be typed in the invite-code box). */
/**
 * The password is typed into the invite-code box, where phone keyboards capitalise,
 * add spaces or add Vietnamese accents: none of those count as a different password.
 */
export function normalizeAdminKey(key: string): string {
  return key
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/\s+/g, "")
    .toLowerCase();
}

/** True only when a management key is configured and the given key equals it. */
export function adminKeyMatches(given: string, expected: string | undefined): boolean {
  if (!expected) return false;
  const a = normalizeAdminKey(given);
  const b = normalizeAdminKey(expected);
  if (!b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const guestCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{1,20}$/),
});

export const guestListSchema = z.object({
  key: z.string().min(1).max(200),
  guests: z
    .array(
      z.object({
        code: z.string().regex(/^[A-Z0-9]{1,20}$/),
        name: z.string().trim().max(120),
        time: z.string().trim().max(60),
        note: z.string().trim().max(600),
      }),
    )
    .max(2000),
});
