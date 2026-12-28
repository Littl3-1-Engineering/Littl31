# Waitlist form: going live

Status: built, not deployed. The form on `concierge.html` posts to
`https://api.littl31.com/api/waitlist` (`functions/api/waitlist.js`), which stores rows in a
Cloudflare D1 database. Until the steps below are done, the form tells visitors to email instead.

## Steps, in this order

1. `npx wrangler d1 create littl31-waitlist`
2. In `wrangler.toml`, uncomment the `[[d1_databases]]` block and paste the `database_id`.
3. `npx wrangler d1 execute littl31-waitlist --remote --file=db/waitlist.sql`
4. `npm run functions:deploy`
5. Merge to `main`, which publishes the site.
6. Send the live form once, check it with `npm run waitlist`, then delete the test row.

`wrangler.toml` must hold the binding: Pages ignores bindings set in the dashboard once this file
defines the project.

## Running it

- Read the list: `npm run waitlist`. Nothing notifies you of a new request.
- Delete someone, as the privacy policy promises:
  `npx wrangler d1 execute littl31-waitlist --remote --command "DELETE FROM waitlist WHERE email = 'them@example.com'"`
- The policy also promises deletion after two years or once a request is settled. That is manual.
- Spam: the function checks the origin, a hidden field and field lengths. It has no rate limit. If
  junk arrives, add a Cloudflare rate limiting rule for `/api/waitlist`.

## Local test

`npm run functions:dev -- --d1 WAITLIST_DB` serves the function at `http://localhost:8788` with a
local database. Apply `db/waitlist.sql` to the SQLite file it creates under `.wrangler/state/v3/d1/`.
