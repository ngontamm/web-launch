import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { adminKeyMatches, normalizeAdminKey } from "./rsvp.shared";

const ITERATIONS = 100_000; // the hosting runtime caps PBKDF2 at 100k iterations

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => new Uint8Array((hex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16)));

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(normalizeAdminKey(password)),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: ITERATIONS },
    material,
    256,
  );
  return toHex(new Uint8Array(bits));
}

/**
 * A password the owner changed in the app (stored hashed) wins; until then the
 * ADMIN_KEY secret is the management password.
 */
export async function verifyAdminKey(key: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("admin_settings")
    .select("password_hash, password_salt")
    .maybeSingle();
  if (error) {
    console.error("verifyAdminKey failed", error.message);
    return false;
  }
  if (!data) return adminKeyMatches(key, process.env["ADMIN_KEY"]);
  const hash = await hashPassword(key, fromHex(data.password_salt));
  return adminKeyMatches(hash, data.password_hash);
}

export async function storeAdminPassword(newKey: string): Promise<boolean> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const { error } = await supabaseAdmin.from("admin_settings").upsert({
    id: true,
    password_hash: await hashPassword(newKey, salt),
    password_salt: toHex(salt),
    updated_at: new Date().toISOString(),
  });
  if (error) console.error("storeAdminPassword failed", error.message);
  return !error;
}
