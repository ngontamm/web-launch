import { createServerFn } from "@tanstack/react-start";

import {
  adminKeySchema,
  changePasswordSchema,
  guestCodeSchema,
  guestListSchema,
  rsvpInputSchema,
} from "./rsvp.shared";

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

// Public: returns only the guest whose invitation code was entered.
export const lookupGuest = createServerFn({ method: "POST" })
  .inputValidator((d) => guestCodeSchema.parse(d))
  .handler(async ({ data }) => {
    const { findGuest, hasSharedGuestList } = await import("./guests.server");
    const guest = await findGuest(data.code);
    // Once a shared list exists it is the only list: codes missing from it no longer open.
    return { guest, hasList: guest ? true : await hasSharedGuestList() };
  });

// Owner only: the whole guest list.
export const listGuests = createServerFn({ method: "POST" })
  .inputValidator((d) => adminKeySchema.parse(d))
  .handler(async ({ data }) => {
    const { verifyAdminKey } = await import("./admin.server");
    if (!(await verifyAdminKey(data.key))) return { ok: false, guests: [] };
    const { fetchGuests } = await import("./guests.server");
    const guests = await fetchGuests();
    return guests ? { ok: true, guests } : { ok: false, guests: [] };
  });

// Owner only: makes the shared guest list equal to the list sent.
export const saveGuests = createServerFn({ method: "POST" })
  .inputValidator((d) => guestListSchema.parse(d))
  .handler(async ({ data }) => {
    const { verifyAdminKey } = await import("./admin.server");
    if (!(await verifyAdminKey(data.key))) return { ok: false };
    const { replaceGuests } = await import("./guests.server");
    return { ok: await replaceGuests(data.guests) };
  });
