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

/** True only when a management key is configured and the given key equals it. */
export function adminKeyMatches(given: string, expected: string | undefined): boolean {
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
