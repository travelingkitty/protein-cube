/* The draft table owns the player's private view and the invitation flow. */
(() => {
  "use strict";
  const STORE = "protein-cube.table.v1.";
  const nativeRooms = window.ProteinRoomHost === null;
  const validRoom = /^[A-HJ-NP-Z2-9]{6}$/;
  let root, timer, polling = false, busy = false, active = false, epoch = 0;
  let mode = "setup", current = null, solo = null, error = "", poolOpen = false;
  let lastSession, storedRoom, seatKey, service, invitedCode = "", playerName = "";
  let initialized = false, justInvited = false, returnFocus = "";
  const ui = () => window.CubeUI;
  const esc = value => ui().esc(String(value ?? ""));
  function read(key) {
    for (const store of ["localStorage", "sessionStorage"]) {
      try {
        const item = window[store].getItem(STORE + key);
        if (item !== null) return JSON.parse(item);
      } catch {}
    }
    return null;
  }
  function save(key, value) {
    for (const store of ["localStorage", "sessionStorage"]) {
      try { window[store].setItem(STORE + key, JSON.stringify(value)); return; } catch {}
    }
  }
  function init() {
    if (initialized) return;
    initialized = true;
    if (nativeRooms) {
      seatKey = read("seat") || crypto.randomUUID();
      save("seat", seatKey);
      service = window.ProteinDraft.rooms(seatKey);
    }
    playerName = read("name") || "";
    storedRoom = nativeRooms ? read("room") || "" : "";
    lastSession = read("session") || "setup";
    solo = read("solo");
    if (solo) {
      try { window.ProteinDraft.viewSolo(solo); }
      catch { solo = null; save("solo", null); }
    }
  }
  function markSession(value) {
    lastSession = value;
    save("session", value);
  }
  function cleanCode(value) { return String(value || "").trim().toUpperCase(); }
  function hostedTable(code) {
    // Reconstruct the destination from public fields. Names, private seat keys,
    // fragments, and any unrelated parameters stay on the visitor's device.
    const url = new URL(window.ProteinRoomHost);
    if (code) url.searchParams.set("room", code);
    else url.searchParams.set("view", "table");
    return url.href;
  }
  function setRoomURL(code) {
    const url = new URL(location.href);
    if (code) url.searchParams.set("room", code);
    else url.searchParams.delete("room");
    try { history.replaceState(history.state, "", url); } catch {}
  }
  function invitation(code) {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("room", code);
    return url.href;
  }
  function heading(kicker, title, body = "") {
    return '<div class="table-heading"><div class="kicker">' + esc(kicker) +
      '</div><h2 class="section-title">' + esc(title) + '</h2>' +
      (body ? '<p>' + esc(body) + '</p>' : '') + '</div>';
  }
  function button(label, action, primary = false, disabled = false) {
    return '<button type="button" class="btn' + (primary ? ' primary' : '') +
      '" data-table-action="' + action + '"' + (disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
  }
  function problemBox() {
    return '<div id="table-error" role="alert"' + (error ? '' : ' hidden') + '>' +
      esc(error) + '</div>';
  }
  function setError(message) {
    error = message;
    const el = root?.querySelector("#table-error");
    if (el) { el.textContent = message; el.hidden = !message; }
  }
  function setBusy(value) {
    busy = value;
    if (root) {
      root.setAttribute("aria-busy", String(value));
      for (const el of root.querySelectorAll("[data-table-action],button[type=submit]")) {
        if (value && !el.disabled) { el.disabled = true; el.dataset.transientDisabled = "1"; }
        else if (!value && el.dataset.transientDisabled) { el.disabled = false; delete el.dataset.transientDisabled; }
      }
    }
  }
  function entryPanel() {
    const practice = solo ? window.ProteinDraft.viewSolo(solo) : null;
    const resume = [
      practice?.phase === "complete" && button("View practice pool · 45/45", "resume-solo"),
      storedRoom && button("Return to " + storedRoom, "resume-room")
    ].filter(Boolean);
    const code = esc(invitedCode);
    const joinPanel = '<section class="table-mode"><h3>Join a table</h3><p>Enter the six-character room code from your host.</p>' +
      '<div class="table-join"><label class="table-sr" for="table-code">Room code</label><input id="table-code" name="code" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="6" placeholder="Room code" value="' + code + '"><button class="btn' + (justInvited ? ' primary' : '') + '" type="submit">Join room</button></div></section>';
    const livePanel = nativeRooms ?
      '<p>Host a table for four friends. Share the room code and take your seats.</p>' + button("Create a room","create",true) :
      '<p>Host a room for four on the live Protein Cube site. Enter your name when you arrive.</p><a class="btn primary" rel="noreferrer" href="' + esc(hostedTable()) + '">Open live table</a>';
    const nameField = nativeRooms ? '<div class="table-identity"><label for="table-name">Your name</label>' +
      '<input id="table-name" name="name" maxlength="32" autocomplete="nickname" placeholder="Chef" value="' + esc(playerName) + '"></div>' : '';
    return (justInvited ? heading("Live table · Invitation", "Take your seat.", "Enter your name to join the host’s table.") :
      heading("Draft table", "Pull up a chair.", "Four seats, three boosters each. Pick a protein and pass the rest.")) +
      '<form class="table-setup" id="table-entry">' + nameField +
      problemBox() + (justInvited ? joinPanel :
      '<div class="table-modes"><section class="table-mode table-mode-live"><h3>Live table</h3>' +
      livePanel + '</section>' + joinPanel +
      '<section class="table-mode"><h3>Practice draft</h3><p>Draft the full cube format against three resident chefs, at your pace.</p>' +
      button(practice && practice.phase !== "complete" ? 'Resume practice · ' + practice.pool.length + '/45' : "Start practice", "practice") + '</section></div>') + '</form>' +
      (justInvited ? '<div class="table-footer">' + button("Back to table setup","setup") + '</div>' : '') +
      (resume.length ? '<div class="table-resume"><span>Saved at this table</span><div class="table-actions">' + resume.join("") + '</div></div>' : '');
  }
  function seatList(view) {
    let list = '';
    for (let i = 0; i < 4; i++) {
      const p = view.players[i], mine = !!p && view.me === i;
      const status = !p ? 'Open seat' : view.phase === "lobby" ? (mine ? 'You · in lobby' : 'In lobby') :
        view.phase === "complete" ? '45 picks' : p.ready ? 'Pick locked' : (p.bot ? 'Bot chef' : 'Choosing');
      list += '<li class="table-seat' + (mine ? ' my-seat' : '') + (!p ? ' open-seat' : '') + '"><span class="seat-number">' +
        (view.phase === "lobby" ? (p ? '•' : '○') : i + 1) + '</span><div><strong>' +
        esc(p ? p.name : 'Empty chair') + '</strong><small>' + (mine && view.phase !== 'lobby' ? 'You · ' : '') + esc(status) + '</small></div></li>';
    }
    return '<ol class="table-seats" aria-label="Players at the table">' + list + '</ol>';
  }
  function lobby(view) {
    const count = view.players.length;
    return heading("Live draft · Lobby", "Your table is open.", "Seats are shuffled when all four players are here and the host starts the draft.") +
      problemBox() + '<section class="table-panel"><div class="table-panel-head"><div><span class="kicker">Room code</span><h3 class="table-room-code">' +
      esc(view.code) + '</h3></div><div class="table-actions">' + button("Copy invite link","invite",true) +
      button("Copy code","code") + '</div></div>' + seatList(view) +
      '<div class="table-panel-foot"><span role="status">' + count + ' of 4 players seated</span>' +
      (view.host ? button("Start draft","start",true,count !== 4) : '<span>Waiting for the host to start</span>') +
      '</div></section><div class="table-footer">' + button("Back to table setup","setup") + '</div>';
  }
  function poolPanel(view, complete = false) {
    if (!view.pool.length && !complete) return '';
    const summary = '<span>Your picks</span><span class="table-count">' + view.pool.length + ' / 45</span>';
    if (complete) return '<section class="table-results"><h3>Your 45-card pool</h3>' + ui().grid(view.pool, "table-pool") + '</section>';
    return '<details class="table-pool"' + (poolOpen ? ' open' : '') + '><summary>' + summary +
      '</summary>' + (poolOpen ? ui().grid(view.pool, "table-pool") : '') + '</details>';
  }
  function drafting(view) {
    const meta = mode === 'solo' ? 'Practice table' : 'Live table · ' + view.code;
    const last = view.pool[view.pool.length - 1], selected = window.CUBE_CARDS?.[last]?.name;
    return '<div class="table-top">' + heading(meta, 'Pack ' + view.round + ', Pick ' + view.pick,
      view.locked ? 'Your pick is locked in.' : 'Choose one protein. Pass the remaining cards ' + view.direction + '.') +
      '<div class="table-actions">' + (mode === 'room' ? button("Invite link","invite") : '') +
      button("Table setup","setup") + '</div></div>' + problemBox() +
      '<div class="table-turn"><div class="table-stages" aria-label="Booster ' + view.round + ' of 3">' +
      [1,2,3].map(n => '<span class="' + (n <= view.round ? 'on' : '') + '">Booster ' + n + '</span>').join('') +
      '</div><span>Passing ' + esc(view.direction) + '</span></div>' + seatList(view) +
      (view.locked ? '<div class="table-wait" role="status"><h3>' + (selected ? esc(selected) + ' is yours.' : 'Pick locked.') +
        '</h3><p>Your next pack arrives when all four players have picked.</p></div>' :
        ui().grid(view.pack, "table-hand")) + poolPanel(view);
  }
  function complete(view) {
    return heading(mode === 'solo' ? 'Practice table · Complete' : 'Live table · Complete', 'Dinner is drafted.',
      'Three boosters, forty-five picks. Here’s what you brought to the table.') +
      problemBox() + seatList(view) + '<div class="table-actions table-complete-actions">' +
      button("Copy my pool","copy-pool",true) + button("Back to table setup","setup") + '</div>' + poolPanel(view, true);
  }
  function render() {
    if (!active || !root) return;
    if (mode === "room" && !current) {
      root.innerHTML = heading("Live table", "Finding your seat…", "Connecting to your room.") + problemBox() + button("Table setup","setup");
    } else if (mode === "setup" || !current) root.innerHTML = entryPanel();
    else root.innerHTML = current.phase === "lobby" ? lobby(current) :
      current.phase === "complete" ? complete(current) : drafting(current);
    root.setAttribute("aria-busy", String(busy));
    if (returnFocus) { root.querySelector(returnFocus)?.focus({preventScroll:true}); returnFocus = ""; }
  }
  function applyView(view) {
    if (current && current.code === view.code && Number(current.revision) > Number(view.revision)) return;
    const changed = !current || view.revision === undefined || current.revision !== view.revision || current.code !== view.code;
    current = view;
    setError("");
    if (changed) render();
  }
  function stopPolling() { clearTimeout(timer); timer = undefined; }
  function schedulePoll() {
    stopPolling();
    if (active && mode === "room" && current && current.phase !== "complete") {
      timer = setTimeout(refreshRoom, document.hidden ? 5500 : 1700);
    }
  }
  async function refreshRoom() {
    if (!active || mode !== "room" || !current) return;
    if (busy || polling) { schedulePoll(); return; }
    const before = epoch, code = current.code;
    polling = true;
    try {
      const response = await service.get(code);
      if (epoch === before && !busy && active) applyView(response);
    } catch (e) {
      if (epoch === before && active && !busy) setError(e.message + " Reconnecting…");
    } finally { polling = false; if (epoch === before) schedulePoll(); }
  }
  function resetScreen(nextMode) {
    epoch++; stopPolling(); setBusy(false);
    mode = nextMode; current = null; error = ""; poolOpen = false;
    if (nextMode !== "room") setRoomURL("");
  }
  function setup() {
    resetScreen("setup"); invitedCode = ""; justInvited = false;
    markSession("setup"); render();
  }
  function loadSolo() {
    resetScreen("solo");
    current = window.ProteinDraft.viewSolo(solo);
    markSession("solo"); render();
  }
  function nameForEntry() {
    const node = root.querySelector("#table-name"), value = node?.value.trim() || "Chef";
    playerName = value; save("name",value);
    return value;
  }
  function roomEntered(result) {
    resetScreen("room"); storedRoom = result.code; invitedCode = ""; justInvited = false;
    save("room",storedRoom); markSession("room"); setRoomURL(storedRoom);
    applyView(result); schedulePoll();
  }
  async function findRoom(code, invite = false) {
    resetScreen("room"); render();
    const before = epoch;
    try {
      const result = await service.get(code);
      if (before === epoch && active) roomEntered(result);
    } catch (e) {
      if (before !== epoch || !active) return;
      // Only members can read a room. A guest arriving via its URL enters a name first.
      mode = "setup"; invitedCode = code; justInvited = true; markSession("setup");
      if (e.status !== 403) error = e.message;
      if (e.status === 404 && storedRoom === code) { storedRoom = ""; save("room",""); }
      if (invite) returnFocus = "#table-name";
      render();
    }
  }
  async function mutation(request, onSuccess) {
    if (busy) return;
    const before = epoch;
    setError(""); setBusy(true);
    try {
      const result = await request();
      if (epoch === before && active) onSuccess(result);
    } catch (e) {
      if (epoch === before && active) {
        setError(e.message || "Couldn’t reach the table. Try again.");
      }
    } finally {
      if (epoch === before) { setBusy(false); schedulePoll(); }
    }
  }
  function action(key) {
    if (!active || busy) return;
    if (key === "setup") return setup();
    if (key === "practice" || key === "resume-solo") {
      if (!solo || (key === "practice" && solo.phase === "complete")) {
        solo = window.ProteinDraft.startSolo(nameForEntry());
        save("solo",solo);
      }
      return loadSolo();
    }
    if (key === "resume-room") return findRoom(storedRoom);
    if (key === "invite") return ui().copy(invitation(current.code),"Room invite copied");
    if (key === "code") return ui().copy(current.code,"Room code copied");
    if (key === "copy-pool") {
      const lines = current.pool.map((id,n) => (n + 1) + '. ' + window.CUBE_CARDS[id].name);
      return ui().copy('My Protein Cube draft\n' + lines.join('\n'),"Draft pool copied");
    }
    if (key === "start" && current) return mutation(() => service.start(current.code),applyView);
    if (key === "create") return mutation(() => service.create(nameForEntry()),roomEntered);
    if (key === "join") {
      const el = root.querySelector("#table-code"), code = cleanCode(el.value);
      if (!validRoom.test(code)) {
        setError("Enter the six-character room code from your host."); el.focus(); return;
      }
      if (!nativeRooms) { location.assign(hostedTable(code)); return; }
      invitedCode = code;
      return mutation(() => service.join(code,nameForEntry()),roomEntered);
    }
  }
  function inspect(id, context) {
    if (!current || !active) return;
    if (context === "table-pool") return ui().inspect(id);
    if (context !== "table-hand" || current.locked || busy || !current.pack.includes(id)) return;
    const selectedTurn = current.turn, selectedEpoch = epoch;
    ui().inspect(id, "Draft this protein", () => {
      if (!active || selectedEpoch !== epoch || !current || selectedTurn !== current.turn ||
          current.locked || !current.pack.includes(id) || busy) return;
      if (mode === "solo") {
        current = window.ProteinDraft.pickSolo(solo,id); save("solo",solo);
        render();
      } else if (mode === "room") {
        mutation(() => service.pick(current.code,selectedTurn,id),applyView);
      }
    });
  }
  function bind(el) {
    if (el.dataset.tableBound) return;
    el.dataset.tableBound = "1";
    el.addEventListener("click", e => {
      const control = e.target.closest("[data-table-action]");
      if (control && el.contains(control)) action(control.dataset.tableAction);
    });
    el.addEventListener("submit", e => {
      if (e.target.id === "table-entry") { e.preventDefault(); action("join"); }
    });
    el.addEventListener("toggle", e => {
      if (!e.target.classList?.contains("table-pool")) return;
      poolOpen = e.target.open;
      if (poolOpen && !e.target.querySelector(".card-grid") && current) {
        e.target.insertAdjacentHTML("beforeend",ui().grid(current.pool,"table-pool"));
      }
    },true);
    el.addEventListener("input",e => {
      if (e.target.id === "table-name") playerName = e.target.value;
      if (e.target.id === "table-code") invitedCode = cleanCode(e.target.value);
    });
  }
  function open() {
    init();
    root = document.getElementById("table-root");
    if (!root) return;
    bind(root);
    const wasActive = active;
    active = true;
    const room = cleanCode(new URL(location.href).searchParams.get("room"));
    if (room && !(current?.code === room && mode === 'room') && !(justInvited && room === invitedCode)) {
      if (!validRoom.test(room)) {
        mode = "setup"; error = "That invitation has an invalid room code. Ask the host for a fresh link."; render(); return;
      }
      if (!nativeRooms) { location.replace(hostedTable(room)); return; }
      return findRoom(room,true);
    }
    if (!wasActive && !room && !current && mode === "setup") {
      if (lastSession === "solo" && solo) return loadSolo();
      if (lastSession === "room" && storedRoom) return findRoom(storedRoom);
    }
    render(); schedulePoll();
  }
  function close() { active = false; epoch++; stopPolling(); setBusy(false); }
  window.CubeTable = Object.freeze({open,close,inspect});
})();
