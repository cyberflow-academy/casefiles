/* CyberFlow Case Files: game engine. Static, no libraries, progress in localStorage (cfcase_). */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const G = window.GAME;
const KEY = "cfcase_state";
const fresh = () => ({ earn: 0, rep: 100, solved: {}, run: {}, name: "" });
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const STEPS = [["brief", "📜", "Briefing"], ["inv", "🔍", "Investigate"], ["crack", "🧩", "Crack it"], ["report", "📝", "Report"], ["patch", "🛠️", "Patch"], ["pay", "💰", "Payout"]];
const SEVS = ["Low", "Medium", "High", "Critical"];
const app = $("#app");
const meta = (n) => G.cases[n - 1];
const avail = (n) => !!G["case" + n] && (n === 1 || !!S.solved[n - 1]);

/* ---------- helpers ---------- */
function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600); }
function modal(html, cls = "") { $("#mbox").className = "mbox " + cls; $("#mbox").innerHTML = html; $("#modal").hidden = false; }
function closeModal() { $("#modal").hidden = true; }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
function confetti() {
  const box = document.createElement("div"); box.className = "confetti";
  const cols = ["#e0243a", "#f0b90b", "#3ddc84", "#ffffff", "#ff3a50"];
  for (let i = 0; i < 90; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.animationDuration = 1.8 + Math.random() * 1.4 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
}
const money = (n) => "$" + n.toLocaleString("en-US");
const rankOf = (e) => G.ranks.filter(([m]) => e >= m).pop()[1];
function stats(animateFrom) {
  const set = (v) => { $("#sEarn").textContent = money(v); $("#sBar").style.width = Math.min(100, v / 10) + "%"; };
  if (animateFrom != null && animateFrom !== S.earn) {
    const a = animateFrom, b = S.earn, t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); set(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); $(".stat.money").classList.add("pop"); setTimeout(() => $(".stat.money").classList.remove("pop"), 1400);
  } else set(S.earn);
  $("#sRep").textContent = S.rep; $("#sRank").textContent = rankOf(S.earn);
}
function loseRep(n, why) { S.rep = Math.max(0, S.rep - n); save(); stats(); toast(`⭐ -${n} rep · ${why}`); }

