import { createServerFn } from "@tanstack/react-start";

import { adminKeyMatches, adminKeySchema, rsvpInputSchema } from "./rsvp.shared";

// Public: any guest holding the page can send a response; input is shape-checked only.
export const saveRsvp = createServerFn({ method: "POST" })
  .inputValidator((d) => rsvpInputSchema.parse(d))
  .handler(async ({ data }) => {
    const { insertRsvp } = await import("./rsvp.server");
    return { ok: await insertRsvp(data) };
  });

// Owner only: the list is returned only for the management key stored as ADMIN_KEY.
export const listRsvps = createServerFn({ method: "POST" })
  .inputValidator((d) => adminKeySchema.parse(d))
  .handler(async ({ data }) => {
    if (!adminKeyMatches(data.key, process.env["ADMIN_KEY"])) return { ok: false, rows: [] };
    const { fetchRsvps } = await import("./rsvp.server");
    const rows = await fetchRsvps();
    return rows ? { ok: true, rows } : { ok: false, rows: [] };
  });
