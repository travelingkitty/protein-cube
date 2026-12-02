import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import vm from "node:vm";

const docs = new URL("../docs/", import.meta.url);
const shell = readFileSync(new URL("index.html", docs), "utf8");
const scripts = Array.from(shell.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi), ([, file]) =>
  new vm.Script(readFileSync(new URL(file, docs), "utf8"), { filename: file })
);
const base = "https://example.test/protein-cube/";

function storage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: key => entries.delete(key)
  };
}

// These tests dispatch clicks only on buttons the page actually rendered.
// Keeping layout and network out of this harness makes draft replays independent
// of a browser installation or a running room server.
function buttons(html) {
  return Array.from(html.matchAll(/<button\b[^>]*>/g), ([tag]) =>
    Object.fromEntries(Array.from(tag.matchAll(/\bdata-([a-z-]+)="([^"]*)"/g), ([, key, value]) => [key, value]))
  );
}

function tab(address, persistent = { sessionStorage: storage(), localStorage: storage() }) {
  const location = new URL(address);
  const changeAddress = (_state, _title, next) => { location.href = new URL(next, location).href; };
  const handlers = new Map();
  const elements = new Map();
  for (const [, id] of shell.matchAll(/\bid="([^"]+)"/g)) {
    elements.set("#" + id, {
      innerHTML: "", open: false,
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener() {},
      showModal() { this.open = true; },
      close() { this.open = false; }
    });
  }
  const main = elements.get("#workspace");
  main.getBoundingClientRect = () => ({ top: 0 });
  const dialog = elements.get("#modal");
  const content = elements.get("#modal-content");
  const document = {
    body: { dataset: {} },
    querySelector: selector => elements.get(selector) ?? null,
    querySelectorAll: () => [],
    addEventListener: (event, listener) => handlers.set(event, listener)
  };
  let clipboard = "";
  const globals = {
    URL, URLSearchParams, crypto: webcrypto, console, document, location,
    ...persistent, history: { replaceState: changeAddress, pushState: changeAddress },
    navigator: { clipboard: { async writeText(text) { clipboard = text; } } },
    addEventListener() {}, scrollTo() {}, setTimeout() {}, clearTimeout() {}
  };
  globals.window = globals;
  const context = vm.createContext(globals);
  for (const script of scripts) script.runInContext(context);

  function click(action, fields = {}) {
    const controls = buttons(dialog.open ? content.innerHTML : main.innerHTML);
    const selected = controls.find(button =>
      button.action === action && Object.entries(fields).every(([key, val]) => button[key] === String(val))
    );
    assert.ok(selected, "Missing rendered button: " + JSON.stringify({ action, ...fields }));
    handlers.get("click")({ target: { closest: () => ({ dataset: selected }) } });
  }
  function ids(context) {
    return buttons(main.innerHTML).filter(button => button.context === context).map(button => Number(button.id));
  }
  return {
    click, ids,
    get html() { return main.innerHTML; },
    name: id => globals.CUBE_CARDS[id].name,
    get address() { return location.href; },
    reload: () => tab(location.href, persistent),
    pick(id) {
      click("card", { context: "pack", id });
      assert.ok(dialog.open, "Inspecting an available card should open its dialog");
      click("confirm");
      assert.ok(!dialog.open);
    },
    share() {
      clipboard = "";
      click("share");
      click("confirm");
      return new URL(clipboard);
    }
  };
}

// First visit and a historical, hand-authored P1P1 URL (including card zero).
let host = tab(base);
const opener = host.ids("pack");
assert.equal(opener.length, 15);
assert.equal(new Set(opener).size, 15);
const fresh = host.share();
assert.equal(fresh.pathname, "/protein-cube/");
assert.equal(fresh.searchParams.has("pick"), false);
assert.deepEqual(tab(fresh).ids("pack"), opener);

const oldLink = new URL(base + "?pack=0-1-2-3-4-5-6-7-8-9-a-b-c-d-e&pick=0");
const guest = tab(oldLink);
assert.deepEqual(guest.ids("pack"), Array.from({ length: 15 }, (_, i) => i));
assert.doesNotMatch(guest.html, /Your friend took/);
assert.match(guest.html, /reveal/i);
guest.pick(1);
assert.ok(guest.html.includes("Your friend took <b>" + guest.name(0) + "</b>"));

const legacySession = storage();
legacySession.setItem("protein-pick-v1", JSON.stringify({ code: oldLink.searchParams.get("pack"), picked: 0 }));
const returning = tab(oldLink, { sessionStorage: legacySession, localStorage: storage() });
assert.match(returning.html, /Pack 1, Pick 2/);
assert.equal(returning.ids("pack").length, 14);
assert.equal(returning.share().searchParams.get("pick"), "0");

// Drive a complete draft through the opener, with independent sender/reader
// state. The first passed hand must come from a different seat's booster.
const pool = [];
for (let turn = 1; turn <= 45; turn++) {
  const packNumber = Math.ceil(turn / 15);
  const pickNumber = (turn - 1) % 15 + 1;
  assert.match(host.html, new RegExp("Pack " + packNumber + ", Pick " + pickNumber + "<"));
  const hand = host.ids("pack");
  assert.equal(hand.length, 16 - pickNumber);
  if (turn === 2) assert.ok(hand.every(id => !opener.includes(id)), "Pick 2 should use the next seat's pack");
  const id = hand[0];
  assert.ok(!pool.includes(id));
  host.pick(id);
  pool.push(id);
  if (turn === 1 || turn === 23 || turn === 45) {
    const challenge = host.share();
    assert.equal(challenge.searchParams.get("pack"), fresh.searchParams.get("pack"));
    assert.equal(challenge.searchParams.get("pick"), opener[0].toString(36));
    const friend = tab(challenge);
    assert.deepEqual(friend.ids("pack"), opener);
    assert.doesNotMatch(friend.html, /Your friend took/);
    const before = host.ids("pack");
    host = host.reload();
    assert.deepEqual(host.ids("pack"), before, "Reload must restore the same hand");
  }
}
assert.match(host.html, /Draft complete/i);
assert.deepEqual(host.ids("pack"), []);
assert.deepEqual(host.ids("opener-pool"), pool, "Completed pool should retain all 45 selections in order");
console.log("Pack opener passed: ordered P1P1 shares, blind reveal, passed hands, 45 picks and reloads.");