/* ---------- routing ---------- */
function route() {
  const m = location.hash.match(/^#case\/(\d+)/);
  if (m && avail(+m[1])) openCase(+m[1]);
  else if (location.hash === "#certificate" && S.solved[10]) certificate();
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- home ---------- */
function home() {
  const next = G.cases.find((c) => avail(c.n) && !S.solved[c.n]);
  const all = G.cases.every((c) => S.solved[c.n]);
  const cta = all ? `<a class="btn btn-xl" href="#certificate">👑 Your certificate</a>` : `<a class="btn btn-xl" href="#case/${next.n}">${S.run[next.n] ? "▶ Continue" : "🕵️ Open"} case ${next.n}</a>`;
  app.innerHTML = `
  <section class="home">
    <div class="hero">
      <div class="hcopy">
        <p class="kick">🦉 the ${esc(G.crew)} crew</p>
        <h1 class="h1">🕵️ Case <em>Files</em></h1>
        <p class="lead">You just joined a bug bounty crew. Your client is <b>${G.company.emoji} ${esc(G.company.name)}</b>, a bakery startup that launches on Friday. Investigate their site like a detective, pin the evidence, write the report, help them fix it, and get paid. A rival hunter called <b>@${esc(G.rival)}</b> is working the same targets, so don't dawdle.</p>
        <div class="hbtns">${cta}<span class="note">${all ? "all 10 cases closed 🎉" : "10 cases, $1,000 in bounties ↗"}</span></div>
      </div>
      <div class="juno-card">
        <div class="jhead"><span class="ava">🦉</span><div><b>Juno</b><small>your crew lead</small></div></div>
        <p>"Real hunters spend most of their time reading, not attacking. Learn to spot what a site gives away, prove it cleanly, and explain the fix. That's what gets you paid."</p>
        <ul class="how"><li>📜 Read the scope</li><li>🔍 Investigate with DevTools</li><li>🧩 Crack the case on the board</li><li>📝 Write the report</li><li>🛠️ Patch the code</li><li>💰 Get paid</li></ul>
      </div>
    </div>
    <h2 class="h3 sec">📁 The case board</h2>
    <div class="cases">${G.cases.map((c) => {
      const done = S.solved[c.n], open = avail(c.n), prog = S.run[c.n];
      return `<${open ? "a href=\"#case/" + c.n + "\"" : "div"} class="ccard ${done ? "done" : ""} ${open ? "" : "locked"}">
        <div class="cn">Case ${c.n}</div><i class="ce">${c.emoji}</i><h3>${esc(c.title)}</h3><p>${esc(c.tag)}</p>
        <div class="cf"><span class="pay">💰 ${money(c.pay)}</span><span class="cs">${done ? "✅ Solved" : prog ? "🔍 In progress" : open ? "▶ Open" : "🔒 Solve case " + (c.n - 1)}</span></div>
      </${open ? "a" : "div"}>`; }).join("")}</div>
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
  const M = meta(C.n);
  app.innerHTML = `
  <section class="case">
    <div class="chead">
      <a class="back" href="#home">‹ Case board</a>
      <div class="ctitle"><small>Case ${C.n} · ${esc(M.tag)}</small><h1>${M.emoji} ${esc(M.title)}</h1></div>
      <div class="cpay">💰 ${money(M.pay)}</div>
    </div>
    <ol class="steps">${STEPS.map(([k, e, l], i) => `<li><button data-step="${i}" class="${i === R.step ? "on" : ""} ${i <= R.max && i !== R.step ? "ok" : ""}" ${i > R.max ? "disabled" : ""}><i>${e}</i><span>${l}</span></button></li>`).join("")}</ol>
    <div id="stepBody"></div>
  </section>`;
  $$(".steps button").forEach((b) => b.addEventListener("click", () => setStep(+b.dataset.step)));
  ({ brief, inv, crack, report, patch, pay })[STEPS[R.step][0]]($("#stepBody"));
}

/* ---------- 1. briefing ---------- */
function brief(box) {
  const L = C.letter, M = meta(C.n);
  box.innerHTML = `
  <div class="brief">
    <div class="letter">
      <div class="lhead"><b>📨 ${esc(L.subject || "Bug bounty engagement letter")}</b><small>From ${esc(L.from)}</small></div>
      ${L.body.map((p) => `<p>${esc(p)}</p>`).join("")}
      <div class="scope">
        <div class="sin"><b>✅ In scope</b><ul>${L.inScope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
        <div class="sout"><b>⛔ Out of scope</b><ul>${L.outScope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      </div>
      ${L.note ? `<p class="lnote">📎 ${esc(L.note)}</p>` : ""}
      <div class="lbounty">🎯 Bounty for this ticket: <b>${money(M.pay)}</b></div>
      <div class="sign">${esc(L.sign || "Mara")} ✍️</div>
    </div>
    <div class="bside">
      <div class="juno"><span class="ava">🦉</span><div>${C.intro.map((t) => `<p>${esc(t)}</p>`).join("")}</div></div>
      <div class="quiz">
        <b>✋ Quick check before you sign</b>
        ${C.quiz.map((q, i) => `<div class="qq" data-q="${i}"><p>${esc(q.q)}</p><div class="qo">${q.opts.map(([v, l]) => `<button data-v="${v}">${esc(l)}</button>`).join("")}</div><small class="qf"></small></div>`).join("")}
        <button class="btn" id="accept" disabled>🖋️ Accept the case</button>
      </div>
    </div>
  </div>`;
  const got = {};
  $$(".qq").forEach((qe) => $$("button", qe).forEach((b) => b.addEventListener("click", () => {
    const q = C.quiz[+qe.dataset.q], ok = b.dataset.v === q.answer;
    $$("button", qe).forEach((x) => x.classList.remove("good", "bad")); b.classList.add(ok ? "good" : "bad");
    $(".qf", qe).textContent = (ok ? "✅ " : "❌ ") + q.why[ok ? 1 : 0]; got[qe.dataset.q] = ok;
    $("#accept").disabled = !C.quiz.every((_, i) => got[i]);
  })));
  if (R.max > 0) { $("#accept").disabled = false; $("#accept").textContent = "🔍 Back to the investigation"; }
  $("#accept").addEventListener("click", () => setStep(Math.max(1, Math.min(R.max, 1))));
}

/* ---------- 2. investigate ---------- */
function inv(box) {
  box.innerHTML = `
  <div class="inv">
    <div class="browser">
      <div class="bbar">
        <button class="bb" id="bBack" title="Back">←</button><button class="bb" id="bRel" title="Reload">↻</button>
        <form class="addr" id="addr"><span class="lock">🔒</span><input id="url" spellcheck="false" autocomplete="off" aria-label="Address"></form>
        <button class="bb go" form="addr" title="Go">Go</button>
      </div>
      <div class="bview" id="bview"></div>
    </div>
    <div class="dev">
      <div class="dtabs">${[["src", "🧾 Source"], ["net", "📡 Network"], ["con", "🖥️ Console"], ["sto", "🍪 Storage"]].map(([k, l]) => `<button data-t="${k}" class="${R.devTab === k ? "on" : ""}">${l}</button>`).join("")}<span class="dlabel">DevTools</span></div>
      <div class="dbody" id="dbody"></div>
    </div>
  </div>
  <div class="inv2">
    <div class="tray">
      <div class="trh"><b>📌 Evidence</b><span id="pinCount"></span></div>
      <div class="chips" id="chips"></div>
      <button class="btn" id="toBoard">🧩 To the board</button>
    </div>
    <div class="chat">
      <div class="chh"><span class="ava">🦉</span><b>Juno</b><small>crew chat</small><button class="btn btn-sm btn-ghost" id="hint">💡 Hint <small>(-10 ⭐)</small></button></div>
      <div class="msgs" id="msgs"></div>
    </div>
  </div>`;
  $$(".dtabs button").forEach((b) => b.addEventListener("click", () => { R.devTab = b.dataset.t; save(); $$(".dtabs button").forEach((x) => x.classList.toggle("on", x === b)); renderDev(); }));
  $("#addr").addEventListener("submit", (e) => { e.preventDefault(); nav($("#url").value.trim()); });
  $("#bBack").addEventListener("click", () => { if (R.hist.length > 1) { R.hist.pop(); nav(R.hist.pop()); } });
  $("#bRel").addEventListener("click", () => nav(R.url || C.start));
  $("#hint").addEventListener("click", hint);
  const minPins = Math.min(2, C.crack.need.length);
  $("#toBoard").addEventListener("click", () => { if (R.pins.length < minPins) return toast(`📌 Pin at least ${minPins} clues first`); setStep(2); });
  box.addEventListener("click", (e) => {
    const a = e.target.closest("[data-href]"); if (a) { e.preventDefault(); nav(a.dataset.href); return; }
    const p = e.target.closest(".pin"); if (p) { pin(p.dataset.clue); return; }
    const ab = e.target.closest("button[data-act]"); if (ab && !ab.form) { e.preventDefault(); act(ab.dataset.act, { ...ab.dataset }); return; }
    const row = e.target.closest(".nrow"); if (row) { R.sel = +row.dataset.i === R.sel ? -1 : +row.dataset.i; save(); renderDev(); return; }
    const ck = e.target.closest(".ckdec"); if (ck) { R.ck = +ck.dataset.i === R.ck ? -1 : +ck.dataset.i; save(); renderDev(); return; }
    const x = e.target.closest(".chip .x"); if (x) { R.pins = R.pins.filter((c) => c !== x.dataset.clue); save(); renderTray(); refreshPins(); }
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
function nav(raw) {
  if (!raw) return;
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
  if (t === "src") b.innerHTML = `<div class="dsub">view-source: ${esc(PAGE ? PAGE.url : "")}</div>${block(PAGE && PAGE.src && PAGE.src.length ? PAGE.src : ["(nothing to show)"])}`;
  if (t === "net") {
    b.innerHTML = `<div class="dsub">${R.net.length} requests <button class="mini" id="nclr">🚫 Clear</button></div><div class="ntbl"><div class="nh"><span>Status</span><span>Name</span><span>Type</span></div>${R.net.map((n, i) => {
      const name = (n.m && n.m !== "GET" ? n.m + " " : "") + n.url.replace(/^https:\/\//, ""); const bad = n.st >= 400;
      return `<div class="nrow ${i === R.sel ? "sel" : ""}" data-i="${i}"><span class="st ${bad ? "bad" : ""}">${n.st}</span><span class="nm">${esc(name)}</span><span class="ty">${n.type}</span></div>${i === R.sel ? netDetail(n) : ""}`; }).join("") || `<p class="empty">No requests yet.</p>`}</div>`;
    const c = $("#nclr"); if (c) c.addEventListener("click", (e) => { e.stopPropagation(); R.net = []; R.sel = -1; save(); renderDev(); });
  }
  if (t === "con") b.innerHTML = `<div class="dsub">Console · messages from this page</div>${R.log.length ? `<div class="code con">${R.log.map((l) => `<div class="ln"><span class="no">›</span><code>${esc(l.t || l)}</code><button class="pin" data-clue="${l.clue || "none"}" title="Pin this line">📌</button></div>`).join("")}</div>` : `<p class="empty">Nothing logged.</p>`}`;
  if (t === "sto") {
    const cks = (PAGE && PAGE.cookies) || [];
    b.innerHTML = `<div class="dsub">Cookies for this site</div><div class="ckl">${cks.map((c, i) => {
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
const MEH = ["🤷 Nothing worth pinning in that one", "🧐 Looks normal to me. Keep looking", "😴 That's just a regular part of the site"];
function refreshPins() { $$(".pin").forEach((p) => { const on = p.dataset.clue !== "none" && R.pins.includes(p.dataset.clue); p.classList.toggle("on", on); if (p.textContent.length > 2) p.textContent = on ? "📌 Pinned" : "📌 Pin"; }); }
function pin(id) {
  if (id === "none") return toast(MEH[(pin.k = ((pin.k || 0) + 1) % MEH.length)]);
  if (R.pins.includes(id)) return toast("Already on your board");
  R.pins.push(id); save(); renderTray(); refreshPins();
  const c = C.clues[id]; toast(`📌 Pinned: ${c.label}`);
  say(id);
  if (C.crack.need.every((k) => R.pins.includes(k))) setTimeout(() => say("ready"), 900);
}
function renderTray() {
  $("#pinCount").textContent = R.pins.length ? R.pins.length + " pinned" : "nothing yet";
  $("#chips").innerHTML = R.pins.map((id) => { const c = C.clues[id]; return `<span class="chip"><i>${c.icon}</i>${esc(c.label)}<button class="x" data-clue="${id}" title="Unpin">✕</button></span>`; }).join("") || `<p class="empty">Hit 📌 next to anything suspicious in the page, the source, the network, the console or the cookies.</p>`;
}
function say(key, again) {
  if (R.said[key] && !again) return; if (R.said[key] && again && key !== "out") return;
  R.said[key] = 1; const t = C.chat[key]; if (!t) return;
  R.msgs.push(t); save(); renderMsgs(true);
}
function renderMsgs(anim) {
  const m = $("#msgs"); if (!m) return;
  m.innerHTML = R.msgs.map((t, i, a) => `<div class="msg ${anim && i === a.length - 1 ? "new" : ""}">${esc(t)}</div>`).join("");
  m.scrollTop = m.scrollHeight;
}
function hint() {
  if (R.hints >= C.hints.length) return toast("That's every hint. You've got this. 🦉");
  const t = C.hints[R.hints]; R.hints++; loseRep(10, "hint used");
  R.msgs.push("💡 " + t); save(); renderMsgs(true);
}

/* ---------- 3. crack it ---------- */
function crack(box) {
  const K = C.crack, saved = R.crack;
  const radios = (q, name) => `<div class="cq"><b>${esc(q.q)}</b>${q.opts.map(([v, l]) => `<label class="opt"><input type="radio" name="${name}" value="${v}" ${saved[name] === v ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>`;
  box.innerHTML = `
  <div class="board-wrap">
    <div class="cork">
      <div class="corkh">🧩 Your evidence board</div>
      <div class="notes">${R.pins.map((id, i) => { const c = C.clues[id]; return `<div class="pnote" style="--r:${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg"><span class="tack"></span><i>${c.icon}</i><b>${esc(c.label)}</b></div>`; }).join("") || `<p class="empty">No pins yet. Go back and investigate.</p>`}</div>
    </div>
    <div class="cqs">
      ${radios(K.q1, "q1")}
      <div class="cq"><b>Which pins prove it? Tick your strongest evidence.</b>${R.pins.map((id) => `<label class="opt"><input type="checkbox" name="q2" value="${id}" ${(saved.q2 || []).includes(id) ? "checked" : ""}><span>${C.clues[id].icon} ${esc(C.clues[id].label)}</span></label>`).join("") || `<p class="empty">Pin some clues first.</p>`}</div>
      ${radios(K.q3, "q3")}
      <div class="verdict" id="verdict" hidden></div>
      <div class="row"><button class="btn btn-ghost" id="backInv">‹ Investigate more</button><button class="btn" id="call">🔨 Make the call</button></div>
    </div>
  </div>`;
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
    else if (missing.length) out.push(`You pinned it but didn't use it: ${missing.map((k) => C.clues[k].label).join(", ")}. That's your strongest proof.`);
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
  $("#rprev").innerHTML = `<div class="paper"><div class="ptag">REPORT PREVIEW</div>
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
  modal(`<div class="tri"><div class="trih"><span class="ava">🧑‍💼</span><div><b>Loafly triage</b><small>reading your report</small></div></div><div class="typing" id="typing"><i></i><i></i><i></i></div><div id="triRes"></div></div>`);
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
      <div class="etab">🟨 ${esc(P.file)} <small>${esc(P.sub || "Loafly's code, simplified")}</small></div>
      <div class="ecode" id="ecode"></div>
      <p class="small">Click a dashed line to try a different version of it. ${edits.length} lines need the right fix.</p>
    </div>
    <div class="replay">
      <b>🔁 Re-test the site with your fix</b>
      <div id="checks" class="checks"><p class="empty">Run the re-test when you're happy with your changes.</p></div>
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

/* ---------- 6. payout ---------- */
function pay(box) {
  const O = C.outro, M = meta(C.n), first = !S.solved[C.n], before = S.earn;
  if (first) { S.solved[C.n] = true; S.earn += M.pay; const r0 = S.rep; S.rep = Math.min(150, S.rep + 10); pay.gain = S.rep - r0; save(); }
  const nx = G.cases[C.n];
  box.innerHTML = `
  <div class="payout">
    <div class="pcol">
      <p class="kick">${C.n === 10 ? "the crew did it" : "case closed"}</p>
      <h2 class="h2">💰 ${money(M.pay)} <em>bounty paid</em></h2>
      <div class="juno"><span class="ava">🦉</span><div><p>${esc(O.juno)}</p></div></div>
      ${first ? `<p class="small">${pay.gain ? `⭐ +${pay.gain} rep for a clean report and a working fix.` : "⭐ Your rep is maxed at 150. Clean work all round."}</p>` : `<p class="small">Replay done. Bounties only pay once, but the practice counts.</p>`}
      <a class="real" href="${O.real.url}" target="_blank" rel="noopener">🎯 <span><b>Try it for real</b>${esc(O.real.label)}</span><i>↗</i></a>
      ${nx ? `<p class="tease">🔓 Next up: ${esc(O.tease)}</p>` : ""}
      <div class="row">${nx ? `<a class="btn" href="#case/${nx.n}">▶ Case ${nx.n}: ${esc(nx.title)}</a>` : `<a class="btn btn-y" href="#certificate">👑 Get your certificate</a>`}<a class="btn btn-ghost" href="#home">📁 Case board</a><button class="btn btn-ghost" id="replay">🔁 Replay</button></div>
    </div>
    <div class="bugcard"><div class="bcin"><small>Bug card · Case ${C.n}</small><i>${O.card.emoji}</i><h3>${esc(O.card.name)}</h3><p>${esc(O.card.line)}</p><div class="bcf"><span>${money(M.pay)}</span><span>${rankOf(S.earn)}</span></div></div></div>
  </div>`;
  stats(first ? before : null);
  if (first) confetti();
  $("#replay").addEventListener("click", () => { delete S.run[C.n]; save(); openCase(C.n); });
}

/* ---------- certificate ---------- */
function certificate() {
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
    <div class="row cert-btns"><button class="btn" id="print">🖨️ Print or save as PDF</button><a class="btn btn-ghost" href="#home">📁 Case board</a></div>
  </section>`;
  $("#cname").addEventListener("input", (e) => { S.name = e.target.value; save(); });
  $("#print").addEventListener("click", () => window.print());
}

stats(); route();
})();
