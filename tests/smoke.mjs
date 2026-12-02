import assert from "node:assert/strict";
import {readFileSync, statSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {setImmediate as tick} from "node:timers/promises";
import vm from "node:vm";
import worker from "../server/index.mjs";

const source = path => new URL(path, import.meta.url);
const window = {};
vm.runInNewContext(readFileSync(source("../docs/cube-data.js"), "utf8"), {window});
const cards = window.CUBE_CARDS;
assert.equal(cards.length, 360);
assert.equal(new Set(cards.map(c => c.name)).size, 360);
for (const color of "WUBRGC") assert.equal(cards.filter(c => c.color === color).length, 60);
for (const [i, card] of cards.entries()) {
  assert.equal(card.id, i);
  assert.match(card.art, /^art\/[\w-]+\.webp$/);
  assert.ok(statSync(source("../docs/" + card.art)).size > 0);
}
assert.equal(new Set(cards.map(c => c.art)).size, 360);

const {startSolo, viewSolo, pickSolo} = globalThis.ProteinDraft;
const publishedPack = Object.freeze([359, 0, 182, 19, 251, 89, 7, 310, 28, 122, 36, 66, 140, 340, 221]);
const firstFourteen = publishedPack.slice(0, 14);
const sparsePack = publishedPack.slice();
delete sparsePack[7];
for (const badPack of [null, "not a pack", firstFourteen, [...publishedPack, 2], sparsePack,
  ...[publishedPack[0], -1, 360, 3.5, "32", NaN].map(id => [...firstFourteen, id])]) {
  assert.throws(() => startSolo("Chef", badPack), {status: 400});
}

function checkSoloDraft(openingPack) {
  let state = startSolo("Chef", openingPack);
  const initial = viewSolo(state);
  assert.equal(state.players[initial.me].key, "human");
  if (openingPack) assert.deepEqual(initial.pack, openingPack);
  const packs = [...state.hands, ...state.boosters];
  assert.equal(packs.length, 12);
  assert.ok(packs.every(pack => pack.length === 15));
  const dealt = new Set(packs.flat());
  assert.equal(dealt.size, 180);
  const choices = [];
  for (let turn = 1; turn <= 45; turn++) {
    const view = viewSolo(state);
    assert.equal(view.phase, "draft");
    assert.equal(view.turn, turn);
    assert.equal(view.round, Math.ceil(turn / 15));
    assert.equal(view.pick, (turn - 1) % 15 + 1);
    assert.equal(view.pack.length, 16 - view.pick);
    assert.equal(view.direction, view.round === 2 ? "right" : "left");
    assert.deepEqual(view.pool, choices);
    if (turn === 2) assert.ok(view.pack.every(id => !initial.pack.includes(id)));
    if (turn === 5) assert.deepEqual(view.pack, initial.pack.filter(id => view.pack.includes(id)));
    const neighbor = (view.me + (view.direction === "left" ? 3 : 1)) % 4;
    const incoming = state.hands[neighbor];
    const choice = view.pack[Math.floor(view.pack.length / 2)];
    choices.push(choice);
    state = JSON.parse(JSON.stringify(state));
    const next = pickSolo(state, choice);
    if (view.pick < 15) {
      const neighborPick = state.players[neighbor].pool.at(-1);
      assert.deepEqual(next.pack, incoming.filter(id => id !== neighborPick));
    }
  }
  const final = viewSolo(state);
  assert.equal(final.phase, "complete");
  assert.deepEqual(final.pack, []);
  assert.deepEqual(final.pool, choices);
  assert.ok(state.players.every(p => p.pool.length === 45));
  assert.deepEqual(new Set(state.players.flatMap(p => p.pool)), dealt);
}
checkSoloDraft();
checkSoloDraft(publishedPack);

const sqlite = new DatabaseSync(":memory:");
sqlite.exec(readFileSync(source("../migrations/0001_create_draft_rooms.sql"), "utf8"));
const env = {DB:{prepare(sql) {
  const statement = sqlite.prepare(sql);
  return {bind(...values) {
    return {
      async first() { await tick(); return statement.get(...values); },
      async run() { await tick(); return {meta:{changes:statement.run(...values).changes}}; }
    };
  }};
}}};
const keys = Array.from({length:4}, () => crypto.randomUUID());
const first = await worker.fetch(new Request("https://cube.test/room-host.js"),env);
assert.match(await first.text(), /ProteinRoomHost = null/);
async function room(seat,path,body) {
  const init = {headers:{"X-Protein-Seat":keys[seat]}};
  if (body) Object.assign(init,{method:"POST",body:JSON.stringify(body),headers:{...init.headers,"Content-Type":"application/json"}});
  return worker.fetch(new Request("https://cube.test/api/rooms" + path,init),env);
}
async function view(seat,path,body) {
  const response = await room(seat,path,body);
  assert.equal(response.status,200,await response.clone().text());
  const json = await response.json();
  for (const key of [...keys,"boosters","hands","hostKey","creation_key","pending"]) assert.ok(!JSON.stringify(json).includes(key));
  return json;
}
const created = await view(0,"",{name:"Chef",requestId:crypto.randomUUID()});
const path = "/" + created.code;
assert.equal((await room(1,path)).status,403);
await Promise.all([1,2,3].map(n => view(n,path + "/join",{name:"Chef " + n})));
await view(0,path + "/start",{});
const participants = [0,1,2,3];
const views = () => Promise.all(participants.map(n => view(n,path)));
let hands = await views(), drafted = new Set();
for (let turn = 1; turn <= 45; turn++) {
  const size = 15 - (turn - 1) % 15;
  const direction = turn >= 16 && turn <= 30 ? "right" : "left";
  await Promise.all(hands.map((hand,n) => {
    assert.equal(hand.turn,turn);
    assert.equal(hand.pack.length,size);
    assert.equal(hand.direction,direction);
    const cardId = hand.pack[0];
    assert.ok(!drafted.has(cardId)); drafted.add(cardId);
    return view(n,path + "/pick",{turn,cardId});
  }));
  const next = await views();
  if (size > 1) {
    for (const hand of next) {
      const previous = hands.find(old => old.me === (hand.me + (direction === "left" ? 3 : 1)) % 4);
      assert.deepEqual(hand.pack,previous.pack.slice(1));
    }
  }
  hands = next;
}
assert.equal(drafted.size,180);
assert.ok(hands.every(v => v.phase === "complete" && v.pool.length === 45));
console.log("360 card assets, seeded and random solo drafts, and a live four-seat draft passed. All 180 picks and left/right/left exchanges were checked.");
