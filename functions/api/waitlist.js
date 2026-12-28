// POST /api/waitlist
//
// Stores one waitlist request from the form on concierge.html: email, interest, optional note and
// the time it arrived. Nothing else is kept (no IP address, no user agent), because that is what
// privacy section 2 in src/content.yml promises. Change that section before storing more.
//
// Needs a D1 database bound as WAITLIST_DB (schema: db/waitlist.sql). Without the binding it
// returns 503 and the page offers email instead. Setup: todo/todo_waitlist_form.md.
import { allowedOrigin, corsHeaders, jsonResponse } from "../_shared/stripe.js";

// Keep in sync with concierge.form.interests in src/content.yml.
const INTERESTS = ["concierge", "kit", "uplink"];
const MAX_BODY = 8192;
const MAX_EMAIL = 254;
const MAX_NOTE = 1000;
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;.]+$/;

export async function onRequestOptions({ request, env }) {
  const origin = allowedOrigin(request, env);
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export async function onRequestPost({ request, env }) {
  const origin = allowedOrigin(request, env);
  if (!origin) {
    return jsonResponse({ error: "Origin not allowed" }, 403, null);
  }

  if (Number(request.headers.get("Content-Length")) > MAX_BODY) {
    return jsonResponse({ error: "Request too large" }, 413, origin);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400, origin);
  }

  const { email, interest, note = "", website } = body || {};

  // `website` is a hidden field that people never see. Answer a bot as if it had worked.
  if (website) {
    return jsonResponse({ ok: true }, 200, origin);
  }

  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (address.length > MAX_EMAIL || !EMAIL.test(address)) {
    return jsonResponse({ error: "Enter a valid email address", field: "email" }, 400, origin);
  }
  if (!INTERESTS.includes(interest)) {
    return jsonResponse({ error: "Choose what you are interested in", field: "interest" }, 400, origin);
  }
  if (typeof note !== "string" || note.length > MAX_NOTE) {
    return jsonResponse({ error: `Keep the note under ${MAX_NOTE} characters`, field: "note" }, 400, origin);
  }

  if (!env.WAITLIST_DB) {
    return jsonResponse({ error: "The waitlist is not available yet" }, 503, origin);
  }

  try {
    // A repeat request keeps the first row, and the caller is not told that it was a repeat:
    // otherwise anyone could test whether an address is on the list.
    await env.WAITLIST_DB.prepare(
      "INSERT INTO waitlist (email, interest, note, created_at) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT (email, interest) DO NOTHING"
    )
      .bind(address, interest, note.trim(), new Date().toISOString())
      .run();
    return jsonResponse({ ok: true }, 200, origin);
  } catch (err) {
    console.error("Waitlist insert failed:", err.message);
    return jsonResponse({ error: "Could not save your request" }, 502, origin);
  }
}
