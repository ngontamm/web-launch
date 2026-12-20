import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type RsvpRow = { code: string; name: string; time: string; status: string; ts: string };

export async function insertRsvp(input: {
  code: string;
  name: string;
  time: string;
  status: "yes" | "no";
}): Promise<boolean> {
  const { error } = await supabaseAdmin.from("rsvp_responses").insert({
    code: input.code,
    name: input.name,
    time_slot: input.time,
    status: input.status,
  });
  if (error) console.error("insertRsvp failed", error.message);
  return !error;
}

export async function fetchRsvps(): Promise<RsvpRow[] | null> {
  const rows: RsvpRow[] = [];
  const page = 1000;
  for (let from = 0; from < 10000; from += page) {
    const { data, error } = await supabaseAdmin
      .from("rsvp_responses")
      .select("code, name, time_slot, status, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + page - 1);
    if (error) {
      console.error("fetchRsvps failed", error.message);
      return null;
    }
    for (const r of data)
      rows.push({ code: r.code, name: r.name, time: r.time_slot, status: r.status, ts: r.created_at });
    if (data.length < page) break;
  }
  return rows;
}
