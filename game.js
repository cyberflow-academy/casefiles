/* CyberFlow Case Files: game engine ("Night Desk" look). Static, no libraries, progress in localStorage (cfcase_). */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const G = window.GAME;
const KEY = "cfcase_state";
const fresh = () => ({ earn: 0, rep: 100, solved: {}, run: {}, name: "" });
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const STEPS = [["brief", "Brief"], ["inv", "Investigate"], ["crack", "Board"], ["report", "Report"], ["patch", "Patch"], ["pay", "Payout"]];
const SEVS = ["Low", "Medium", "High", "Critical"];
const LETTERS = "ABCDEFGHIJKLMNOP";
const app = $("#app");
const meta = (n) => G.cases[n - 1];
const avail = (n) => !!G["case" + n] && (n === 1 || !!S.solved[n - 1]);
const p2 = (n) => String(n).padStart(2, "0");

/* ---------- helpers ---------- */
function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600); }
function modal(html, cls = "") { $("#mbox").className = "mbox " + cls; $("#mbox").innerHTML = html; $("#modal").hidden = false; }
function closeModal() { $("#modal").hidden = true; }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
function confetti() {
  const box = document.createElement("div"); box.className = "confetti";
  const cols = ["#e0243a", "#f0b90b", "#e8cf98", "#ffffff", "#c8762e"];
  for (let i = 0; i < 90; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.animationDuration = 1.8 + Math.random() * 1.4 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
}
const money = (n) => "$" + n.toLocaleString("en-US");
const rankOf = (e) => G.ranks.filter(([m]) => e >= m).pop()[1];
function stats(animateFrom) {
  const set = (v) => { $("#sEarn").textContent = money(v); $("#sBar").style.width = Math.min(100, v / 10) + "%"; };
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (animateFrom != null && animateFrom !== S.earn && !calm) {
    const a = animateFrom, b = S.earn, t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); set(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); $(".stat.money").classList.add("pop"); setTimeout(() => $(".stat.money").classList.remove("pop"), 1400);
  } else set(S.earn);
  $("#sRep").textContent = S.rep; $("#sRank").textContent = rankOf(S.earn);
}
function loseRep(n, why) { S.rep = Math.max(0, S.rep - n); save(); stats(); toast(`⭐ -${n} rep · ${why}`); }
function setSub(inCase) { $("#tSub").innerHTML = inCase ? `<a href="#home">‹ All cases</a>` : `${esc(G.crew)} crew`; }

