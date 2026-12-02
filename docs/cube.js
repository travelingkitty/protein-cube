(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const cards = window.CUBE_CARDS;
  const modal = $("#modal");
  const main = $("#workspace");
  const groups = { W: "White", U: "Blue", B: "Black", R: "Red", G: "Green", C: "Colorless" };
  const families = { W: "Poultry & Eggs", U: "Seafood", B: "Game & Offal", R: "Butcher’s Cuts", G: "Plant Proteins", C: "Dairy & Crafted" };
  const shapes = {
    logo:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/><path d="m6.5 9 4.5-2.5 3 1.7m2 6.2 2.4-1.3"/>',
    pack:'<path d="M6 3.5h12v17H6zM6 6h12M6 18h12m-8-6 2-2.2 2 2.2-2 2.3z"/>',
    table:'<circle cx="8" cy="8" r="2.5"/><circle cx="17" cy="8.5" r="2.2"/><path d="M2.5 19v-2.2a5.5 5.5 0 0 1 11 0V19zm12.8-5.6a4.7 4.7 0 0 1 6.2 4.4V19h-5"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 0 1 4.9.7c0 1.8-2.5 2-2.5 3.8m0 2.8v.1"/>',
    cards:'<rect x="8" y="4" width="11" height="15" rx="1.6"/><path d="m5.8 7-2.9 1.1 4.1 13 8-2.3"/>',
    shuffle:'<path d="M3 6.5h2.7c3.8 0 7.6 11 12 11h3m-3.5-3.3 3.6 3.3-3.6 3.2M3 17.5h2.7c1.4 0 3-2 4-3.4m4.2-5c1.2-1.6 2.5-2.6 4.2-2.6h2.5m-3.5-3.3 3.6 3.3-3.6 3.3"/>',
    share:'<path d="m10 14 4-4m-1.4 6.4-2 2a4.5 4.5 0 0 1-6.4-6.4l3-3a4.5 4.5 0 0 1 5.9-.4m-1.7-.9 2-2A4.5 4.5 0 0 1 20 12l-3 3a4.5 4.5 0 0 1-5.9.4"/>',
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5"/>', close:'<path d="m6.5 6.5 11 11m0-11-11 11"/>',
    check:'<path d="m4 12 5 5L20 6"/>', W:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
    U:'<path fill="currentColor" d="M12 2C10 7 5.5 10.7 5.5 15.3a6.5 6.5 0 0 0 13 0C18.5 11 14 6 12 2Z"/>',
    B:'<path fill="currentColor" fill-rule="evenodd" d="M12 3a8 8 0 0 0-5 14.3V21h2v-2h2v2h2v-2h2v2h2v-3.7A8 8 0 0 0 12 3ZM6.8 11a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 0 0-4.2 0Zm6.2 0a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 0 0-4.2 0Z" stroke="none"/>',
    R:'<path fill="currentColor" d="M12 2c1 6-2.2 7.2-3.2 10.4l-1.6-3C2 15.8 5.9 21 11.7 21c7.2 0 10.2-6.5 6-12 .1 4-1.7 4.1-2.2 4C17.7 7.8 14.7 4.2 12 2Z"/>',
    G:'<path fill="currentColor" d="M19.9 3.6c-8.3.2-15 3.3-15 10.3 0 2 .9 3.6 2.4 4.9 7.3.7 13.1-3.4 12.6-15.2Z"/><path d="m4.1 21 10.5-11.8"/>',
    C:'<path d="m12 2 8 10-8 10-8-10z"/><path d="m12 7 3.7 5-3.7 5-3.7-5z" fill="currentColor"/>'
  };
  function icon(name) {
    return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name] || shapes.cards}</svg>`;
  }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function pip(color) { return `<span class="pip" data-color="${color}">${icon(color)}</span>`; }
  document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  $("#hero-pips").innerHTML = Object.keys(groups).map(pip).join("");
  if (!Array.isArray(cards) || cards.length !== 360) {
    main.innerHTML = '<p>The cube could not load. Refresh the page to open a booster.</p>';
    return;
  }
  let active = "", packCode = "", friendPick = null, opener = null, hand = null, poolExpanded = false;
  let color = "all", query = "", limit = 30, toastTimer, dialogAction;
  const canonicalOrigin = "https://protein-cube-draft.nekogod.chatgpt.site";
  const draftStorage = "protein-opener-drafts-v2";
  const legacyStorage = "protein-pick-v1";
  const draft = window.ProteinDraft;
  function randomPack() {
    const pool = cards.map(c => c.id);
    for (let i=0; i<15; i++) {
      const j = i + Math.floor(Math.random()*(pool.length-i));
      [pool[i],pool[j]] = [pool[j],pool[i]];
    }
    return pool.slice(0,15);
  }
  function decode(code) {
    if (!code || !/^(?:[0-9a-z]{1,2}-){14}[0-9a-z]{1,2}$/i.test(code)) return null;
    const list = code.split("-").map(token => parseInt(token,36));
    return new Set(list).size === 15 && list.every(id => Number.isInteger(id) && cards[id]) ? list : null;
  }
  function savedDrafts() {
    try {
      const records = JSON.parse(sessionStorage.getItem(draftStorage));
      return Array.isArray(records) ? records.slice(0,8) : [];
    } catch { return []; }
  }
  function saveOpener() {
    try {
      const others = savedDrafts().filter(entry => entry?.code !== packCode);
      sessionStorage.setItem(draftStorage,JSON.stringify([{code:packCode,state:opener},...others].slice(0,8)));
      return true;
    } catch { return false; }
  }
  function resumeOpener(openingPack) {
    const cached = savedDrafts().find(record => record?.code === packCode);
    if (cached) {
      try {
        const view = draft.viewSolo(cached.state);
        const complete = view.phase === "complete";
        if ((complete || view.phase === "draft") && view.turn >= 1 && view.turn <= 45 &&
            view.pool.length === (complete ? 45 : view.turn - 1) &&
            view.pack.length === (complete ? 0 : 16 - view.pick) &&
            [...view.pool,...view.pack].every(id => Number.isInteger(id) && cards[id]) &&
            (view.pool.length ? openingPack.includes(view.pool[0]) : view.pack.join() === openingPack.join())) {
          return cached.state;
        }
      } catch {}
    }
    const state = draft.startSolo("You",openingPack);
    // Older tabs saved only the first pick. Re-deal around the original fifteen
    // and play that pick once so returning players receive their next booster.
    try {
      const first = JSON.parse(sessionStorage.getItem(legacyStorage));
      if (first?.code === packCode && openingPack.includes(first.picked)) draft.pickSolo(state,first.picked);
    } catch {}
    return state;
  }
  function loadPack(params) {
    const requested = params.get("pack");
    const sample = decode(requested);
    const pack = sample || randomPack();
    const nextCode = pack.map(id => id.toString(36)).join("-");
    if (nextCode !== packCode || !opener) {
      packCode = nextCode;
      opener = resumeOpener(pack);
      hand = draft.viewSolo(opener);
      poolExpanded = false;
      if (saveOpener()) {
        try {
          if (JSON.parse(sessionStorage.getItem(legacyStorage))?.code === packCode) sessionStorage.removeItem(legacyStorage);
        } catch {}
      }
    }
    const pickToken=params.get("pick") || "";
    const theirs = /^[0-9a-z]{1,2}$/i.test(pickToken) ? parseInt(pickToken,36) : -1;
    friendPick = sample && pack.includes(theirs) ? theirs : null;
    if (requested && !sample) toast("That pack link was incomplete. A fresh booster is open.");
  }
  function urlFor(view) {
    const u = new URL(location.href);
    u.search = ""; u.hash = "";
    if (view === "pack") {
      u.searchParams.set("pack",packCode);
      if (friendPick !== null) u.searchParams.set("pick",friendPick.toString(36));
    } else { u.searchParams.set("view",view); }
    return u;
  }
  function setURL(url,mode) {
    if (location.protocol==="file:") return;
    const marker = {code:packCode,friend:friendPick};
    if (url.href !== location.href) history[mode+"State"]({proteinOpener:marker},"",url);
    else if (history.state?.proteinOpener?.code !== packCode) history.replaceState({proteinOpener:marker},"",url);
  }
  function sharePack() {
    const picked = hand.pool[0] ?? null;
    const u = location.protocol==="file:" ? new URL(canonicalOrigin) : urlFor("pack");
    u.search = "";
    u.searchParams.set("pack",packCode);
    if (picked !== null) u.searchParams.set("pick",picked.toString(36));
    const help = picked===null
      ? "Everyone opens the same fifteen cards, in the same order."
      : "Your friend opens the same fifteen cards. Your first pick is revealed after they choose.";
    showDialog("Share your opening booster", '<p>' + help + '</p><label for="share-url">Pack link</label><input id="share-url" class="copy-line" type="url" readonly value="' + esc(u.href) + '"><button class="btn primary dialog-action" data-action="confirm">' + icon("share") + 'Copy link</button>',
      () => copy(u.href, "Pack link copied. Send it to your table."));
  }
  function card(id,context="index") {
    const c = cards[id], hasAction=context!=="detail", tag=hasAction?"button":"div";
    const selected=context==="opener-pool" && hand?.pool[0] === id;
    const type=c.type || families[c.color];
    return `<${tag} class="game-card${selected?" is-picked":""}" data-color="${c.color}" ${hasAction?`type="button" data-action="card" data-context="${esc(context)}" data-id="${id}" aria-label="Inspect ${esc(c.name)}${selected?", your first pick":""}"`:""}>
      <span class="card-frame">
        <span class="card-heading"><span>${esc(c.name)}</span><span class="mana" aria-hidden="true"><span class="cost">${esc(c.cost)}</span>${pip(c.color)}</span></span>
        <span class="art-window"><img src="${esc(c.art)}" alt="" loading="${context==="detail"?"eager":"lazy"}" decoding="async"></span>
        <span class="card-type"><span>Protein — ${esc(type)}</span><span class="set-symbol r-${esc(c.rarity.toLowerCase())}">${icon("logo")}</span></span>
        <span class="card-rules"><span class="card-ability">${esc(c.ability)}</span><span class="card-flavor">${esc(c.flavor)}</span></span>
        <span class="card-bottom"><span>PRO · ${String(id+1).padStart(3,"0")} / 360 · ${esc(c.rarity.charAt(0))}</span><b class="card-power">${esc(c.power)}</b></span>
      </span></${tag}>`;
  }
  function grid(ids,context) { return `<div class="card-grid">${ids.map(id=>card(id,context)).join("")}</div>`; }
  function toast(message) {
    const box=$("#toast"); box.textContent=message; box.classList.add("active");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>box.classList.remove("active"),3300);
  }
  function showDialog(title,body,action) {
    dialogAction=action;
    $("#modal-content").innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(title)}</h2><button class="icon-btn" aria-label="Close dialog" data-action="close">${icon("close")}</button></div><div class="dialog-body">${body}</div>`;
    if (!modal.open) modal.showModal();
  }
  function inspect(id,label,callback) {
    if (!cards[id]) return;
    const c=cards[id];
    showDialog(c.name,card(id,"detail")+`<p class="detail-info">${esc(groups[c.color])} · ${esc(c.rarity)} · ${esc(c.type)}</p>`+
      (label?`<button class="btn primary dialog-action" data-action="confirm">${icon("check")}${esc(label)}</button>`:""),callback);
  }
  async function copy(value,success="Link copied.") {
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(value);
      toast(success);
    } catch {
      showDialog("Copy to share",`<label for="copy-value">Select and copy this text.</label><textarea class="copy-line" id="copy-value" rows="3" readonly>${esc(value)}</textarea>`);
      $("#copy-value").select();
    }
  }
  function howTo() {
    showDialog("How to play",`<h3>Pack one, pick one</h3><p>Inspect a protein and take it. Your card goes into Your picks, and three bot chefs pass the next pack straight to you. Share your opening booster at any point. A friend gets the same fifteen choices and sees your first pick after choosing theirs.</p><h3>A table for four</h3><p>To draft with friends, create a room in the Draft table and invite three players. When everyone is seated, the host starts the draft and seats are shuffled.</p><p>Each player opens three 15-card boosters. Take one card per turn. Pass left in the first round, right in the second, and left in the third. Everyone finishes with 45 cards.</p><h3>The cube</h3><p>Six color identities carry 60 cards apiece. The abilities and stats are culinary jokes. Whoever picked dinner wins.</p>`);
  }
  function renderPack() {
    const complete = hand.phase === "complete", taken = hand.pool.length;
    const title = complete ? "Draft complete" : `Pack ${hand.round}, Pick ${hand.pick}`;
    const intro = complete ? "Three boosters later, dinner is drafted. Your 45 proteins are on the table." :
      taken ? `Choose one protein and pass the rest ${hand.direction}.` : "Fifteen proteins. One first pick. What are you taking?";
    let result = "";
    if (taken) {
      const last = cards[hand.pool[taken-1]].name;
      const first = taken > 1 && friendPick !== null ? ` Your first pick was <b>${esc(cards[hand.pool[0]].name)}</b>.` : "";
      const comparison = friendPick === null ? "" : ` Your friend took <b>${esc(cards[friendPick].name)}</b>.`;
      result = `<div class="pick-result" role="status">${icon("check")}<span>${taken === 1 ? "Your first pick was" : "Last pick:"} <b>${esc(last)}</b>.${first}${comparison}</span></div>`;
    } else if (friendPick !== null) {
      result = '<div class="pick-result">Your friend sent a first pick. Choose yours to reveal it.</div>';
    }
    const pool = taken ? `<details id="opener-pool"${complete || poolExpanded ? " open" : ""}><summary>Your picks <span>${taken} / 45</span></summary>${grid(hand.pool,"opener-pool")}</details>` : "";
    const booster = complete ? "" : `<div class="booster-rule"><span class="deckmeta">${icon("cards")} Your booster · ${hand.pack.length} ${hand.pack.length===1?"card":"cards"}</span><span class="inspect-hint">Passing ${hand.direction}</span></div>${grid(hand.pack,"pack")}`;
    main.innerHTML = `<div class="workspace-head"><div><p class="kicker">${icon("pack")} Four-seat draft · 3 bot chefs</p><h2 id="pick-title" class="section-title" tabindex="-1">${title}</h2><p class="intro">${intro}</p></div><div class="actions"><button class="btn" data-action="new">${icon("shuffle")} New pack</button><button class="btn primary" data-action="share">${icon("share")} ${taken?"Share opening pack":"Share pack"}</button></div></div>${result}${pool}${booster}`;
  }
  function takeCard(id) {
    if (!hand || !hand.pack.includes(id)) return;
    const stateAtSelection = opener, turn = hand.turn;
    inspect(id,hand.pool.length ? "Draft this protein" : "Take as first pick",() => {
      if (active !== "pack" || opener !== stateAtSelection || hand.turn !== turn || !hand.pack.includes(id)) return;
      poolExpanded = Boolean($("#opener-pool")?.open);
      hand = draft.pickSolo(opener,id);
      saveOpener();
      renderPack();
      $("#pick-title")?.focus({preventScroll:true});
      if (main.getBoundingClientRect().top < 0) main.scrollIntoView({block:"start"});
    });
  }
  function renderIndex() {
    const chips=[["all","All colors"],...Object.entries(groups)].map(([key,value])=>`<button class="filter${key===color?" active":""}" data-action="filter" data-color="${key}" aria-pressed="${key===color}">${key==="all"?"":pip(key)}${value}</button>`).join("");
    main.innerHTML=`<div class="workspace-head"><div><p class="kicker">${icon("grid")} The collection</p><h2 class="section-title">Cube index</h2><p class="intro">360 singleton cards. Sixty proteins in each color identity.</p></div></div><div class="index-tools"><div class="filters" aria-label="Filter by color">${chips}</div><label class="search">${icon("search")}<input id="search" type="search" aria-label="Find a protein" placeholder="Find a protein…" value="${esc(query)}"></label></div><div id="index-results"></div>`;
    renderResults();
  }
  function renderResults() {
    const term=query.trim().toLowerCase();
    const matched=cards.filter(c=>(color==="all" || c.color===color) && (!term || [c.name,c.type,c.ability].some(v=>v.toLowerCase().includes(term))));
    $("#index-results").innerHTML=`<p class="index-count" aria-live="polite">${matched.length} matching card${matched.length===1?"":"s"}</p>${matched.length?grid(matched.slice(0,limit).map(c=>c.id),"index"):'<p class="empty">No proteins match that search.</p>'}${matched.length>limit?'<div class="more"><button class="btn" data-action="more">Show more cards</button></div>':""}`;
  }
  function activate(view,changeURL) {
    if (modal.open) modal.close();
    if (active==="table") window.CubeTable?.close();
    if (view==="pack" && !opener) loadPack(new URLSearchParams());
    active=view; document.body.dataset.view=view;
    document.querySelectorAll("nav [data-nav]").forEach(b=>{const on=b.dataset.nav===view;b.classList.toggle("active",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    if(changeURL) setURL(urlFor(view),changeURL);
    if(view==="pack") renderPack();
    if(view==="index") renderIndex();
    if(view==="table"){main.innerHTML='<div id="table-root"></div>';window.CubeTable.open();}
  }
  function fromLocation() {
    const p=new URLSearchParams(location.search);
    const view=p.has("room")?"table":p.get("view");
    if(p.has("pack")) loadPack(p);
    else {
      const marker=history.state?.proteinOpener;
      if (decode(marker?.code)) {
        const previous = new URLSearchParams({pack:marker.code});
        if (Number.isInteger(marker.friend)) previous.set("pick",marker.friend.toString(36));
        loadPack(previous);
      }
    }
    activate(view==="table" || view==="index"?view:"pack",false);
    if(active==="pack") setURL(urlFor("pack"),"replace");
  }
  window.CubeUI={esc,icon,card,grid,inspect,copy,toast,onTable:()=>active==="table"};
  document.addEventListener("click",event=>{
    const target=event.target.closest("button[data-action],button[data-nav]");
    if (!target) return;
    if(target.dataset.nav){activate(target.dataset.nav,"push");window.scrollTo(0,0);return;}
    const act=target.dataset.action;
    if(act==="help") howTo();
    if(act==="close") modal.close();
    if(act==="confirm"){const fn=dialogAction;modal.close();if(fn)fn();}
    if(act==="share") sharePack();
    if(act==="new"){loadPack(new URLSearchParams());setURL(urlFor("pack"),"push");renderPack();toast("Fresh booster opened.");}
    if(act==="filter"){color=target.dataset.color; limit=30;renderIndex();}
    if(act==="more"){limit+=30;renderResults();}
    if(act==="card"){
      const id=Number(target.dataset.id),ctx=target.dataset.context;
      if(active==="table") {window.CubeTable.inspect(id,ctx);return;}
      if(ctx==="pack" && active==="pack") takeCard(id);
      else inspect(id);
    }
  });
  main.addEventListener("input",event=>{if(event.target.id==="search"){query=event.target.value;limit=30;renderResults();}});
  modal.addEventListener("click",event=>{if(event.target===modal){const b=modal.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close();}});
  window.addEventListener("popstate",fromLocation);
  fromLocation();
})();

