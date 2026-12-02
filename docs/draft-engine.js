/* Shared draft rules. This file runs in both a browser and the room Worker. */
(() => {
  "use strict";

  function problem(message, status = 400) {
    return Object.assign(new Error(message), { status });
  }

  function normalizedName(value) {
    const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
    if (!name || [...name].length > 32 || /[\u0000-\u001f\u007f]/u.test(name)) {
      throw problem("Enter a name between 1 and 32 characters.");
    }
    return name;
  }

  function shuffle(items) {
    const result = [...items];
    const random = new Uint32Array(result.length);
    crypto.getRandomValues(random);
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor((random[i] / 4294967296) * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function player(key, name, bot = false) {
    return { key, name: normalizedName(name), bot, pool: [] };
  }

  function createRoom(code, key, name) {
    return { code, phase: "lobby", hostKey: key, players: [player(key, name)], turn: 1 };
  }

  function joinRoom(state, key, name) {
    if (state.players.some(seat => seat.key === key)) return false;
    if (state.phase !== "lobby") throw problem("This draft has already started.", 409);
    if (state.players.length >= 4) throw problem("All four seats are taken.", 409);
    state.players.push(player(key, name));
    return true;
  }

  function startRoom(state, key, openingPack) {
    if (key !== state.hostKey) throw problem("Only the host can start this draft.", 403);
    if (state.phase !== "lobby") return false;
    if (state.players.length !== 4) throw problem("Four players are needed to start.", 409);
    const seats = shuffle(state.players);
    let deck = shuffle(Array.from({ length: 360 }, (_, id) => id));
    if (openingPack !== undefined) {
      const error = "The opening pack must contain 15 distinct card IDs from 0 to 359.";
      if (!Array.isArray(openingPack) || openingPack.length !== 15) throw problem(error);
      const reserved = new Set(openingPack);
      if (reserved.size !== 15 || [...reserved].some(id => !Number.isInteger(id) || id < 0 || id >= 360)) {
        throw problem(error);
      }
      deck = deck.filter(id => !reserved.has(id));
      const hostSeat = seats.findIndex(seat => seat.key === key);
      deck.splice(hostSeat * 15, 0, ...openingPack);
    }
    state.players = seats;
    state.boosters = Array.from({ length: 12 }, (_, i) => deck.slice(i * 15, i * 15 + 15));
    state.hands = state.boosters.splice(0, 4);
    state.pending = Array(4).fill(null);
    state.phase = "draft";
    return true;
  }

  function seatFor(state, key) {
    const seat = state.players.findIndex(entry => entry.key === key);
    if (seat === -1) throw problem("Join this room to take a seat.", 403);
    return seat;
  }

  function direction(turn) {
    return turn >= 16 && turn <= 30 ? "right" : "left";
  }

  function advance(state) {
    const remaining = state.hands.map((hand, seat) => {
      const chosen = state.pending[seat];
      state.players[seat].pool.push(chosen);
      return hand.filter(id => id !== chosen);
    });
    state.pending.fill(null);
    if (state.turn === 45) {
      state.phase = "complete";
      state.hands = [[], [], [], []];
      return;
    }
    if (state.turn % 15 === 0) {
      state.hands = state.boosters.splice(0, 4);
    } else {
      // Seats are numbered clockwise. A left pass sends seat i's hand to i+1.
      const receivedFrom = direction(state.turn) === "left" ? 3 : 1;
      state.hands = state.players.map((_, seat) => remaining[(seat + receivedFrom) % 4]);
    }
    state.turn++;
  }

  function pickCard(state, key, turn, id) {
    const seat = seatFor(state, key);
    if (!Number.isInteger(turn) || turn < 1 || turn > 45 || !Number.isInteger(id)) {
      throw problem("This pick is invalid.");
    }
    const previous = state.players[seat].pool[turn - 1];
    if (previous === id) return false; // The first response may have been lost.
    if (state.phase !== "draft" || turn !== state.turn) throw problem("The table has moved to a new pick.", 409);
    if (state.pending[seat] === id) return false;
    if (state.pending[seat] !== null) throw problem("Your pick is already locked.", 409);
    if (!state.hands[seat].includes(id)) throw problem("That card is outside your current pack.", 409);
    state.pending[seat] = id;
    if (state.pending.every(card => card !== null)) advance(state);
    return true;
  }

  function view(state, key) {
    const me = seatFor(state, key);
    const inDraft = state.phase === "draft";
    const locked = inDraft && state.pending[me] !== null;
    const pool = [...state.players[me].pool];
    if (locked) pool.push(state.pending[me]);
    return {
      code: state.code, phase: state.phase, host: key === state.hostKey, me,
      players: state.players.map((entry, seat) => {
        const ready = inDraft && state.pending[seat] !== null;
        return { name: entry.name, ready, bot: entry.bot, count: entry.pool.length + Number(ready) };
      }),
      turn: state.turn, round: Math.ceil(state.turn / 15), pick: (state.turn - 1) % 15 + 1,
      direction: direction(state.turn), pack: inDraft && !locked ? [...state.hands[me]] : [],
      pool, locked
    };
  }

  function startSolo(name = "You", openingPack) {
    const state = createRoom("", "human", name);
    ["Chef Pepper", "Sous-Chef Soy", "Chef Skillet"].forEach((label, i) => {
      state.players.push(player("bot-" + i, label, true));
    });
    startRoom(state, "human", openingPack);
    return state;
  }

  function viewSolo(state) {
    return view(state, "human");
  }

  function pickSolo(state, cardId) {
    const turn = state.turn;
    pickCard(state, "human", turn, cardId);
    for (let seat = 0; seat < state.players.length; seat++) {
      const entry = state.players[seat];
      if (!entry.bot) continue;
      // Each chef favors the color of its first pick but can change lanes.
      const pack = state.hands[seat];
      const lane = Math.floor(entry.pool[0] / 60);
      const favorite = pack.filter(id => Math.floor(id / 60) === lane);
      const options = favorite.length ? favorite : pack;
      pickCard(state, entry.key, turn, shuffle(options)[0]);
    }
    return viewSolo(state);
  }

  function rooms(seatKey) {
    async function request(method, path, body) {
      const headers = { "X-Protein-Seat": seatKey };
      const options = { method, headers, cache: "no-store" };
      if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
      }
      let response;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await fetch("/api/rooms" + path, options);
          break;
        } catch {
          if (attempt) throw problem("Couldn't reach the room. Check your connection and try again.", 503);
        }
      }
      let result;
      try {
        result = await response.json();
      } catch {
        throw problem("The live room service is unavailable here.", 503);
      }
      if (!response.ok) throw problem(result.error || "The room could not be updated.", response.status);
      return result;
    }
    function roomPath(code) {
      return "/" + encodeURIComponent(String(code).trim().toUpperCase());
    }
    return {
      create: name => request("POST", "", { name, requestId: crypto.randomUUID() }),
      join: (code, name) => request("POST", roomPath(code) + "/join", { name }),
      start: code => request("POST", roomPath(code) + "/start", {}),
      pick: (code, turn, cardId) => request("POST", roomPath(code) + "/pick", { turn, cardId }),
      get: code => request("GET", roomPath(code))
    };
  }

  globalThis.ProteinDraft = Object.freeze({
    startSolo, viewSolo, pickSolo, rooms,
    rules: Object.freeze({ createRoom, joinRoom, startRoom, pickCard, view, problem, normalizedName })
  });
})();
