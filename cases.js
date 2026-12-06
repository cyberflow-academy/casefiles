/* CyberFlow Case Files: story, shared Loafly site helpers, case 1. Loafly is a made-up company on .test domains. */
window.GAME = {
  crew: "Night Owls",
  rival: "ghostbyte",
  company: { name: "Loafly", emoji: "🥖" },
  ranks: [[0, "🐣 Rookie"], [100, "🔎 Scout"], [250, "🕵️ Hunter"], [450, "🦊 Tracker"], [700, "🦉 Night Owl"], [1000, "👑 $1,000 Hunter"]],
  cases: [
    { n: 1, emoji: "🚪", title: "The Forgotten Door", tag: "Recon and information leaks", pay: 50 },
    { n: 2, emoji: "🧾", title: "Somebody Else's Receipt", tag: "Broken access control", pay: 150 },
    { n: 3, emoji: "🎪", title: "The Prankster's Review", tag: "Cross-site scripting", pay: 75 },
    { n: 4, emoji: "🗄️", title: "The Chatty Database", tag: "Injection", pay: 125 },
    { n: 5, emoji: "🔑", title: "Keys Under the Mat", tag: "Login and tokens", pay: 125 },
    { n: 6, emoji: "🛰️", title: "The Server That Fetched Too Much", tag: "Server-side requests", pay: 100 },
    { n: 7, emoji: "🌐", title: "Everyone's Welcome", tag: "CORS", pay: 75 },
    { n: 8, emoji: "🥐", title: "The One Cent Croissant", tag: "Business logic", pay: 50 },
    { n: 9, emoji: "🖼️", title: "Not Actually a Picture", tag: "File uploads", pay: 50 },
    { n: 10, emoji: "🌙", title: "Launch Night", tag: "The finale", pay: 200 }
  ]
};

/* ---------- shared Loafly site helpers ---------- */
GAME.LF = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const W = "https://www.loafly.test";
  const head = (user) => `<div class="lf-ann">🎉 We open <b>this Friday</b> · first loaf is on us (okay, one catch: it's warm)</div><div class="lf-nav"><a data-href="${W}/" class="lf-logo"><i>🥖</i>Loafly</a><span class="lf-links"><a data-href="${W}/menu">Menu</a><a data-href="${W}/our-story">Our story</a></span><span class="lf-right">${user ? `<a data-href="${W}/account">👤 ${esc(user)}</a>` : `<a data-href="${W}/login">Log in</a>`}<a class="lf-bask" data-href="${W}/checkout">🧺 Basket</a></span></div>`;
  const foot = `<div class="lf-foot"><span>© 2026 Loafly · Baked at 4am by people who should sleep more</span><span><a data-href="https://youtu.be/dQw4w9WgXcQ">🤫 Secret sourdough recipe</a> · Payments by <a data-href="https://pay.loafly.test/">PayNest</a></span></div>`;
  const src = (title, body) => ["<!doctype html>", "<html lang=\"en\">", "<head>", `  <title>${title}</title>`, "  <script src=\"/main.js\" defer></script>", "</head>", "<body>", ...body.map((l) => (typeof l === "string" ? "  " + l : { ...l, t: "  " + l.t })), "</body>", "</html>"];
  const doc = (url, extra = {}) => ({ m: "GET", url, st: 200, type: "document", res: ["content-type: text/html; charset=utf-8"], ...extra });
  const items = { 1: ["🥖", "Classic Baguette", 3.5], 2: ["🥐", "Butter Croissant", 2.8], 3: ["🍞", "Seeded Rye Loaf", 6.2] };
  const SESSION = "lf_session=7c1e0b9a4f; Path=/; HttpOnly; Secure; SameSite=Lax";
  const cookiesIn = [{ n: "lf_session", v: "7c1e0b9a4f…", f: "HttpOnly · Secure · Lax" }, { n: "lf_theme", v: "light", f: "Lax" }];
  const cookiesOut = [{ n: "lf_theme", v: "light", f: "Lax" }];
  function parse(raw) {
    let u; try { u = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw); } catch { return null; }
    let host = u.hostname.toLowerCase(); if (host === "loafly.test") host = "www.loafly.test";
    const path = u.pathname.replace(/\/+$/, "") || "/";
    return { host, path, q: u.searchParams, full: "https://" + host + (path === "/" ? "/" : u.pathname) + u.search };
  }
  /* router({ out:{host:why}, hosts:[...], routes:{ "host/path": (q, st, full) => page } }) */
  function router(cfg) {
    const out = { "pay.loafly.test": "belongs to PayNest, Loafly's payment partner. The engagement letter says hands off.", ...(cfg.out || {}) };
    const hosts = ["www.loafly.test", "api.loafly.test", ...(cfg.hosts || [])];
    return (raw, st) => {
      const p = parse(raw); if (!p) return { kind: "bad" };
      if (out[p.host]) return { kind: "out", host: p.host, why: out[p.host] };
      if (!hosts.includes(p.host)) return { kind: "nohost", host: p.host, url: p.full };
      const fn = cfg.routes[p.host + p.path];
      const page = fn ? fn(p.q, st, p.full) : null;
      if (page) return { url: p.full, ...page };
      return { url: p.full, title: "404", html: `<div class="lf-404"><h2>404 🍞</h2><p>This loaf doesn't exist.</p><a class="lf-btn" data-href="${W}/">Back home</a></div>`, src: ["<h1>404 Not Found</h1>"], net: [{ m: "GET", url: p.full, st: 404, type: "document" }], log: [] };
    };
  }
  return { esc, W, head, foot, src, doc, items, SESSION, cookiesIn, cookiesOut, parse, router };
})();

