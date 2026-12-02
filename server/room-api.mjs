import "../docs/draft-engine.js";

const { rules } = globalThis.ProteinDraft;
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const codePattern = /^[A-HJ-NP-Z2-9]{6}$/;
const privateKeyPattern = /^[a-z0-9_-]{24,96}$/i;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Vary": "X-Protein-Seat",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function digest(input) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, "0")).join("");
}

function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, n => alphabet[n % alphabet.length]).join("");
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().startsWith("application/json")) throw rules.problem("Expected a JSON request.", 415);
  const reader = request.body?.getReader();
  if (!reader) throw rules.problem("The request is empty.");
  let size = 0;
  const decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 2048) {
      await reader.cancel();
      throw rules.problem("The request is too large.", 413);
    }
    text += decoder.decode(value, { stream: true });
  }
  let body;
  try { body = JSON.parse(text + decoder.decode()); } catch { throw rules.problem("Invalid JSON."); }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw rules.problem("Invalid room request.");
  return body;
}

function currentDatabase(db) {
  // Start each read on the primary, including after losing a compare-and-swap.
  return typeof db.withSession === "function" ? db.withSession("first-primary") : db;
}

function responseView(state, key, revision) {
  return { ...rules.view(state, key), revision };
}

async function create(db, key, body) {
  const name = rules.normalizedName(body.name);
  if (typeof body.requestId !== "string" || !privateKeyPattern.test(body.requestId)) {
    throw rules.problem("A valid room request ID is required.");
  }
  const creationKey = await digest(key + "/" + body.requestId);
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = randomCode();
    const state = rules.createRoom(code, key, name);
    const result = await db.prepare(
      "INSERT INTO draft_rooms (code, creation_key, revision, state) VALUES (?, ?, 1, ?) ON CONFLICT DO NOTHING"
    ).bind(code, creationKey, JSON.stringify(state)).run();
    if (result.meta.changes === 1) return responseView(state, key, 1);
    const previous = await currentDatabase(db).prepare(
      "SELECT revision, state FROM draft_rooms WHERE creation_key = ?"
    ).bind(creationKey).first();
    if (previous) return responseView(JSON.parse(previous.state), key, previous.revision);
  }
  throw rules.problem("Couldn't reserve a room code. Please try again.", 503);
}

async function roomAction(db, code, action, key, body) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const row = await currentDatabase(db).prepare(
      "SELECT revision, state FROM draft_rooms WHERE code = ?"
    ).bind(code).first();
    if (!row) throw rules.problem("We couldn't find a room with that code.", 404);
    const state = JSON.parse(row.state);
    let changed = false;
    if (action === "join") changed = rules.joinRoom(state, key, body.name);
    if (action === "start") changed = rules.startRoom(state, key);
    if (action === "pick") changed = rules.pickCard(state, key, body.turn, body.cardId);
    if (!changed) return responseView(state, key, row.revision);
    const result = await db.prepare(
      "UPDATE draft_rooms SET state = ?, revision = revision + 1 WHERE code = ? AND revision = ?"
    ).bind(JSON.stringify(state), code, row.revision).run();
    if (result.meta.changes === 1) return responseView(state, key, row.revision + 1);
  }
  throw rules.problem("The table is updating. Try your pick again.", 503);
}

export async function handleRooms(request, db) {
  try {
    if (!db) throw rules.problem("Live rooms are unavailable on this host.", 503);
    const url = new URL(request.url);
    const parts = url.pathname.replace(/\/+$/, "").split("/");
    const [, api, rooms, code, action] = parts;
    if (api !== "api" || rooms !== "rooms" || parts.length > 5 ||
        (code !== undefined && !codePattern.test(code)) ||
        (action !== undefined && !["join", "start", "pick"].includes(action))) {
      throw rules.problem("Room endpoint not found.", 404);
    }
    const needsPost = !code || Boolean(action);
    if (request.method !== (needsPost ? "POST" : "GET")) throw rules.problem("Unsupported room request.", 405);
    const token = request.headers.get("X-Protein-Seat") || "";
    if (!privateKeyPattern.test(token)) throw rules.problem("A private seat key is required.", 401);
    const key = await digest(token);
    const body = needsPost ? await readBody(request) : {};
    const result = code ? await roomAction(db, code, action, key, body) : await create(db, key, body);
    return json(result);
  } catch (error) {
    if (error?.status) return json({ error: error.message }, error.status);
    console.error("Draft room storage operation failed", error?.name);
    return json({ error: "The room service is temporarily unavailable. Please try again." }, 503);
  }
}
