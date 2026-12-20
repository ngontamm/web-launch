import { createServerFn } from "@tanstack/react-start";

import { adminKeySchema, changePasswordSchema, rsvpInputSchema } from "./rsvp.shared";

// Public: any guest holding the page can send a response; input is shape-checked only.
export const saveRsvp = createServerFn({ method: "POST" })
  .inputValidator((d) => rsvpInputSchema.parse(d))
  .handler(async ({ data }) => {
    const { insertRsvp } = await import("./rsvp.server");
    return { ok: await insertRsvp(data) };
  });

// Owner only: the list is returned only for the management password.
export const listRsvps = createServerFn({ method: "POST" })
  .inputValidator((d) => adminKeySchema.parse(d))
  .handler(async ({ data }) => {
    const { verifyAdminKey } = await import("./admin.server");
    if (!(await verifyAdminKey(data.key))) return { ok: false, rows: [] };
    const { fetchRsvps } = await import("./rsvp.server");
    const rows = await fetchRsvps();
    return rows ? { ok: true, rows } : { ok: false, rows: [] };
  });

// Owner only: replaces the management password after checking the current one.
export const changeAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((d) => changePasswordSchema.parse(d))
  .handler(async ({ data }) => {
    const { verifyAdminKey, storeAdminPassword } = await import("./admin.server");
    if (!(await verifyAdminKey(data.key))) return { ok: false };
    return { ok: await storeAdminPassword(data.newKey) };
  });