/* ================= CASE 1 ================= */
GAME.case1 = {
  n: 1,
  start: "https://www.loafly.test/",
  letter: {
    from: "Mara Okafor, CTO at Loafly 🥖",
    body: [
      "Hey Night Owls,",
      "We launch on Friday and I want fresh eyes on our site before the whole city does. You have my written OK to test the assets below, from your own accounts, between now and launch.",
      "Please keep it gentle: no scanners that hammer the servers, no touching other customers' data, and stop as soon as you can prove a problem. Then tell us how to fix it."
    ],
    inScope: ["www.loafly.test (the main site)", "api.loafly.test (our menu API)"],
    outScope: ["pay.loafly.test (run by PayNest, our payment partner)", "Anything that slows the site down"]
  },
  quiz: [
    { q: "Can you poke at pay.loafly.test?", opts: [["yes", "Yes, it's a Loafly link"], ["no", "No, it's out of scope"]], answer: "no", why: ["It's run by PayNest. A link to a site doesn't put it in scope.", "Right. Links don't change who owns a server."] },
    { q: "You find a real problem. What now?", opts: [["deep", "Dig as deep as I can"], ["stop", "Prove it, stop, report it"]], answer: "stop", why: ["Going deeper than needed can hurt real users and break the rules.", "Exactly. Minimum proof, then report."] }
  ],
  intro: [
    "Welcome to the crew. Your first case is a classic: recon.",
    "Before hunters break anything, they read. Open the site, look at the page source, and keep the Network tab open. Pin anything that looks like it shouldn't be public."
  ],
  hints: [
    "Almost every site has a small text file that tells search engines where NOT to look. Ironically, it's a map for us.",
    "Type www.loafly.test/robots.txt in the address bar, then follow what it lists.",
    "The staging notes mention an old item link. Open it and read what the server tells you."
  ],
  clues: {
    robots: { label: "robots.txt hides /staging-notes/", icon: "🤖", real: true, why: "A signpost to a page the devs didn't want indexed." },
    staging: { label: "Public staging notes with internal servers", icon: "📒", real: true, why: "Internal hostnames, the admin panel location and a note that debug mode is still on." },
    trace: { label: "Error page shows a full stack trace", icon: "💥", real: true, why: "File paths, exact framework versions and the internal database host." },
    console: { label: "Console says debug=true in production", icon: "🖥️", real: true, why: "Confirms the site is running in development mode." },
    mapskey: { label: "Maps key in main.js", icon: "🗺️", real: false, why: "It's a publishable key, built to be public. Most programs mark these N/A." },
    favicon: { label: "favicon.ico returns 404", icon: "🫥", real: false, why: "A missing icon is untidy, not a security bug." }
  },
  chat: {
    start: "Start like a pro: open the site, then check the page source and the Network tab in DevTools below. 📌 Pin anything that smells off.",
    robots: "robots.txt isn't a lock, it's a signpost. Where does it point? 👀",
    staging: "Oh no. They left their launch notes public. Read every line, there's a lead in there.",
    trace: "That's a full stack trace on a live site. File paths, versions, the database host. Pin it. 💥",
    console: "debug=true on a launch build. That backs up what the notes said.",
    mapskey: "Careful. That key literally says publishable. Those are made to be public, and triagers close them as N/A.",
    favicon: "A missing favicon? Ha. Not a bug, but I like that you're thorough.",
    out: "Whoa, that's PayNest's server, not Loafly's. Out of scope means hands off, every time. ⛔",
    ready: "That's enough evidence to prove it. Head to the 🧩 board when you're ready."
  },
  crack: {
    q1: { q: "So, detective. What did you find?", opts: [["leak", "Sensitive information disclosure"], ["xss", "Cross-site scripting"], ["bac", "Broken access control"], ["none", "Nothing. It's all public by design."]], answer: "leak", miss: {
      xss: "Nothing here runs code in someone else's browser. Look at what the site is telling you.",
      bac: "You didn't get into anything you weren't allowed in. The site just talks too much.",
      none: "Launch notes, internal servers and a stack trace were never meant to be public." } },
    need: ["staging", "trace"],
    q3: { q: "Why should Loafly care?", opts: [["map", "It hands an attacker a map: internal hostnames, the database server and exact versions to look up known bugs for."], ["ugly", "The error page looks unprofessional for a launch."], ["maps", "Someone could copy the maps key."]], answer: "map", miss: {
      ugly: "True, but triagers pay for security impact, not looks.",
      maps: "That key is publishable. The real problem is what the notes and the error give away." } },
    win: "Information disclosure, proven with the notes and the stack trace. Now write it up so a stranger can reproduce it in two minutes."
  },
  report: {
    bug: "Information disclosure",
    fix: "Turn off debug mode, stop serving the notes, and replace stack traces with a short error message.",
    titleEx: "Staging notes and stack traces leak internal servers on www.loafly.test",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: "www.loafly.test",
    oosAssets: { "pay.loafly.test": "pay.loafly.test is out of scope. That alone gets a report closed." },
    assetMiss: "Pick the asset where you saw the problem. The notes and the error page both live on the main site.",
    sev: { ok: ["Low", "Medium"], why: "A leak like this helps attackers but doesn't do damage by itself, so programs usually rate it Low." },
    steps: [
      ["s1", "Open https://www.loafly.test/robots.txt"],
      ["s2", "Visit /staging-notes/, which robots.txt lists"],
      ["s3", "Open the discontinued item link from the notes: /menu/item?id=48"],
      ["s4", "The server answers with a full stack trace, versions and the database host"],
      ["x1", "Run an automated scanner against pay.loafly.test"],
      ["x2", "Email the on-call address to ask for the admin password"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Step \"scanner against pay.loafly.test\" is out of scope and against the letter.", x2: "Tricking staff into sharing passwords is never in scope here." }
  },
  patch: {
    file: "server.js",
    lines: [
      { t: "const app = express();" },
      { id: "env", opts: ['app.set("env", "development");', 'app.set("env", "production");', '// app.set("env", ...) removed'], good: 1, pass: "Console: no more debug output", fails: { 0: "Console still prints env=development debug=true", 2: "Express falls back to development mode when nothing sets it, so debug is still on" } },
      { id: "notes", opts: ['app.use("/staging-notes", express.static("notes"));', "// staging notes route deleted (notes moved to the private wiki)", 'app.use("/staging-notes", express.static("notes")); // hidden by robots.txt'], good: 1, pass: "/staging-notes/ → 404 Not Found", fails: { 0: "/staging-notes/ still loads the internal launch notes", 2: "robots.txt only asks search engines nicely. The notes still load for anyone with the link" } },
      { t: 'app.get("/menu/item", showItem);' },
      { id: "err", opts: ["app.use((err, req, res, next) => res.status(500).send(err.stack));", 'app.use((err, req, res, next) => { log.error(err); res.status(500).send("Something went wrong. Ref " + req.id); });', "app.use((err, req, res, next) => res.status(500).send(err.stack.slice(0, 200)));"], good: 1, pass: "/menu/item?id=48 → \"Something went wrong. Ref 7f3a\"", fails: { 0: "/menu/item?id=48 still shows the full stack trace and database host", 2: "Cutting the trace short still leaks the file paths at the top" } },
      { t: "app.listen(443);" }
    ]
  },
  outro: {
    juno: "Triaged in 6 minutes. And ghostbyte filed the same bug 10 minutes after you. Duplicate for them, $50 for you. 😎",
    card: { emoji: "📒", name: "Information Disclosure", line: "When a site tells strangers how it's built, every other attack gets easier." },
    real: { label: "Practice information disclosure on PortSwigger's free labs", url: "https://portswigger.net/web-security/information-disclosure" },
    tease: "Mara just opened accounts for beta customers. Somebody's receipts look a little too easy to read. 🧾"
  }
};

GAME.case1.site = (() => {
  const { W, head, foot, src, doc, items, cookiesOut: cookies } = GAME.LF;
  const mainJs = { m: "GET", url: W + "/main.js", st: 200, type: "script", res: ["content-type: application/javascript"], body: [
    "// Loafly web app 0.9.3",
    "const API = \"https://api.loafly.test/v1\";",
    { t: "const MAPS_PUBLIC_KEY = \"pk_maps_live_4f9a2c\"; // publishable key, safe to ship", clue: "mapskey" },
    "fetch(API + \"/menu\").then(r => r.json()).then(showMenu);",
    "console.log(\"[loafly] env=\" + ENV + \" debug=\" + DEBUG + \" build=0.9.3-staging\");"
  ] };
  const base = (url) => [doc(url), mainJs, { m: "GET", url: W + "/favicon.ico", st: 404, type: "image", clue: "favicon", body: ["Not Found"] },
    { m: "GET", url: "https://api.loafly.test/v1/menu", st: 200, type: "fetch", res: ["content-type: application/json", "access-control-allow-origin: https://www.loafly.test"], body: ["[", "  {\"id\":1,\"name\":\"Classic Baguette\",\"price\":3.5},", "  {\"id\":2,\"name\":\"Butter Croissant\",\"price\":2.8},", "  {\"id\":3,\"name\":\"Seeded Rye Loaf\",\"price\":6.2}", "]"] }];
  const log = [{ t: "[loafly] env=development debug=true build=0.9.3-staging", clue: "console" }];
  const trace = (id) => [
    `Error: Item ${id} not found`,
    "    at showItem (/srv/loafly/app/routes/menu.js:41:11)",
    "    at Layer.handle (/srv/loafly/node_modules/express/lib/router/layer.js:95:5)",
    "    at next (/srv/loafly/node_modules/express/lib/router/route.js:137:13)",
    "",
    "express 4.17.1 · node v14.15.0 · env=development",
    "db: postgres://loafly_app@db-internal-01.loafly.lan:5432/loafly_prod"
  ];
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly",
      html: head() + `<div class="lf-hero"><h2>Fresh bread at your door by 7am 🥖</h2><p>Order tonight, wake up to warm bread. Launching Friday in your city.</p><a class="lf-btn" data-href="${W}/menu">See the menu</a></div><div class="lf-row"><div>🚲<b>Bike delivery</b><small>Zero emissions, zero soggy crusts.</small></div><div>⏰<b>Before 7am</b><small>Or your loaf is free.</small></div><div>🌾<b>Local flour</b><small>Milled 30 km away.</small></div></div>` + foot,
      src: src("Loafly · Fresh bread by 7am", ["<nav>🥖 Loafly · Menu · Basket</nav>", "<!-- build 0.9.3 · launch Friday -->", "<section class=\"hero\">", "  <h2>Fresh bread at your door by 7am</h2>", "</section>", "<footer>Payments by <a href=\"https://pay.loafly.test/\">PayNest</a></footer>"]),
      net: base(url), log, cookies }),
    "www.loafly.test/menu": (q, st, url) => ({ title: "Menu",
      html: head() + `<div class="lf-pad"><h2>Tonight's menu</h2><div class="lf-menu">` + Object.entries(items).map(([id, [e, n, p]]) => `<a class="lf-item" data-href="${W}/menu/item?id=${id}"><i>${e}</i><b>${n}</b><span>$${p.toFixed(2)}</span></a>`).join("") + `</div></div>` + foot,
      src: src("Menu · Loafly", ["<h2>Tonight's menu</h2>", "<a href=\"/menu/item?id=1\">Classic Baguette</a>", "<a href=\"/menu/item?id=2\">Butter Croissant</a>", "<a href=\"/menu/item?id=3\">Seeded Rye Loaf</a>"]),
      net: base(url), log, cookies }),
    "www.loafly.test/menu/item": (q, st, url) => {
      const id = q.get("id") || "";
      if (items[id]) { const [e, n, p] = items[id]; return { title: n,
        html: head() + `<div class="lf-pad lf-one"><i>${e}</i><h2>${n}</h2><p class="lf-price">$${p.toFixed(2)}</p><p>Baked at 4am, on your doorstep by 7. 🚲</p><a class="lf-btn" data-href="${W}/checkout">Add to basket</a></div>` + foot,
        src: src(n + " · Loafly", [`<h2>${n}</h2>`, `<p class="price">$${p.toFixed(2)}</p>`]), net: base(url), log, cookies }; }
      const t = trace(String(id).replace(/[^\w-]/g, "").slice(0, 12) || "?");
      return { title: "500", say: "trace",
        html: `<div class="lf-err"><h2>500 Internal Server Error</h2><div class="pinrow"><button class="pin" data-clue="trace">📌 Pin</button></div><pre>${t.map(GAME.LF.esc).join("\n")}</pre></div>`,
        src: t.map((x) => (x ? { t: x, clue: "trace" } : x)),
        net: [{ m: "GET", url, st: 500, type: "document", res: ["content-type: text/plain", "x-powered-by: Express"], body: t, clue: "trace" }], log, cookies };
    },
    "www.loafly.test/robots.txt": (q, st, url) => ({ title: "robots.txt", raw: true, say: "robots",
      html: `<pre class="lf-raw">User-agent: *\nDisallow: /staging-notes/\nDisallow: /checkout/thanks</pre><div class="pinrow"><button class="pin" data-clue="robots">📌 Pin</button></div>`,
      src: ["User-agent: *", { t: "Disallow: /staging-notes/", clue: "robots" }, "Disallow: /checkout/thanks"],
      net: [doc(url, { res: ["content-type: text/plain"], body: ["User-agent: *", "Disallow: /staging-notes/", "Disallow: /checkout/thanks"] })], log: [], cookies }),
    "www.loafly.test/staging-notes": (q, st, url) => ({ title: "staging-notes", say: "staging",
      html: `<div class="lf-notes"><div class="pinrow"><button class="pin" data-clue="staging">📌 Pin</button></div><h2>🗒️ Launch checklist (INTERNAL, do not share)</h2><ul>
        <li>☐ Turn OFF debug mode before Friday <em>(still on!)</em></li>
        <li>☐ Servers: db-internal-01.loafly.lan, cache-02.loafly.lan</li>
        <li>☐ Admin panel lives at admin.loafly.lan (VPN only)</li>
        <li>☐ Old link <a data-href="${W}/menu/item?id=48">/menu/item?id=48</a> (discontinued sourdough), does it still work?</li>
        <li>☑ Move these notes to the wiki <em>(someday)</em></li>
        <li>On-call: dev-team@loafly.test</li></ul></div>`,
      src: ["<h2>Launch checklist (INTERNAL, do not share)</h2>", "<li>Turn OFF debug mode before Friday (still on!)</li>", "<li>Servers: db-internal-01.loafly.lan, cache-02.loafly.lan</li>", "<li>Admin panel lives at admin.loafly.lan (VPN only)</li>", "<li>Old link /menu/item?id=48 (discontinued sourdough)</li>"].map((t) => ({ t, clue: "staging" })),
      net: [doc(url, { res: ["content-type: text/html", "x-powered-by: Express"] })], log, cookies }),
    "www.loafly.test/checkout": (q, st, url) => ({ title: "Basket",
      html: head() + `<div class="lf-pad"><h2>Your basket 🧺</h2><p class="lf-muted">Your basket is empty. Bread is lonely too.</p><a class="lf-btn" data-href="https://pay.loafly.test/session/new">Pay securely with PayNest</a></div>` + foot,
      src: src("Basket · Loafly", ["<h2>Your basket</h2>", "<a href=\"https://pay.loafly.test/session/new\">Pay securely with PayNest</a>"]), net: base(url), log, cookies }),
    "api.loafly.test/v1/menu": (q, st, url) => ({ title: "menu", raw: true,
      html: `<pre class="lf-raw">[\n  {"id":1,"name":"Classic Baguette","price":3.5},\n  {"id":2,"name":"Butter Croissant","price":2.8},\n  {"id":3,"name":"Seeded Rye Loaf","price":6.2}\n]</pre>`,
      src: ['[{"id":1,...},{"id":2,...},{"id":3,...}]'], net: [doc(url, { res: ["content-type: application/json"] })], log: [] })
  } });
  return { page };
})();
