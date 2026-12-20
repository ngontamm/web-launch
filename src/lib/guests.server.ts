import { supabaseAdmin } from "@/integrations/supabase/client.server";

import type { Guest } from "./guest-import";

export async function findGuest(code: string): Promise<Guest | null> {
  const { data, error } = await supabaseAdmin
    .from("guests")
    .select("code, name, time_slot, note")
    .eq("code", code)
    .maybeSingle();
  if (error) console.error("findGuest failed", error.message);
  return data ? { code: data.code, name: data.name, time: data.time_slot, note: data.note } : null;
}

/** True once the owner has put a shared guest list on the site. */
export async function hasSharedGuestList(): Promise<boolean> {
  const { count, error } = await supabaseAdmin.from("guests").select("code", { count: "exact", head: true });
  if (error) console.error("hasSharedGuestList failed", error.message);
  return (count ?? 0) > 0;
}

export async function fetchGuests(): Promise<Guest[] | null> {
  const guests: Guest[] = [];
  const page = 1000;
  for (let from = 0; from < 5000; from += page) {
    const { data, error } = await supabaseAdmin
      .from("guests")
      .select("code, name, time_slot, note")
      .order("code")
      .range(from, from + page - 1);
    if (error) {
      console.error("fetchGuests failed", error.message);
      return null;
    }
    for (const g of data) guests.push({ code: g.code, name: g.name, time: g.time_slot, note: g.note });
    if (data.length < page) break;
  }
  return guests;
}

export async function replaceGuests(guests: Guest[]): Promise<boolean> {
  const { error } = await supabaseAdmin.rpc("replace_guests", { p_guests: guests });
  if (error) console.error("replaceGuests failed", error.message);
  return !error;
}
