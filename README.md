# Boho Farms — Party Order & Bill (Web)

Live: https://bhatijidev.github.io/boho-party-order/

Party order and bill management for **Boho Farms & Retreat, Ambamoliya, Indore** — web version.

- **Guest Order** — menu, table number, name/phone, UPI/Cash/Card, token
- **Display** — big ready/preparing token board
- **Department** — Bar/Kitchen tickets (Manager/Admin PIN)
- **Cash / Manager** — payment confirm, refund/reverse entry with compulsory reason, invoice
- **Admin** — parties (create/close/delete, separate code per party, multiple parties at once),
  departments, menu, theme + banner/GIF per party, deep per-person report, audit log,
  PIN management (Admin manages Manager PIN)

Party themes: Boho Sundowner, Neon DJ Night, Royal Wedding, Beach Sunset and more —
banner, colours and notifications follow the party theme. Dummy data loads on first open.

## Data / localStorage

This web version has **no server and no database** — all data is saved in the
browser's `localStorage` on that device. Each phone/browser keeps its own copy,
so guest orders on one phone do **not** appear on another phone.

For a live party with many phones (guest + bar + kitchen + display), use the
**Boho Farms Host** Android app: the host phone holds the data and everyone
else joins over the same WiFi/hotspot by scanning a QR code — no install needed
for guests.

## Demo PINs (change them in Admin)

- Admin PIN: `2468`
- Manager PIN: `1357`

Admin can change/reset both PINs from Admin → PIN & Data Security.
Refund/cancel always needs a reason, and Admin sees every entry in the audit log.

To reset everything to dummy data: Admin → Reload Demo Data,
or clear this site's browser storage.
