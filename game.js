/* Domain Draft — game logic. Edit data.js, not this file, to retier. */
(function () {
  "use strict";
  const D = window.GAME_DATA;
  const CATS = D.categories;
  const CHARS = D.CHARACTERS;
  const byId = Object.fromEntries(CHARS.map(c => [c.id, c]));
  const PFX = D.storagePrefix || "dd-";
  const WHO = D.announcer || "Kogane";
  const MIC = "📢";
  const catName = k => CATS.find(c => c.key === k).name;
  const pts = (ch, cat) => D.points[ch.tiers[cat]] || 0;
  const bfBonus = (team, cat) => (team.bf && team.bf[cat]) ? D.blackFlash.bonus : 0;
  const ls = { get(k) { try { return localStorage.getItem(PFX + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(PFX + k, v); } catch (e) {} } };
  const tierClass = t => t.replace("+", "plus");
  const app = document.getElementById("app");
  const modal = document.getElementById("modal");

  /* ---------------- helpers ---------------- */
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(kid));
    return n;
  }
  function render(...nodes) { app.innerHTML = ""; app.append(...nodes.filter(n => n != null && n !== false)); window.scrollTo(0, 0); }

  /* ---------------- voice clips ---------------- */
  // Each line's ID = "<group>-<6 hex chars from its text>". Clip file: audio/<ID>.mp3
  function hash6(t) {
    let h = 0x811c9dc5;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, "0").slice(0, 6);
  }
  const lineId = (group, text) => `${group}-${hash6(text)}`;
  const line = (group, list) => { const text = pick(list); return { id: lineId(group, text), text }; };
  function allLines() {
    const out = [];
    const add = (group, list, note) => (list || []).forEach(t => out.push({ id: lineId(group, t), text: t, note }));
    CHARS.forEach(c => {
      add(c.id + "-draw", c.draw, `${c.name} drawn`);
      CATS.forEach(k => add(`${c.id}-${k.key}`, c.lines && c.lines[k.key], `${c.name} on ${k.name}`));
    });
    for (const [band, list] of Object.entries(D.generic)) add("generic-" + band, list, "Generic: " + band);
    add("blackflash", D.blackFlashLines, "Black Flash");
    for (const [kind, list] of Object.entries(D.domainClash)) add("clash-" + kind, list, "1v1 Domain Clash: " + kind);
    for (const [band, list] of Object.entries(D.soloQuips)) add("solo-" + band, list, "Solo result: " + band);
    for (const [kind, list] of Object.entries(D.showdown)) add("showdown-" + kind, list, "1v1 showdown: " + kind);
    for (const [kind, list] of Object.entries(D.winner)) add("winner-" + kind, list, "1v1 winner: " + kind);
    return out;
  }
  // Voice clips are OFF in normal games until turned on in dev mode (they can still be tested there).
  const VOICE = (() => {
    let muted = false, inGames = false, current = null;
    muted = ls.get("muted") === "1"; inGames = ls.get("voice-in-games") === "1";
    function stop() { if (current) { current.pause(); current = null; } }
    function start(l, onEnd) {
      stop();
      const a = new Audio(`audio/${l.id}.mp3`);
      current = a;
      a.onerror = () => onEnd && onEnd(false);
      a.play().then(() => onEnd && onEnd(true), () => onEnd && onEnd(false)); // no clip: silent
    }
    function play(l) { if (!inGames || muted || !l || !l.id) { stop(); return; } start(l); }
    function test(l, onEnd) { if (l && l.id) start(l, onEnd); }
    function toggle() { muted = !muted; if (muted) stop(); ls.set("muted", muted ? "1" : "0"); return muted; }
    function setInGames(v) { inGames = v; if (!v) stop(); ls.set("voice-in-games", v ? "1" : "0"); }
    return { play, test, stop, toggle, setInGames, inGames: () => inGames, isMuted: () => muted };
  })();
  function muteBtn() {
    if (!VOICE.inGames()) return el("span");
    const b = el("button", { class: "quit", "aria-label": "Mute announcer" }, VOICE.isMuted() ? "🔇" : "🔊");
    b.addEventListener("click", () => { b.textContent = VOICE.toggle() ? "🔇" : "🔊"; });
    return b;
  }

  /* ---------------- pictures ---------------- */
  // Order: images/<id>.(jpg|png|webp|jpeg) -> name badge. Never breaks the game.
  const IMG = (() => {
    function tryLoad(src) {
      return new Promise(res => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src; });
    }
    const cache = {};
    function get(id) {
      if (!cache[id]) cache[id] = (async () => {
        for (const ext of ["jpg", "png", "webp", "jpeg"]) { const ok = await tryLoad(`images/${id}.${ext}`); if (ok) return ok; }
        return null;
      })();
      return cache[id];
    }
    async function prefetchAll(onProgress) {
      let done = 0;
      await Promise.all(CHARS.map(async c => { if (await get(c.id)) done++; }));
      onProgress && onProgress(done, CHARS.length);
    }
    return { get, prefetchAll };
  })();

  function initialsBg(id) {
    let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return `linear-gradient(135deg, hsl(${h} 70% 45%), hsl(${(h + 60) % 360} 70% 30%))`;
  }
  function pic(ch, cls) {
    const box = el("div", { class: "pic " + (cls || "") });
    const init = ch.name.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const badge = el("div", { class: "initials" }, init);
    box.style.background = initialsBg(ch.id);
    box.append(badge);
    requestAnimationFrame(() => {
      const size = box.getBoundingClientRect().width || 60;
      badge.style.fontSize = Math.max(14, size * 0.36) + "px";
    });
    IMG.get(ch.id).then(src => {
      if (!src) return;
      const img = el("img", { src, alt: ch.name });
      img.onload = () => badge.remove();
      box.append(img);
    });
    return box;
  }

  /* ---------------- draws ---------------- */
  function weightedPick(pool, allowedTiers) {
    const tiers = {};
    pool.forEach(c => { if (!allowedTiers || allowedTiers.includes(c.overall)) (tiers[c.overall] = tiers[c.overall] || []).push(c); });
    const entries = Object.entries(tiers);
    if (!entries.length) return pick(pool);
    const total = entries.reduce((s, [t]) => s + (D.drawOdds[t] || 0), 0);
    let r = Math.random() * total;
    for (const [t, list] of entries) { r -= D.drawOdds[t] || 0; if (r <= 0) return pick(list); }
    return pick(entries[entries.length - 1][1]);
  }
  const HIGH = ["S+", "S", "A"];
  function makeDraws(exclude) {
    const draws = [];
    const taken = new Set((exclude || []).map(d => d.id));
    for (let i = 0; i < CATS.length; i++) {
      const pool = CHARS.filter(c => !taken.has(c.id) && !draws.some(d => d.id === c.id));
      const last = i === CATS.length - 1;
      const needGuarantee = last && !draws.some(d => HIGH.includes(d.char.overall));
      const ch = needGuarantee ? weightedPick(pool, D.guaranteeTiers) : weightedPick(pool);
      draws.push({ id: ch.id, char: ch, forced: needGuarantee });
    }
    return draws;
  }

  /* ---------------- scoring ---------------- */
  function permutations(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  }
  function bestArrangement(chars) {
    let best = null, bestScore = -1;
    for (const p of permutations(chars)) {
      const s = p.reduce((sum, ch, i) => sum + pts(ch, CATS[i].key), 0);
      if (s > bestScore) { bestScore = s; best = p; }
    }
    return { arrangement: Object.fromEntries(CATS.map((c, i) => [c.key, best[i]])), score: bestScore };
  }
  function scoreTeam(team) { // team: {catKey: char}
    const aura = CATS.reduce((s, c) => s + pts(team[c.key], c.key), 0);
    const best = bestArrangement(CATS.map(c => team[c.key]));
    const pct = aura >= best.score ? 100 : Math.floor((aura / best.score) * 100);
    const bonus = CATS.reduce((s, c) => s + bfBonus(team, c.key), 0); // Black Flash: never in pct
    return { aura, best, pct, bonus, total: aura + bonus };
  }
  const verdictFor = pct => D.verdicts.find(v => pct >= v.min).text;

  /* ---------------- announcer ---------------- */
  function reaction(ch, cat) {
    const p = pts(ch, cat);
    const vars = { name: ch.name, cat: catName(cat) };
    const secret = ["C", "D"].includes(ch.overall) && ["S", "S+"].includes(ch.tiers[cat]);
    const band = secret ? "secret" : p >= 8 ? "great" : p >= 5 ? "okay" : "bad";
    const custom = ch.lines && ch.lines[cat];
    const l = custom && custom.length ? line(`${ch.id}-${cat}`, custom) : line("generic-" + band, D.generic[band]);
    const emoji = { secret: "🤯", great: "🔥", okay: "😐", bad: "🤮" }[band];
    return { band, emoji, id: l.id, text: fill(l.text, vars) };
  }
  function drawIntro(d) {
    const ch = d.char, vars = { name: ch.name };
    if (d.forced) return line("generic-guaranteed", D.generic.guaranteed);
    if (ch.overall === "S" || ch.overall === "S+") return ch.draw ? line(ch.id + "-draw", ch.draw) : line("generic-hypeDraw", D.generic.hypeDraw);
    return null;
  }
  function showdownLine(cat, a, b, pa, pb) { // a,b: {player, char}; pa,pb: points incl. Black Flash -> {id, text, result}
    if (a.char.id === b.char.id) return { ...line("showdown-copycat", D.showdown.copycat), result: "Even" };
    if (pa === pb) return { ...line("showdown-tie", D.showdown.tie), result: "Even" };
    const w = pa > pb ? a : b, diff = Math.abs(pa - pb);
    const kind = diff >= 6 ? "blowout" : diff >= 4 ? "clear" : "close";
    return { ...line("showdown-" + kind, D.showdown[kind]), result: `${w.player} +${diff} aura` };
  }

  /* ---------------- Black Flash ---------------- */
  let forceBF = false; // dev mode switch
  const rollBlackFlash = () => forceBF || Math.random() < D.blackFlash.chance;
  function blackFlashFx() {
    const fx = el("div", { class: "bf-fx" }, el("div", { class: "bf-text" }, "BLACK FLASH"));
    document.body.append(fx);
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    setTimeout(() => fx.remove(), 1400);
  }
  /* ---------------- Domain Clash ---------------- */
  const hasDomain = ch => ch.tiers.domain !== "D" && ch.tiers.domain !== "0";
  function domainClash(a, b) {
    const da = hasDomain(a), db = hasDomain(b);
    const kind = da && db ? "clash" : da || db ? "oneSided" : "none";
    return { kind, ...line("clash-" + kind, D.domainClash[kind]) };
  }

  /* ---------------- modal ---------------- */
  function showModal(content, cls) {
    modal.innerHTML = "";
    const box = el("div", { class: "modal-box " + (cls || "") }, content);
    modal.append(box);
    modal.classList.remove("hidden");
  }
  function hideModal() { modal.classList.add("hidden"); modal.innerHTML = ""; }

  /* ---------------- screens ---------------- */
  let logoTaps = 0;
  function titleScreen() {
    const status = el("div", { class: "status" }, "");
    render(el("div", { class: "title-wrap" },
      el("div", { class: "logo-kicker" }, "Domain Expansion:"),
      el("div", { class: "logo", onclick: () => { if (++logoTaps >= 5) { logoTaps = 0; devMode(); } } }, "Domain", el("br"), "Draft"),
      el("div", { class: "tagline" }, "Draw 6 sorcerers. Slot 6. Build the strongest."),
      el("div", { class: "btn-col" },
        el("button", { class: "btn", onclick: () => startSolo() }, "🧘 Solo"),
        el("button", { class: "btn alt", onclick: () => setup1v1() }, "⚔️ 1v1 (pass the phone)"),
        el("button", { class: "btn ghost", onclick: () => howTo() }, "How to play")
      ),
      status,
      el("a", { class: "crosslink", href: "https://robertsolomon002.github.io/aura-farm-game/" }, "🗿 Play Aura Farming Tournament →")
    ));
    status.textContent = "Loading pictures…";
    IMG.prefetchAll((n, total) => {
      status.textContent = n === total ? `All ${total} pictures ready (works offline)` :
        `${n}/${total} pictures ready${navigator.onLine ? "" : " · connect once to grab the rest"}`;
    });
  }

  function howTo() {
    showModal([
      el("h2", {}, "How to play"),
      el("div", { class: "small", style: "line-height:1.5" },
        el("p", {}, "Each round draws a random JJK character. Lock them into one of the 6 empty slots: Mind, Body, Cursed Energy, Cursed Technique, Domain, Speed. Picks are final, no skips."),
        el("p", {}, "Every character is secretly rated in each category (best = 12 aura, worst = 2, and 0 if you put someone with no cursed energy in Cursed Energy). The badge on the card is just how rare they are, not how good they are at a category."),
        el("p", {}, "⚫🔴 Any placement has a 5% chance to Black Flash for +2 bonus aura. It counts in 1v1, but not in your solo score."),
        el("p", {}, "Solo: your score is your aura compared to the best possible way to slot those same 6. 100% = perfect."),
        el("p", {}, "1v1: pick Same characters (both draft the same 6 draws, passing the phone) or Random characters (own draws, take turns). The categories are revealed one by one, domains clash, and whoever has the most total aura wins.")
      ),
      el("button", { class: "btn", onclick: hideModal }, "Got it")
    ]);
  }

  function linesCSV() {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    return "file,when,text\n" + allLines().map(l => [l.id + ".mp3", l.note, l.text].map(q).join(",")).join("\n") + "\n";
  }
  // Hidden dev mode: tap the title 5 times, or open the game with #dev on the end of the address.
  function devMode() {
    const lines = allLines();
    const msg = el("div", { class: "small muted" }, "");
    const found = el("div", { class: "small", style: "font-weight:800" }, "Checking which lines have clips…");
    const toggle = el("input", { type: "checkbox", id: "voice-in-games" });
    toggle.checked = VOICE.inGames();
    toggle.addEventListener("change", () => VOICE.setInGames(toggle.checked));
    const bfToggle = el("input", { type: "checkbox", id: "force-bf" });
    bfToggle.checked = forceBF;
    bfToggle.addEventListener("change", () => { forceBF = bfToggle.checked; });
    const rows = lines.map(l => {
      const status = el("span", { class: "letter tb-D" }, "…");
      const row = el("div", { class: "row", style: "cursor:pointer" },
        el("div", { class: "grow" },
          el("div", { class: "cat", style: "text-transform:none" }, `${l.id}.mp3 · ${l.note}`),
          el("div", { style: "font-weight:600" }, l.text)),
        status);
      row.addEventListener("click", () => VOICE.test(l, ok => { if (!ok) { status.textContent = "none"; } }));
      return { l, row, status };
    });
    render(
      el("div", { class: "topbar" }, el("button", { class: "quit", onclick: () => { VOICE.stop(); titleScreen(); } }, "← Back"), el("span", { class: "round-pill" }, "🛠️ Dev mode"), el("span")),
      el("h2", {}, "🎙️ Voice clip tester"),
      el("div", { class: "muted small", style: "line-height:1.5" },
        `Tap any line to hear its clip. Clips go in the "audio" folder as the file name shown. Voice is off in normal games unless you tick the box below.`),
      el("label", { for: "voice-in-games", style: "display:flex;gap:10px;align-items:center;color:var(--text)" }, toggle, "Play voice clips in normal games"),
      el("label", { for: "force-bf", style: "display:flex;gap:10px;align-items:center;color:var(--text)" }, bfToggle, "Force Black Flash on every placement (testing, resets on reload)"),
      found,
      el("div", { class: "btn-col" },
        el("button", { class: "btn ghost", onclick: () => navigator.clipboard.writeText(lines.map(l => l.text).join("\n\n")).then(() => msg.textContent = "Copied all lines.", () => msg.textContent = "Couldn't copy here.") }, "Copy all lines (for the voice tool)"),
        msg
      ),
      ...rows.map(r => r.row)
    );
    // Find which clips exist, show those first
    let have = 0, checked = 0;
    rows.forEach(r => {
      const a = new Audio();
      a.preload = "metadata";
      const done = ok => {
        if (r.done) return; r.done = true; checked++;
        r.status.textContent = ok ? "▶ clip" : "none";
        r.status.className = "letter " + (ok ? "tb-C" : "tb-D");
        if (ok) { have++; r.row.parentNode && r.row.parentNode.insertBefore(r.row, rows[0].row.parentNode.querySelector(".row")); }
        if (checked === rows.length) found.textContent = `${have} of ${rows.length} lines have a clip.`;
      };
      a.onloadedmetadata = () => done(true);
      a.onerror = () => done(false);
      a.src = `audio/${r.l.id}.mp3`;
    });
  }

  /* ----- draft (shared by solo and 1v1) ----- */
  // turns: [{ p: playerIndex, d: draw }], names: player names (null for solo).
  // Calls onDone(teams) with one team per player.
  function draft(names, turns, onDone) {
    const teams = names.map(() => ({ bf: {} }));
    let round = 0;
    function show() {
      const { p, d } = turns[round];
      const team = teams[p];
      const playerName = names[p];
      const myRound = turns.slice(0, round + 1).filter(t => t.p === p).length;
      const myTotal = turns.filter(t => t.p === p).length;
      const nextP = round + 1 < turns.length ? turns[round + 1].p : null;
      const ch = d.char;
      let selected = null;
      const intro = drawIntro(d);
      const lockBtn = el("button", { class: "btn", disabled: true, onclick: () => lock() }, "Pick a slot");
      const slotEls = CATS.map(c => {
        const filled = team[c.key];
        const b = el("button", { class: "slot" + (filled ? " filled" : ""), disabled: !!filled },
          filled ? pic(filled) : el("span", { class: "ico" }, c.icon),
          el("div", {}, el("div", { class: "lbl" }, c.name), el("div", { class: "sub" }, filled ? filled.name : "empty"))
        );
        if (!filled) b.addEventListener("click", () => {
          selected = c.key;
          slotEls.forEach(s => s.classList.remove("selected"));
          b.classList.add("selected");
          lockBtn.disabled = false;
          lockBtn.textContent = `🔒 Lock ${ch.name} into ${c.name}`;
        });
        return b;
      });
      function lock() {
        if (!selected) return;
        team[selected] = ch;
        const r = reaction(ch, selected);
        const bf = rollBlackFlash();
        let bfl = null;
        if (bf) { team.bf[selected] = true; bfl = line("blackflash", D.blackFlashLines); blackFlashFx(); }
        VOICE.play(bf ? bfl : r);
        showModal([
          el("div", { class: "reaction-who" }, `${ch.name} → ${catName(selected)}`),
          el("div", { class: "reaction-emoji" }, r.emoji),
          el("div", { class: "reaction-line" }, r.text),
          bf ? el("div", { class: "bf-banner" }, el("div", { class: "bf-title" }, `⚫🔴 BLACK FLASH! +${D.blackFlash.bonus} bonus aura`), el("div", {}, bfl.text)) : null,
          el("div", { class: "reaction-who" }, MIC + " " + WHO),
          el("button", { class: "btn", onclick: () => { VOICE.stop(); hideModal(); round++; round < turns.length ? show() : onDone(teams); } },
            nextP === null ? "See results" : nextP !== p && names[nextP] ? `${names[nextP]}'s turn` : "Next draw")
        ], r.band);
      }
      render(
        el("div", { class: "topbar" },
          el("button", { class: "quit", onclick: () => showModal([el("h2", {}, "Quit this run?"), el("div", { class: "btn-col" }, el("button", { class: "btn", onclick: () => { hideModal(); titleScreen(); } }, "Quit"), el("button", { class: "btn ghost", onclick: hideModal }, "Keep drafting"))]) }, "✕ Quit"),
          playerName ? el("span", { class: "player-pill p" + p }, playerName) : null,
          muteBtn(),
          el("span", { class: "round-pill" }, `Round ${myRound}/${myTotal}`)
        ),
        intro ? el("div", { class: "bubble" }, el("span", { class: "mic" }, MIC),
          el("div", {}, el("div", { class: "who" }, WHO), intro.text)) : null,
        el("div", { class: "card tier-" + tierClass(ch.overall) },
          el("div", { class: "tier-badge tb-" + tierClass(ch.overall) }, ch.overall),
          pic(ch, "card-img"),
          el("div", { class: "card-name" }, ch.name)
        ),
        el("div", { class: "slots" }, slotEls),
        lockBtn
      );
      if (intro) VOICE.play(intro);
    }
    show();
  }

  function teamRows(team, compareTo) {
    return CATS.map(c => {
      const ch = team[c.key];
      const p = pts(ch, c.key);
      const bf = bfBonus(team, c.key);
      const better = compareTo && compareTo[c.key].id !== ch.id ? compareTo[c.key] : null;
      return el("div", { class: "row" },
        pic(ch),
        el("div", { class: "grow" },
          el("div", { class: "cat" }, `${c.icon} ${c.name}`),
          el("div", { class: "nm" }, ch.name),
          better ? el("div", { class: "small muted" }, `Best pick: ${better.name}`) : null
        ),
        el("div", { class: "pts" }, `+${p} aura`, bf ? el("div", { class: "bf-badge" }, `⚫🔴 +${bf}`) : null)
      );
    });
  }

  /* ----- solo ----- */
  function startSolo() { draft([null], makeDraws().map(d => ({ p: 0, d })), teams => soloResults(teams[0])); }
  function soloResults(team) {
    const s = scoreTeam(team);
    const v = verdictFor(s.pct);
    const band = s.pct === 100 ? "perfect" : s.pct >= 90 ? "elite" : s.pct >= 70 ? "solid" : s.pct >= 50 ? "mid" : "bad";
    const q = line("solo-" + band, D.soloQuips[band]);
    const quip = q.text;
    setTimeout(() => VOICE.play(q), 300);
    const perfect = s.aura >= s.best.score;
    render(
      el("div", { class: "share" },
        el("div", { class: "brand" }, "Domain Draft"),
        el("div", { class: "big-score" }, s.pct + "%"),
        el("div", { class: "verdict" }, v),
        el("div", { class: "raw" }, `${s.aura} aura · best possible ${s.best.score}`),
        s.bonus ? el("div", { class: "raw bf-raw" }, `⚫🔴 Black Flash +${s.bonus} bonus aura (doesn't change your %)`) : null,
        ...teamRows(team, perfect ? null : s.best.arrangement)
      ),
      el("div", { class: "bubble" }, el("span", { class: "mic" }, MIC), el("div", {}, el("div", { class: "who" }, WHO), quip)),
      el("div", { class: "small muted center" }, "📸 Screenshot the card to flex on the group chat"),
      el("div", { class: "btn-col" },
        el("button", { class: "btn", onclick: startSolo }, "Run it back"),
        el("button", { class: "btn ghost", onclick: titleScreen }, "Main menu")
      )
    );
  }

  /* ----- 1v1 ----- */
  let names = ["Player 1", "Player 2"];
  let sameChars = true;
  function setup1v1() {
    const i1 = el("input", { class: "input", value: names[0], maxlength: 16 });
    const i2 = el("input", { class: "input", value: names[1], maxlength: 16 });
    const desc = el("div", { class: "muted small", style: "line-height:1.45" });
    const bSame = el("button", { class: "slot", onclick: () => setMode(true) },
      el("span", { class: "ico" }, "🪞"), el("div", {}, el("div", { class: "lbl" }, "Same characters"), el("div", { class: "sub" }, "Pure skill")));
    const bRand = el("button", { class: "slot", onclick: () => setMode(false) },
      el("span", { class: "ico" }, "🎲"), el("div", {}, el("div", { class: "lbl" }, "Random characters"), el("div", { class: "sub" }, "Take turns")));
    function setMode(same) {
      sameChars = same;
      bSame.classList.toggle("selected", same); bRand.classList.toggle("selected", !same);
      desc.textContent = same
        ? "Both players get the same 6 characters in the same order. Player 1 drafts while Player 2 looks away, then Player 2 drafts the same draws."
        : "Each player gets their own random characters and you take turns: Player 1 draws and slots, then Player 2, and so on. No character shows up twice in a match, and each player is guaranteed one A-tier or better.";
    }
    render(
      el("div", { class: "topbar" }, el("button", { class: "quit", onclick: titleScreen }, "← Back"), el("span"), el("span")),
      el("h2", {}, "⚔️ 1v1 Setup"),
      el("div", {}, el("label", {}, "Player 1"), i1),
      el("div", {}, el("label", {}, "Player 2"), i2),
      el("div", {}, el("label", {}, "Characters"), el("div", { class: "slots" }, bSame, bRand)),
      desc,
      el("button", { class: "btn alt", onclick: () => {
        names = [i1.value.trim() || "Player 1", i2.value.trim() || "Player 2"];
        const toShowdown = teams => passScreen("SHOWDOWN TIME", "Both of you, look at the screen.", "🎙️", () => showdown(teams), "Let's go");
        if (sameChars) {
          const draws = makeDraws();
          passScreen(`${names[0]} drafts first`, `${names[1]}, look away! No peeking.`, "🙈", () =>
            draft([names[0]], draws.map(d => ({ p: 0, d })), ([t1]) =>
              passScreen(`Pass the phone to ${names[1]}`, `${names[0]}, hands off! ${names[1]} gets the exact same draws.`, "📱", () =>
                draft([names[1]], draws.map(d => ({ p: 0, d })), ([t2]) => toShowdown([t1, t2])))));
        } else {
          const d1 = makeDraws(), d2 = makeDraws(d1);
          const turns = d1.flatMap((d, i) => [{ p: 0, d }, { p: 1, d: d2[i] }]);
          passScreen(`${names[0]} goes first`, "Take turns: one draw each. Everybody can watch.", "🎲", () => draft(names, turns, toShowdown));
        }
      } }, "Start")
    );
    setMode(sameChars);
  }
  function passScreen(title, sub, emoji, next, btnText) {
    render(el("div", { class: "pass-wrap" },
      el("div", { class: "pass-emoji" }, emoji),
      el("h2", {}, title),
      el("div", { class: "muted" }, sub),
      el("button", { class: "btn", onclick: next }, btnText || "I'm ready")
    ));
  }
  function showdown(teams) {
    let i = 0;
    const totals = [0, 0];
    function step() {
      const c = CATS[i];
      const a = { player: names[0], char: teams[0][c.key] }, b = { player: names[1], char: teams[1][c.key] };
      const pa = pts(a.char, c.key) + bfBonus(teams[0], c.key), pb = pts(b.char, c.key) + bfBonus(teams[1], c.key);
      totals[0] += pa; totals[1] += pb;
      const call = showdownLine(c.key, a, b, pa, pb);
      const fighter = (x, p, other, team) => el("div", { class: "fighter " + (p > other ? "win" : p < other ? "lose" : "") },
        el("div", { class: "pname" }, x.player), pic(x.char), el("div", { class: "cname" }, x.char.name),
        el("div", {}, el("b", {}, `+${p} aura`)), bfBonus(team, c.key) ? el("div", { class: "bf-badge" }, "⚫🔴 Black Flash") : null);
      render(
        el("div", { class: "topbar" }, el("span", { class: "round-pill" }, `Showdown ${i + 1}/${CATS.length}`), muteBtn()),
        el("div", { class: "cat-banner" }, `${c.icon} ${c.name}`),
        el("div", { class: "vs" }, fighter(a, pa, pb, teams[0]), el("div", { class: "vs-text" }, "VS"), fighter(b, pb, pa, teams[1])),
        el("div", { class: "cat-banner", style: "font-size:1.2rem;color:var(--gold)" }, call.result),
        el("div", { class: "bubble" }, el("span", { class: "mic" }, MIC), el("div", {}, el("div", { class: "who" }, WHO), call.text)),
        el("div", { class: "tally" }, el("div", {}, names[0], ": ", el("span", {}, `${totals[0]} aura`)), el("div", {}, names[1], ": ", el("span", {}, `${totals[1]} aura`))),
        el("button", { class: "btn", onclick: next }, i < CATS.length - 1 ? "Next category" : "And the winner is…")
      );
      VOICE.play(call);
    }
    // Domain Clash plays before the Domain category's result
    function clashThenStep() {
      const c = CATS[i];
      if (c.key !== "domain") return step();
      const ca = teams[0][c.key], cb = teams[1][c.key];
      const dc = domainClash(ca, cb);
      const side = (n, ch) => el("div", { class: "fighter clash-side" + (hasDomain(ch) ? " has-domain" : " no-domain") },
        el("div", { class: "pname" }, n), pic(ch), el("div", { class: "cname" }, ch.name),
        el("div", { class: "small muted" }, hasDomain(ch) ? "Domain Expansion!" : "No domain"));
      render(
        el("div", { class: "topbar" }, el("span", { class: "round-pill" }, `Showdown ${i + 1}/${CATS.length}`), muteBtn()),
        el("div", { class: "cat-banner clash-title" }, dc.kind === "clash" ? "🏯 DOMAIN CLASH 🏯" : dc.kind === "oneSided" ? "🏯 DOMAIN EXPANSION 🏯" : "🏯 Domain check"),
        el("div", { class: "vs clash-" + dc.kind }, side(names[0], ca), el("div", { class: "vs-text" }, dc.kind === "none" ? "…" : "💥"), side(names[1], cb)),
        el("div", { class: "bubble" }, el("span", { class: "mic" }, MIC), el("div", {}, el("div", { class: "who" }, WHO), dc.text)),
        el("button", { class: "btn", onclick: step }, "Reveal the result")
      );
      if (dc.kind !== "none") { document.body.classList.add("shake"); setTimeout(() => document.body.classList.remove("shake"), 900); }
      VOICE.play(dc);
    }
    const next = () => { i++; i < CATS.length ? clashThenStep() : winner(teams); };
    clashThenStep();
  }
  // Winner = most total aura across the 6 categories (Black Flash bonus included)
  function winner(teams) {
    const s = teams.map(scoreTeam);
    const gap = Math.abs(s[0].total - s[1].total);
    const w = s[0].total > s[1].total ? 0 : s[1].total > s[0].total ? 1 : -1;
    const kind = w === -1 ? "tie" : gap >= 12 ? "dominated" : gap <= 4 ? "close" : "normal";
    const wl = line("winner-" + kind, D.winner[kind]);
    setTimeout(() => VOICE.play(wl), 300);
    render(
      el("div", { class: "share" },
        el("div", { class: "brand" }, "Domain Draft · 1v1"),
        el("div", { class: "big-score", style: "font-size:clamp(2rem,10vw,3rem)" }, w === -1 ? "🤝 TIE" : `👑 ${names[w]}`),
        el("div", { class: "verdict" }, `${s[0].total} – ${s[1].total} aura`),
        el("div", { class: "raw" }, `${names[0]}: ${s[0].total} aura · ${names[1]}: ${s[1].total} aura`),
        s[0].bonus || s[1].bonus ? el("div", { class: "raw bf-raw" }, `⚫🔴 Black Flash bonus included: ${names[0]} +${s[0].bonus}, ${names[1]} +${s[1].bonus}`) : null,
        el("details", {}, el("summary", {}, `${names[0]}'s team`), ...teamRows(teams[0])),
        el("details", {}, el("summary", {}, `${names[1]}'s team`), ...teamRows(teams[1]))
      ),
      el("div", { class: "bubble" }, el("span", { class: "mic" }, MIC), el("div", {}, el("div", { class: "who" }, WHO), wl.text)),
      el("div", { class: "btn-col" },
        el("button", { class: "btn alt", onclick: setup1v1 }, "Rematch"),
        el("button", { class: "btn ghost", onclick: titleScreen }, "Main menu")
      )
    );
  }

  // Offline support when served from a web address (not needed when opening the file directly)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && window.top === window) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // Exposed for testing
  window.DD = { makeDraws, scoreTeam, bestArrangement, reaction, allLines, linesCSV, domainClash, setForceBF: v => { forceBF = v; } };
  if (location.hash === "#dev") devMode(); else titleScreen();
})();