/* ---------- routing ---------- */
function route() {
  const m = location.hash.match(/^#case\/(\d+)/);
  if (m && avail(+m[1])) openCase(+m[1]);
  else if (location.hash === "#certificate" && S.solved[10]) certificate();
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
window.addEventListener("resize", () => drawStrings());

/* ---------- home: the case cabinet ---------- */
function home() {
  setSub(false);
  const next = G.cases.find((c) => avail(c.n) && !S.solved[c.n]);
  const all = G.cases.every((c) => S.solved[c.n]);
  const closed = G.cases.filter((c) => S.solved[c.n]).length;
  const left = G.cases.filter((c) => !S.solved[c.n]).reduce((a, c) => a + c.pay, 0);
  const cta = all ? `<a class="btn btn-xl btn-y" href="#certificate">👑 Your certificate</a>` : `<a class="btn btn-xl" href="#case/${next.n}">${S.run[next.n] ? "▶ Continue" : "🕵️ Open"} case ${p2(next.n)}</a>`;
  app.innerHTML = `
  <section class="home">
    <aside class="hside">
      <div class="jnote"><span class="clip"></span>
        <div class="from">FROM THE DESK OF JUNO 🦉</div>
        <h2>The ${esc(G.company.name)} job</h2>
        <p>${esc(G.company.name)}, a bakery startup, launches Friday. They kneaded someone to find their bugs first, so they hired the ${esc(G.crew)}.</p>
        <p>Read the scope, follow the crumbs, pin the evidence, write it up. And watch out for @${esc(G.rival)}, who's hunting the same site.</p>
        <p class="ps">(Yes, the bread puns are mandatory.)</p>
        <div class="sig">Juno</div>
      </div>
      <div class="cta">${cta}<small>${all ? "All 10 cases closed. The whole bakery owes you. 🎉" : `${closed} of 10 cases closed · ${money(left)} still on the table`}</small></div>
      <ol class="flow"><li>📜 Brief</li><li>🔍 Investigate</li><li>🧩 Board</li><li>📝 Report</li><li>🛠️ Patch</li><li>💰 Payout</li></ol>
    </aside>
    <div class="cabinet">
      <div class="chd"><h1>THE ${esc(G.company.name.toUpperCase())} FILES</h1><div class="prog">${closed} / 10 closed <span class="meter"><i style="width:${closed * 10}%"></i></span></div></div>
      <div class="folders">${G.cases.map((c) => {
        const done = S.solved[c.n], open = avail(c.n), prog = S.run[c.n], cur = next && c.n === next.n;
        const tag = open ? "a" : "div";
        return `<${tag} ${open ? `href="#case/${c.n}"` : `title="Close case ${p2(c.n - 1)} to unseal this one"`} class="folder ${done ? "done" : open ? "open" : "sealed"} ${cur ? "cur" : ""}">
          <span class="ftab">No. ${p2(c.n)}</span><i class="em">${c.emoji}</i><h3>${esc(c.title)}</h3><p class="topic">${esc(c.tag)}</p>
          ${done ? `<span class="stamp red">Solved</span>` : open ? `<span class="stamp green">${prog ? "Active" : "Open"}</span>` : `<span class="tape">SEALED</span>`}
          <div class="foot"><span class="pay">${money(c.pay)}</span>${open ? `<span class="go">${done ? "Replay ›" : prog ? "Continue ›" : "Open ›"}</span>` : `<span class="lk">🔒</span>`}</div>
        </${tag}>`; }).join("")}</div>
    </div>
  </section>`;
}

/* ---------- case ---------- */
let C, R;
function runOf(n) {
  if (!S.run[n]) S.run[n] = { step: 0, max: 0, pins: [], net: [], log: [], hist: [], url: "", said: {}, hints: 0, out: {}, crack: {}, rep: { title: "", asset: "", sev: "", steps: [] }, patch: {}, devTab: "src", sel: -1, site: {}, msgs: [], ck: -1 };
  return S.run[n];
}
function openCase(n) { C = G["case" + n]; R = runOf(n); renderCase(); }
function setStep(i) { R.step = i; R.max = Math.max(R.max, i); save(); renderCase(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function renderCase() {
  const M = meta(C.n); setSub(true);
  app.innerHTML = `
  <section class="case">
    <div class="bar2">
      <div class="t"><div class="no">Case No. ${p2(C.n)} · ${esc(M.tag)}</div><h1>${esc(M.title)}</h1></div>
      <nav class="tabs">${STEPS.map(([k, l], i) => `<button data-step="${i}" class="tab ${i === R.step ? "on" : ""} ${i <= R.max && i !== R.step ? "done" : ""}" ${i > R.max ? "disabled" : ""}>${l}</button>`).join("")}</nav>
      <div class="bounty">${money(M.pay)}</div>
    </div>
    <div id="stepBody" class="sbody"></div>
  </section>`;
  $$(".tabs button").forEach((b) => b.addEventListener("click", () => setStep(+b.dataset.step)));
  ({ brief, inv, crack, report, patch, pay })[STEPS[R.step][0]]($("#stepBody"));
}

/* ---------- 1. brief: open dossier ---------- */
function brief(box) {
  const L = C.letter, M = meta(C.n);
  box.innerHTML = `
  <div class="dossier">
    <div class="page pl"><span class="clip"></span>
      <div class="lh"><span class="lg"><i>${G.company.emoji}</i>${esc(G.company.name)}</span><small>Bug bounty brief · No. ${p2(C.n)}</small></div>
      <div class="letter">
        <div class="subj">RE: ${esc(L.subject || "Bug bounty engagement letter")}<br>FROM: ${esc(L.from)}</div>
        ${L.body.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      <div class="scope">
        <div class="sin"><h4>✓ In scope</h4><ul>${L.inScope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
        <div class="sout"><h4>✗ Out of scope</h4><ul>${L.outScope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      </div>
      ${L.note ? `<p class="lnote">📎 ${esc(L.note)}</p>` : ""}
      <div class="reward"><b>${money(M.pay)}</b><span>for a valid report. Paid in dollars, not croissants (we checked).</span></div>
      <div class="sigrow"><div class="sigby">${esc(L.sign || "Mara")}</div><span class="stamp red conf">Confidential</span></div>
    </div>
    <div class="page pr">
      <h3>BEFORE YOU SIGN</h3>
      <div class="jsay"><b>Juno 🦉:</b>${C.intro.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
      ${C.quiz.map((q, i) => `<div class="qq card" data-q="${i}"><div class="n">QUESTION ${i + 1}</div><p class="q">${esc(q.q)}</p><div class="qo">${q.opts.map(([v, l]) => `<button data-v="${v}"><i></i><span>${esc(l)}</span></button>`).join("")}</div><small class="qf"></small></div>`).join("")}
      <div class="signrow"><div class="sline"><span id="sname"></span><small>Your signature</small></div><button class="btn stampbtn" id="accept" disabled>✍️ Sign and take the case</button></div>
    </div>
  </div>`;
  const got = {};
  const signed = () => { $("#sname").textContent = "Night Owl ✓"; };
  $$(".qq").forEach((qe) => $$("button", qe).forEach((b) => b.addEventListener("click", () => {
    const q = C.quiz[+qe.dataset.q], ok = b.dataset.v === q.answer;
    $$("button", qe).forEach((x) => x.classList.remove("good", "bad")); b.classList.add(ok ? "good" : "bad");
    $(".qf", qe).textContent = (ok ? "✓ " : "✗ ") + q.why[ok ? 1 : 0]; got[qe.dataset.q] = ok;
    const all = C.quiz.every((_, i) => got[i]);
    $("#accept").disabled = !all; if (all) signed(); else $("#sname").textContent = "";
  })));
  if (R.max > 0) { $("#accept").disabled = false; $("#accept").textContent = "🔍 Back to the investigation"; signed(); }
  $("#accept").addEventListener("click", () => setStep(Math.max(1, Math.min(R.max, 1))));
}

/* ---------- 2. investigate ---------- */
function inv(box) {
  box.innerHTML = `
  <div class="inv">
    <div class="win ${R.devHide ? "min" : ""}" id="win">
      <div class="chrome">
        <div class="dots"><i></i><i></i><i></i></div>
        <button class="bb" id="bBack" title="Back">←</button><button class="bb" id="bRel" title="Reload">↻</button>
        <form class="addr" id="addr"><span class="lock">🔒</span><input id="url" spellcheck="false" autocomplete="off" aria-label="Address"></form>
        <button class="bb go" form="addr" title="Go">Go</button>
        <button class="insp" id="dtToggle" title="Show or hide DevTools">🔍 Inspect</button>
      </div>
      <div class="bview" id="bview"></div>
      <div class="bstatus" id="bstatus" hidden></div>
      <div class="drawer">
        <div class="dtabs">${[["src", "Source"], ["net", "Network"], ["con", "Console"], ["sto", "Storage"]].map(([k, l]) => `<button data-t="${k}" class="${R.devTab === k ? "on" : ""}">${l}${k === "net" ? ` <b id="netN">0</b>` : ""}</button>`).join("")}<button class="dhide" id="dtHide">${R.devHide ? "⌃ show DevTools" : "⌄ hide DevTools"}</button></div>
        <div class="dbody" id="dbody"></div>
      </div>
    </div>
    <aside class="rail">
      <div class="radio">
        <div class="rh"><i></i>CREW RADIO<span>ch. 7</span></div>
        <div class="msgs" id="msgs"></div>
        <button class="hint" id="hint"><span>💡 <b>Ask Juno for a hint</b></span><span>costs 10 rep</span></button>
      </div>
      <div class="bag">
        <div class="bh"><b>EVIDENCE BAG</b><small id="pinCount"></small></div>
        <div class="tags" id="chips"></div>
        <div class="go"><button class="btn" id="toBoard">🧩 Take it to the board</button><p>Got enough crumbs? Crack the case on the corkboard.</p></div>
      </div>
    </aside>
  </div>`;
  const setDev = (hide) => { R.devHide = hide; save(); $("#win").classList.toggle("min", hide); $("#dtHide").textContent = hide ? "⌃ show DevTools" : "⌄ hide DevTools"; };
  $$(".dtabs button[data-t]").forEach((b) => b.addEventListener("click", () => { R.devTab = b.dataset.t; save(); if (R.devHide) setDev(false); $$(".dtabs button[data-t]").forEach((x) => x.classList.toggle("on", x === b)); renderDev(); }));
  $("#dtHide").addEventListener("click", () => setDev(!R.devHide));
  $("#dtToggle").addEventListener("click", () => setDev(!R.devHide));
  $("#addr").addEventListener("submit", (e) => { e.preventDefault(); nav($("#url").value.trim()); });
  $("#bBack").addEventListener("click", () => { if (R.hist.length > 1) { R.hist.pop(); nav(R.hist.pop()); } });
  $("#bRel").addEventListener("click", () => nav(R.url || C.start));
  $("#hint").addEventListener("click", hint);
  const minPins = Math.min(2, C.crack.need.length);
  $("#toBoard").addEventListener("click", () => { if (R.pins.length < minPins) return toast(`📌 Bag at least ${minPins} clues first`); setStep(2); });
  /* a real browser shows where a link goes before you click it */
  const st = $("#bstatus");
  $("#bview").addEventListener("mouseover", (e) => { const a = e.target.closest("[data-href]"); if (a) { st.textContent = a.dataset.href; st.hidden = false; } else st.hidden = true; });
  $("#bview").addEventListener("mouseleave", () => (st.hidden = true));
  box.addEventListener("click", (e) => {
    const a = e.target.closest("[data-href]"); if (a) { e.preventDefault(); st.hidden = true; nav(a.dataset.href); return; }
    const p = e.target.closest(".pin"); if (p) { pin(p.dataset.clue); return; }
    const ab = e.target.closest("button[data-act]"); if (ab && !ab.form) { e.preventDefault(); act(ab.dataset.act, { ...ab.dataset }); return; }
    const row = e.target.closest(".nrow"); if (row) { R.sel = +row.dataset.i === R.sel ? -1 : +row.dataset.i; save(); renderDev(); return; }
    const ck = e.target.closest(".ckdec"); if (ck) { R.ck = +ck.dataset.i === R.ck ? -1 : +ck.dataset.i; save(); renderDev(); return; }
    const x = e.target.closest(".tag .x"); if (x) { R.pins = R.pins.filter((c) => c !== x.dataset.clue); save(); renderTray(); refreshPins(); }
  });
  box.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-act]"); if (!f) return;
    e.preventDefault(); act(f.dataset.act, Object.fromEntries(new FormData(f).entries()));
  });
  renderMsgs();
  if (!R.said.start) say("start");
  nav(R.url || C.start);
  renderTray();
}
function oos(host, why) {
  modal(`<div class="oos"><i>⛔</i><h2>Out of scope</h2><p><code>${esc(host)}</code> ${esc(why)}</p><p class="small">A real program would close your report and some would ban you. Here it costs reputation.</p><button class="btn" data-close>Got it, staying in scope</button></div>`, "red");
  if (!R.out[host]) { R.out[host] = 1; loseRep(15, "out of scope"); }
  say("out", true);
}
function rickroll() {
  modal(`<div class="roll"><div class="dance">🕺🥖</div><h2>You just got bread-rolled</h2><p>That "secret sourdough recipe" went to <code>youtu.be/dQw4w9WgXcQ</code>, the most famous prank link on the internet. The real address was in the status bar the whole time.</p><p class="small">Hunters and attackers both know this one: read where a link really goes before you click it. Phishing works the same way, it's just less catchy.</p><button class="btn" data-close>Never gonna click blind again</button></div>`);
  if (R && !R.said.roll) { R.said.roll = 1; R.msgs.push("🎵 Did you just get bread-rolled? Hover first, read the address in the bottom corner, then click. Every time."); save(); renderMsgs(true); }
}
function nav(raw) {
  if (!raw) return;
  if (/dQw4w9WgXcQ/.test(raw)) return rickroll();
  const p = C.site.page(raw, R.site);
  if (p.kind === "bad") return toast("🤔 That doesn't look like a web address");
  if (p.kind === "out") return oos(p.host, p.why);
  if (p.kind === "nohost") { R.url = p.url; showPage({ url: p.url, html: `<div class="lf-404"><h2>🌐 Can't reach ${esc(p.host)}</h2><p>That site isn't part of this case. Stick to the hosts in the letter.</p></div>`, src: [], net: [], log: [] }); return; }
  R.url = p.url; if (R.hist[R.hist.length - 1] !== p.url) R.hist.push(p.url); if (R.hist.length > 30) R.hist.shift();
  (p.net || []).forEach((n) => R.net.push(n));
  if (R.net.length > 80) R.net.splice(0, R.net.length - 80);
  R.log = (p.log || []).slice(); R.sel = -1; R.ck = -1;
  save(); showPage(p);
  [].concat(p.say || []).forEach((k) => say(k));
}
function act(name, data) {
  const r = C.site.act ? C.site.act(name, data, R.site) : null; if (!r) return;
  if (r.block) { modal(`<div class="oos"><i>🛑</i><h2>${esc(r.block.title || "Juno grabbed your keyboard")}</h2><p>${esc(r.block.msg)}</p><button class="btn" data-close>Understood</button></div>`, "red"); if (r.block.rep && !R.out["act:" + name + ":" + (r.block.key || "")]) { R.out["act:" + name + ":" + (r.block.key || "")] = 1; loseRep(r.block.rep, "crossed the line"); } return; }
  (r.net || []).forEach((n) => R.net.push(n));
  save();
  if (r.toast) toast(r.toast);
  [].concat(r.say || []).forEach((k) => say(k));
  if (r.go) nav(r.go); else { renderDev(); }
}
let PAGE = null;
function showPage(p) {
  PAGE = p; $("#url").value = p.url;
  $("#bview").innerHTML = `<div class="site ${p.raw ? "raw" : ""}">${p.html}</div>`;
  $("#bview").scrollTop = 0; refreshPins(); renderDev();
}
const lineHTML = (l, i) => {
  const t = typeof l === "string" ? l : l.t, c = typeof l === "object" && l.clue;
  return `<div class="ln"><span class="no">${i + 1}</span><code>${esc(t)}</code><button class="pin" data-clue="${c || "none"}" title="Pin this line">📌</button></div>`;
};
const block = (lines) => `<div class="code">${lines.map(lineHTML).join("")}</div>`;
function renderDev() {
  const b = $("#dbody"); if (!b) return; const t = R.devTab;
  const nn = $("#netN"); if (nn) nn.textContent = R.net.length;
  if (t === "src") b.innerHTML = `<div class="dsub">view-source: ${esc(PAGE ? PAGE.url : "")}</div>${block(PAGE && PAGE.src && PAGE.src.length ? PAGE.src : ["(nothing to show)"])}`;
  if (t === "net") {
    b.innerHTML = `<div class="dsub">${R.net.length} requests <button class="mini" id="nclr">🚫 Clear</button></div><div class="ntbl"><div class="nh"><span>Status</span><span>Name</span><span>Type</span></div>${R.net.map((n, i) => {
      const name = (n.m && n.m !== "GET" ? n.m + " " : "") + n.url.replace(/^https:\/\//, ""); const bad = n.st >= 400;
      return `<div class="nrow ${i === R.sel ? "sel" : ""}" data-i="${i}"><span class="st ${bad ? "bad" : ""}">${n.st}</span><span class="nm">${esc(name)}</span><span class="ty">${n.type}</span></div>${i === R.sel ? netDetail(n) : ""}`; }).join("") || `<p class="empty">No requests yet.</p>`}</div>`;
    const c = $("#nclr"); if (c) c.addEventListener("click", (e) => { e.stopPropagation(); R.net = []; R.sel = -1; save(); renderDev(); });
  }
  if (t === "con") b.innerHTML = `<div class="dsub">Console · messages from this page</div>${R.log.length ? `<div class="code con">${R.log.map((l) => `<div class="ln"><span class="no">›</span><code>${esc(l.t || l)}</code><button class="pin" data-clue="${l.clue || "none"}" title="Pin this line">📌</button></div>`).join("")}</div>` : `<p class="empty">Nothing logged. Quiet as a bakery at noon.</p>`}`;
  if (t === "sto") {
    const cks = (PAGE && PAGE.cookies) || [];
    b.innerHTML = `<div class="dsub">Cookies for this site (the digital kind, sadly)</div><div class="ckl">${cks.map((c, i) => {
      const o = Array.isArray(c) ? { n: c[0], v: c[1], d: c[2], f: c[3] } : c;
      let dec = ""; if (o.dec && i === R.ck) { let txt; try { txt = decodeURIComponent(escape(atob(o.v))); } catch { txt = "(not base64)"; } dec = `<div class="ckd"><small>🔓 Decoded (base64 is not encryption, anyone can do this)</small>${block(txt.split("\n").map((t) => (o.decClue ? { t, clue: o.decClue } : t)))}</div>`; }
      return `<div class="ck"><div class="ckr"><b>${esc(o.n)}</b><code class="ckv">${esc(o.v)}</code><span class="ckf">${esc(o.f || "")}</span><button class="pin" data-clue="${o.clue || "none"}">📌</button>${o.dec ? `<button class="mini ckdec" data-i="${i}">🔓 Decode</button>` : ""}</div>${dec}</div>`; }).join("") || `<p class="empty">No cookies.</p>`}</div><p class="small">Flags matter: <b>HttpOnly</b> keeps scripts away from a cookie, <b>Secure</b> keeps it on HTTPS.</p>`;
  }
  refreshPins();
}
function netDetail(n) {
  const kv = (label, lines) => lines && lines.length ? `<div class="kv"><b>${label}</b></div>${block(lines)}` : "";
  return `<div class="ndet"><div class="kv"><b>Request</b><code>${n.m || "GET"} ${esc(n.url)}</code></div><div class="kv"><b>Status</b><code>${n.st}</code><button class="pin" data-clue="${n.clue || "none"}">📌 Pin</button></div>${kv("Request headers", n.reqH)}${kv("Request body", n.req)}${kv("Response headers", n.res)}${kv("Response", n.body)}</div>`;
}
const MEH = ["🍞 Nothing worth bagging. That line is just filler, like the bread in a sandwich", "🧐 Looks normal to me. Keep following the crumbs", "🥯 Plain as a bagel. Keep looking", "😴 That's just a regular part of the site"];
function refreshPins() { $$(".pin").forEach((p) => { const on = p.dataset.clue !== "none" && R.pins.includes(p.dataset.clue); p.classList.toggle("on", on); if (p.textContent.length > 2) p.textContent = on ? "📌 Bagged" : "📌 Pin"; }); }
function pin(id) {
  if (id === "none") return toast(MEH[(pin.k = ((pin.k || 0) + 1) % MEH.length)]);
  if (R.pins.includes(id)) return toast("Already in your evidence bag");
  R.pins.push(id); save(); renderTray(); refreshPins();
  const c = C.clues[id]; toast(`📌 Exhibit ${LETTERS[R.pins.length - 1]}: ${c.label}`);
  say(id);
  if (C.crack.need.every((k) => R.pins.includes(k))) setTimeout(() => say("ready"), 900);
}
function renderTray() {
  $("#pinCount").textContent = R.pins.length ? R.pins.length + " bagged" : "empty";
  $("#chips").innerHTML = R.pins.map((id, i) => { const c = C.clues[id]; return `<div class="tag"><small>EXHIBIT ${LETTERS[i]}</small><span>${c.icon} ${esc(c.label)}</span><button class="x" data-clue="${id}" title="Take it out of the bag">✕</button></div>`; }).join("")
    + `<div class="tag empty"><small>EXHIBIT ${LETTERS[R.pins.length] || "?"}</small><span>${R.pins.length ? "Keep digging. Hover a line and hit 📌" : "Hover any line in the page or DevTools and hit 📌 to bag it"}</span></div>`;
}
function say(key, again) {
  if (R.said[key] && !again) return; if (R.said[key] && again && key !== "out") return;
  R.said[key] = 1; const t = C.chat[key]; if (!t) return;
  R.msgs.push(t); save(); renderMsgs(true);
}
function renderMsgs(anim) {
  const m = $("#msgs"); if (!m) return;
  m.innerHTML = R.msgs.map((t, i, a) => `<div class="msg ${i === a.length - 1 ? "last" : ""} ${anim && i === a.length - 1 ? "new" : ""}"><span class="ava">🦉</span><p>${esc(t)}</p></div>`).join("");
  m.scrollTop = m.scrollHeight;
}
function hint() {
  if (R.hints >= C.hints.length) return toast("That's every hint. You've got this. 🦉");
  const t = C.hints[R.hints]; R.hints++; loseRep(10, "hint used");
  R.msgs.push("💡 " + t); save(); renderMsgs(true);
}

/* ---------- 3. board: the corkboard ---------- */
const SLOTS = [["l", "t"], ["r", "t"], ["l", "b"], ["r", "b"], ["l", "m"], ["r", "m"], ["m", "t"], ["m", "b"]];
const TILT = [-4, 3, 3, -3, -2, 2, -1, 1.5];
const slotCss = (i) => {
  const [x, y] = SLOTS[i % SLOTS.length], k = Math.floor(i / SLOTS.length) * 22;
  const left = x === "l" ? "3%" : x === "r" ? "calc(97% - var(--pw))" : "calc(50% - var(--pw) / 2)";
  const top = y === "t" ? "3%" : y === "b" ? "calc(97% - var(--ph))" : "calc(50% - var(--ph) / 2)";
  return `left:calc(${left} + ${k}px);top:calc(${top} + ${k}px);transform:rotate(${TILT[i % TILT.length]}deg)`;
};
function drawStrings() {
  const cork = $("#cork"), svg = $("#str"); if (!cork || !svg) return;
  const cr = cork.getBoundingClientRect(); svg.setAttribute("viewBox", `0 0 ${cr.width} ${cr.height}`);
  const pols = $$(".pol", cork);
  if (!pols.length || getComputedStyle(pols[0]).position !== "absolute") { svg.innerHTML = ""; return; }
  const ccr = $("#ccard").getBoundingClientRect();
  const L = ccr.left - cr.left, T = ccr.top - cr.top, Rr = L + ccr.width, B = T + ccr.height, ccx = L + ccr.width / 2;
  const pinAt = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="url(#pg)" stroke="rgba(0,0,0,.25)"/>`;
  let lines = "", pins = "";
  pols.forEach((p) => {
    const r = p.getBoundingClientRect(), px = r.left - cr.left, py = r.top - cr.top, cx = px + r.width / 2;
    let ax, ay;
    if (Math.abs(cx - ccx) < 60) { ax = cx; ay = py < T ? py + r.height - 12 : py + 12; }
    else if (cx < ccx) { ax = px + r.width - 16; ay = py + 14; }
    else { ax = px + 16; ay = py + 14; }
    if (p.classList.contains("on")) {
      const tx = Math.min(Math.max(ax, L + 18), Rr - 18), ty = Math.min(Math.max(ay, T + 14), B - 14);
      lines += `<path class="s" d="M${ax.toFixed(1)} ${ay.toFixed(1)} Q${((ax + tx) / 2).toFixed(1)} ${((ay + ty) / 2 + 28).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}"/>`;
      pins += pinAt(tx, ty);
    }
    pins += pinAt(ax, ay);
  });
  svg.innerHTML = `<defs><radialGradient id="pg" cx="35%" cy="30%"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".45" stop-color="#d32f2f"/><stop offset="1" stop-color="#7a1414"/></radialGradient></defs>${lines}${pins}`;
}
function crack(box) {
  const K = C.crack, saved = R.crack;
  const radios = (q, name, n) => `<div class="ic"><div class="n">QUESTION ${n}</div><p class="q">${esc(q.q)}</p>${q.opts.map(([v, l]) => `<label class="opt"><input type="radio" name="${name}" value="${v}" ${saved[name] === v ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>`;
  const sel = saved.q2 || [];
  box.innerHTML = `
  <div class="board">
    <div class="cork" id="cork">
      <svg class="str" id="str"></svg>
      ${R.pins.map((id, i) => { const c = C.clues[id]; return `<button class="pol ${sel.includes(id) ? "on" : ""}" data-id="${id}" style="${slotCss(i)}" title="Click to string it up"><span class="ph">${c.icon}</span><span class="cap">${esc(c.label)}</span><span class="ex">${LETTERS[i]}</span></button>`; }).join("")}
      <div class="center" id="ccard"><h3>WHAT'S THE BUG?</h3><p id="cguess"></p><small>Click a photo to string it up 🧵</small></div>
      ${R.pins.length ? "" : `<p class="empty">No evidence yet. Go back and investigate.</p>`}
    </div>
    <aside class="side">
      ${radios(K.q1, "q1", 1)}
      <div class="ic"><div class="n">QUESTION 2</div><p class="q">Which evidence proves it? String up your strongest.</p>${R.pins.map((id, i) => `<label class="opt"><input type="checkbox" name="q2" value="${id}" ${sel.includes(id) ? "checked" : ""}><span><span class="ltr">${LETTERS[i]}</span> ${esc(C.clues[id].label)}</span></label>`).join("") || `<p class="empty">Bag some clues first.</p>`}</div>
      ${radios(K.q3, "q3", 3)}
      <div class="verdict" id="verdict" hidden></div>
      <div class="call"><button class="btn stampbtn" id="call">🔨 Make the call</button><button class="btn btn-ghost" id="backInv">‹ Investigate more</button><small>Wrong call costs 5 rep. No pressure. (Some pressure.)</small></div>
    </aside>
  </div>`;
  const guess = () => { const v = ($("input[name=q1]:checked") || {}).value, o = K.q1.opts.find((x) => x[0] === v), g = $("#cguess"); g.textContent = o ? o[1] : "Pick an answer in question 1, detective"; g.classList.toggle("dim", !o); };
  const sync = () => { $$(".pol").forEach((p) => p.classList.toggle("on", !!$(`input[name=q2][value="${p.dataset.id}"]`).checked)); drawStrings(); };
  const keep = () => { R.crack = { q1: ($("input[name=q1]:checked") || {}).value, q2: $$("input[name=q2]:checked").map((x) => x.value), q3: ($("input[name=q3]:checked") || {}).value }; save(); };
  box.addEventListener("change", keep);
  guess();
  $$("input[name=q1]").forEach((i) => i.addEventListener("change", guess));
  $$("input[name=q2]").forEach((i) => i.addEventListener("change", sync));
  $$(".pol").forEach((p) => p.addEventListener("click", () => { const i = $(`input[name=q2][value="${p.dataset.id}"]`); i.checked = !i.checked; sync(); keep(); }));
  requestAnimationFrame(drawStrings);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawStrings);
  $("#backInv").addEventListener("click", () => setStep(1));
  $("#call").addEventListener("click", () => {
    const q1 = ($("input[name=q1]:checked") || {}).value, q3 = ($("input[name=q3]:checked") || {}).value;
    const q2 = $$("input[name=q2]:checked").map((x) => x.value);
    R.crack = { q1, q2, q3 }; save();
    if (!q1 || !q3) return toast("Answer all three first 🕵️");
    const out = [];
    if (q1 !== K.q1.answer) out.push(K.q1.miss[q1] || "Not quite. Look at what your evidence actually shows.");
    const missing = K.need.filter((k) => !q2.includes(k)), unpinned = missing.filter((k) => !R.pins.includes(k)), decoys = q2.filter((k) => !C.clues[k].real);
    if (unpinned.length) out.push("You're missing a key piece of proof. There's more to find on the site, so go back and keep digging.");
    else if (missing.length) out.push(`You bagged it but didn't string it up: ${missing.map((k) => C.clues[k].label).join(", ")}. That's your strongest proof.`);
    decoys.forEach((k) => out.push(`A triager would push back on "${C.clues[k].label}": ${C.clues[k].why}`));
    if (q3 !== K.q3.answer) out.push(K.q3.miss[q3] || "Think about what an attacker could actually do with this.");
    const v = $("#verdict"); v.hidden = false;
    if (out.length) { v.className = "verdict bad"; v.innerHTML = `<b>🦉 Juno: not quite.</b><ul>${out.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`; loseRep(5, "wrong call"); }
    else { v.className = "verdict good"; v.innerHTML = `<b>🦉 Juno: case cracked.</b><p>${esc(K.win)}</p>`; setTimeout(() => setStep(3), 1600); }
  });
}

/* ---------- 4. report ---------- */
function report(box) {
  const P = C.report, r = R.rep, used = r.steps;
  box.innerHTML = `
  <div class="rep">
    <div class="rform">
      <div class="rfh"><b>FILE THE REPORT</b><small>Loafly's triager reads every word. Make it easy to say yes.</small></div>
      <label class="fl"><b>Title</b><input id="rTitle" maxlength="120" placeholder="What's wrong, and where" value="${esc(r.title)}"></label>
      <div class="two">
        <label class="fl"><b>Asset</b><select id="rAsset"><option value="">Pick one</option>${P.assets.map((a) => `<option ${r.asset === a ? "selected" : ""}>${a}</option>`).join("")}</select></label>
        <label class="fl"><b>Severity</b><select id="rSev"><option value="">Pick one</option>${SEVS.map((s) => `<option ${r.sev === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      </div>
      <div class="fl"><b>Steps to reproduce</b><small>Click the steps in the order a triager should follow them. Click a numbered step to take it out.</small>
        <ol class="picked" id="picked">${used.map((id) => `<li data-id="${id}">${esc(P.steps.find((s) => s[0] === id)[1])}</li>`).join("") || `<p class="empty">No steps yet.</p>`}</ol>
        <div class="pool" id="pool">${P.steps.filter(([id]) => !used.includes(id)).map(([id, t]) => `<button data-id="${id}">+ ${esc(t)}</button>`).join("")}</div>
      </div>
      <div class="row"><button class="btn btn-ghost" id="backCrack">‹ Board</button><button class="btn" id="submit">📨 Submit report</button></div>
    </div>
    <div class="rprev" id="rprev"></div>
  </div>`;
  const sync = () => { r.title = $("#rTitle").value; r.asset = $("#rAsset").value; r.sev = $("#rSev").value; save(); preview(); };
  ["rTitle", "rAsset", "rSev"].forEach((id) => $("#" + id).addEventListener("input", sync));
  $("#pool").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; r.steps.push(b.dataset.id); save(); report(box); });
  $("#picked").addEventListener("click", (e) => { const li = e.target.closest("li"); if (!li) return; r.steps = r.steps.filter((x) => x !== li.dataset.id); save(); report(box); });
  $("#backCrack").addEventListener("click", () => setStep(2));
  $("#submit").addEventListener("click", triage);
  preview();
}
function preview() {
  const P = C.report, r = R.rep, K = C.crack;
  const imp = (K.q3.opts.find((o) => o[0] === R.crack.q3) || [, ""])[1];
  $("#rprev").innerHTML = `<div class="paper"><span class="stamp red draft">Draft</span><div class="ptag">BUG REPORT · CASE No. ${p2(C.n)}</div>
    <h3>${esc(r.title || "Untitled report")}</h3>
    <div class="meta"><span>🎯 ${esc(r.asset || "no asset")}</span><span class="sev s-${(r.sev || "none").toLowerCase()}">${esc(r.sev || "no severity")}</span><span>🐞 ${esc(P.bug)}</span></div>
    <h4>Summary</h4><p>${esc(r.title ? r.title + "." : "Write a title and it shows up here.")}</p>
    <h4>Steps to reproduce</h4><ol>${r.steps.map((id) => `<li>${esc(P.steps.find((s) => s[0] === id)[1])}</li>`).join("") || "<li class='dim'>Pick your steps</li>"}</ol>
    <h4>Evidence</h4><ul>${(R.crack.q2 || []).map((id) => `<li>${C.clues[id].icon} ${esc(C.clues[id].label)}</li>`).join("")}</ul>
    <h4>Impact</h4><p>${esc(imp)}</p>
    <h4>Suggested fix</h4><p class="dim">${esc(P.fix)}</p></div>`;
}
function triage() {
  const P = C.report, r = R.rep, out = [];
  const okAssets = [].concat(P.asset);
  if ((r.title || "").trim().length < 12) out.push(`Give it a clear title that says what's wrong and where, like "${P.titleEx}".`);
  if (P.oosAssets && P.oosAssets[r.asset]) out.push(P.oosAssets[r.asset]);
  else if (!okAssets.includes(r.asset)) out.push(P.assetMiss || "Pick the asset where you saw the problem.");
  if (!r.sev) out.push("Pick a severity.");
  else if (!P.sev.ok.includes(r.sev)) out.push(SEVS.indexOf(r.sev) > SEVS.indexOf(P.sev.ok[P.sev.ok.length - 1]) ? `${r.sev} is overstated. ${P.sev.why}` : `${r.sev} undersells it. ${P.sev.why}`);
  Object.entries(P.decoys).forEach(([id, msg]) => { if (r.steps.includes(id)) out.push(msg); });
  const real = r.steps.filter((s) => s[0] === "s");
  if (real.join() !== P.order.join()) out.push("The triager couldn't reproduce it from your steps. List every step, in order, from a fresh browser.");
  modal(`<div class="tri"><div class="trih"><span class="ava">🧑‍💼</span><div><b>Loafly triage</b><small>reading your report, sipping coffee</small></div></div><div class="typing" id="typing"><i></i><i></i><i></i></div><div id="triRes"></div></div>`);
  setTimeout(() => {
    $("#typing").remove();
    if (out.length) $("#triRes").innerHTML = `<p class="state bad">🟡 Needs more info</p><ul>${out.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><button class="btn" data-close>Fix my report</button>`;
    else {
      $("#triRes").innerHTML = `<p class="state good">✅ Triaged · ${esc(r.sev)}</p><p>"${esc(P.triaged || "Thanks, reproduced on the first try. Before we pay, our dev asks: can you suggest the exact fix?")}" 🛠️</p><button class="btn" id="toPatch">Help them patch it</button>`;
      $("#toPatch").addEventListener("click", () => { closeModal(); setStep(4); });
    }
  }, 1700);
}

/* ---------- 5. patch ---------- */
function patch(box) {
  const P = C.patch; const edits = P.lines.filter((l) => l.id);
  box.innerHTML = `
  <div class="patch">
    <div class="editor">
      <div class="etab">${esc(P.file)} <small>${esc(P.sub || "Loafly's code, simplified")}</small></div>
      <div class="ecode" id="ecode"></div>
      <p class="small">Click a dashed line to try a different version of it. ${edits.length} lines need the right fix.</p>
    </div>
    <div class="replay">
      <b>🔁 RE-TEST LOG</b>
      <div id="checks" class="checks"><p class="empty">Run the re-test when you're happy with your changes. Measure twice, bake once.</p></div>
      <div class="row"><button class="btn btn-ghost" id="backRep">‹ Report</button><button class="btn" id="run">▶ Run the re-test</button></div>
    </div>
  </div>`;
  const draw = () => {
    $("#ecode").innerHTML = P.lines.map((l, i) => l.id ? `<button class="eline ${R.patch[l.id] ? "changed" : ""}" data-id="${l.id}"><span class="no">${i + 1}</span><code>${esc(l.opts[R.patch[l.id] || 0])}</code><i>⟳</i></button>` : `<div class="eline fixed"><span class="no">${i + 1}</span><code>${esc(l.t)}</code></div>`).join("");
  };
  draw();
  $("#ecode").addEventListener("click", (e) => { const b = e.target.closest("button.eline"); if (!b) return; const l = P.lines.find((x) => x.id === b.dataset.id); R.patch[l.id] = ((R.patch[l.id] || 0) + 1) % l.opts.length; save(); draw(); });
  $("#backRep").addEventListener("click", () => setStep(3));
  $("#run").addEventListener("click", () => {
    const checks = edits.map((l) => { const v = R.patch[l.id] || 0; return { ok: v === l.good, text: v === l.good ? l.pass : (l.fails[v] || l.fails[0]) }; });
    $("#checks").innerHTML = ""; $("#run").disabled = true;
    checks.forEach((c, i) => setTimeout(() => { $("#checks").insertAdjacentHTML("beforeend", `<div class="chk ${c.ok ? "good" : "bad"}"><i>${c.ok ? "✅" : "❌"}</i><span>${esc(c.text)}</span></div>`); }, 380 * (i + 1)));
    setTimeout(() => {
      $("#run").disabled = false;
      if (checks.every((c) => c.ok)) { $("#checks").insertAdjacentHTML("beforeend", `<p class="fixok">🎉 Fix verified. Loafly is shipping your patch.</p>`); setTimeout(() => setStep(5), 1400); }
      else $("#checks").insertAdjacentHTML("beforeend", `<p class="small">Tweak the red ones and run it again.</p>`);
    }, 380 * (checks.length + 1));
  });
}

/* ---------- 6. payout: the check ---------- */
const WORDS = { 50: "Fifty", 75: "Seventy-five", 100: "One hundred", 125: "One hundred twenty-five", 150: "One hundred fifty", 200: "Two hundred" };
const MEMO = ["for services kneaded", "dough, well earned", "a rise in your rep", "you're on a roll", "the yeast we could do", "crumbs, collected", "breaking bread, not prod", "proof of work (the dough kind)", "a toast to clean reports", "best thing since sliced bread"];
function pay(box) {
  const O = C.outro, M = meta(C.n), first = !S.solved[C.n], before = S.earn;
  if (first) { S.solved[C.n] = true; S.earn += M.pay; const r0 = S.rep; S.rep = Math.min(150, S.rep + 10); pay.gain = S.rep - r0; save(); }
  const nx = G.cases[C.n];
  box.innerHTML = `
  <div class="payout">
    <div class="pleft">
      <div class="check">
        <div class="ck-top"><span class="lg"><i>${G.company.emoji}</i>${esc(G.company.name)}</span><small>Bug Bounty Account<br>www.loafly.test</small><div class="no">No. 00${p2(C.n)}<br>${C.n === 10 ? "Launch night" : "Launch week"}</div></div>
        <div class="ck-row"><span class="lab">PAY TO THE<br>ORDER OF</span><span class="ln">The ${esc(G.crew)} (that's you)</span><span class="amt">${money(M.pay)}.00</span></div>
        <div class="ck-row"><span class="ln">${WORDS[M.pay] || money(M.pay)} dollars and no cents</span><span class="lab">DOLLARS</span></div>
        <div class="ck-memo"><span class="lab">MEMO</span><span class="ln">${MEMO[(C.n - 1) % MEMO.length]} 🍞</span><span class="lab">SIGNED</span><span class="ln">${esc(C.letter.sign || "Mara")}</span></div>
        <span class="stamp red paid">Paid</span>
      </div>
      <a class="real" href="${O.real.url}" target="_blank" rel="noopener">🎯 <span><b>Try it for real</b>${esc(O.real.label)}</span><i>↗</i></a>
      ${nx ? `<p class="tease">🔓 Next up: ${esc(O.tease)}</p>` : ""}
      <div class="row">${nx ? `<a class="btn" href="#case/${nx.n}">▶ Case ${p2(nx.n)}: ${esc(nx.title)}</a>` : `<a class="btn btn-y" href="#certificate">👑 Get your certificate</a>`}<a class="btn btn-ghost" href="#home">📁 All cases</a><button class="btn btn-ghost" id="replay">🔁 Replay</button></div>
    </div>
    <div class="pright">
      <div class="vnote"><span class="clip"></span><div class="h">${C.n === 10 ? "THE CREW DID IT" : "CASE CLOSED"} · FROM JUNO</div><p>${esc(O.juno)}</p>
        <small>${first ? (pay.gain ? `⭐ +${pay.gain} rep for a clean report and a working fix.` : "⭐ Your rep is maxed at 150. Clean work all round.") : "Replay done. Bounties only pay once, but the practice counts."}</small></div>
      <div class="bugcard"><div class="bcin"><small>Bug card · Case ${p2(C.n)}</small><i>${O.card.emoji}</i><h3>${esc(O.card.name)}</h3><p>${esc(O.card.line)}</p><div class="bcf"><span>${money(M.pay)}</span><span>${rankOf(S.earn)}</span></div></div></div>
    </div>
  </div>`;
  stats(first ? before : null);
  if (first) setTimeout(confetti, 600);
  $("#replay").addEventListener("click", () => { delete S.run[C.n]; save(); openCase(C.n); });
}

/* ---------- certificate ---------- */
function certificate() {
  setSub(true);
  app.innerHTML = `
  <section class="cert-wrap">
    <div class="cert" id="cert">
      <svg class="cmark"><use href="#dmark"/></svg>
      <p class="kick">CyberFlow Case Files</p>
      <h1>👑 $1,000 Hunter</h1>
      <p>This certifies that</p>
      <input id="cname" class="cname" maxlength="40" placeholder="Type your name" value="${esc(S.name || "")}">
      <p>closed all 10 Loafly cases: recon, access control, cross-site scripting, injection, authentication, server-side requests, CORS, business logic, file uploads and launch night. They read the scope, proved every bug cleanly, wrote reports that got triaged, and shipped the fixes.</p>
      <div class="cbadges">${G.cases.map((c) => `<span title="${esc(c.title)}">${c.emoji}</span>`).join("")}</div>
      <div class="cfoot"><span>⭐ ${S.rep} rep</span><span>🦉 Signed, Juno · Night Owls</span></div>
    </div>
    <div class="row cert-btns"><button class="btn" id="print">🖨️ Print or save as PDF</button><a class="btn btn-ghost" href="#home">📁 All cases</a></div>
  </section>`;
  $("#cname").addEventListener("input", (e) => { S.name = e.target.value; save(); });
  $("#print").addEventListener("click", () => window.print());
}

stats(); route();
})();
