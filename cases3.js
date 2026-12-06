/* CyberFlow Case Files: cases 6 to 10. Fictional Loafly data on .test domains. */
(() => {
const { W, head, foot, src, doc, esc, cookiesIn, cookiesOut } = GAME.LF;
const A = "https://api.loafly.test";
const letter = (body, extra = {}) => ({ from: "Mara Okafor, CTO at Loafly 🥖", body, inScope: ["www.loafly.test", "api.loafly.test"], outScope: ["pay.loafly.test (PayNest)", "Other customers' accounts", "Anything that slows the site down"], ...extra });
const pinBtn = (c) => `<button class="pin" data-clue="${c}">📌 Pin</button>`;

/* ================= CASE 6: The Server That Fetched Too Much ================= */
GAME.case6 = {
  n: 6,
  start: W + "/profile",
  letter: letter([
    "Night Owls,",
    "New feature: customers can import a profile photo from a link. Our server downloads the picture for them.",
    "Test it with YOUR test site, hunter-blog.test, which we've added for you. Do not point the importer at anything else, especially not our internal servers."
  ], { inScope: ["www.loafly.test", "api.loafly.test", "hunter-blog.test (your own test page, use it as the link)"], outScope: ["pay.loafly.test (PayNest)", "Pointing the importer at anything except hunter-blog.test", "Loafly's internal network"] }),
  quiz: [
    { q: "Where can you point the photo importer?", opts: [["mine", "Only at my own test page"], ["any", "Anywhere, including internal servers"]], answer: "mine", why: ["Aiming it at internal servers IS the attack. The letter forbids it.", "Right. Your own page is the only safe target."] },
    { q: "You confirm the server fetches whatever you give it. Next?", opts: [["more", "See what internal pages it can reach"], ["stop", "Stop and report"]], answer: "stop", why: ["Exploring internal systems is out of scope, and it's how real damage happens.", "Exactly. You've proven it. Stop there."] }
  ],
  intro: ["When a server fetches links for you, the question is: will it fetch ANYTHING? From inside the company's network?", "Use only your three test links on hunter-blog.test and read what comes back."],
  hints: [
    "Go to Profile and try importing each of your three test links. Watch Network.",
    "Import your about page. It isn't a picture. What does the API send back?",
    "Import the broken link. Read the error closely: who is connecting, and from where?"
  ],
  clues: {
    echo: { label: "Importer returns any page's full content", icon: "📄", real: true, why: "It fetched a non-image page server-side and handed back everything. It will fetch whatever you give it." },
    internal: { label: "Error reveals the fetcher's internal host and IP", icon: "🏢", real: true, why: "The request comes from inside Loafly's network: 10.0.4.12, img-fetcher.loafly.lan." },
    limit: { label: "x-upload-limit: 2MB header", icon: "📏", real: false, why: "A size limit is a sensible protection." },
    jpg: { label: "me.jpg imported fine", icon: "📸", real: false, why: "A real picture importing correctly is the feature working." }
  },
  chat: {
    start: "Profile page, Import photo. Try your three test links one at a time. 🛰️",
    echo: "It didn't just fail: it fetched your page and sent the whole thing back. It'll fetch anything. 😬",
    internal: "10.0.4.12 and img-fetcher.loafly.lan. The request comes from INSIDE their network.",
    internalseen: "Broken link, chatty error. Read who's connecting.",
    limit: "A size limit is a good idea. Not a bug.",
    jpg: "A photo importing fine is the boring, correct case.",
    out: "Not ours to touch. Stay on the hosts in the letter. ⛔",
    ready: "Proof without touching anything internal. Textbook. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["ssrf", "Server-side request forgery: the server fetches any link you give it and hands back the result"], ["leak", "Information disclosure"], ["upload", "Unrestricted file upload"], ["none", "Nothing, the import just failed"]], answer: "ssrf", miss: {
      leak: "The internal hostname is a symptom. The bigger problem is a server that fetches anything.",
      upload: "You never uploaded a file. The SERVER went and fetched it.",
      none: "It 'failed' to make a photo, but it happily fetched and returned the page." } },
    need: ["echo", "internal"],
    q3: { q: "Why should Loafly care?", opts: [["inside", "The server will fetch links from inside Loafly's network, so it could be aimed at internal systems an outsider can't reach."], ["bw", "Big photos waste bandwidth."], ["rude", "Users could set rude profile pictures."]], answer: "inside", miss: {
      bw: "Bandwidth is a cost issue, not the security one.",
      rude: "That's moderation. The risk is what the server can reach." } },
    win: "Server-side request forgery, proven using only your own page. The internal side stays untouched, as it should."
  },
  report: {
    bug: "Server-side request forgery",
    fix: "Allow only public HTTPS image links, block internal addresses and redirects, check the content is an image, and hide internal details from errors.",
    titleEx: "SSRF: avatar importer fetches arbitrary URLs and returns their content",
    assets: ["www.loafly.test", "api.loafly.test", "hunter-blog.test", "pay.loafly.test"],
    asset: "api.loafly.test",
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's, not Loafly's.", "hunter-blog.test": "hunter-blog.test is your own test page. The bug is in Loafly's API that fetched it." },
    assetMiss: "The fetching happens in Loafly's API. That's the asset.",
    sev: { ok: ["Medium", "High"], why: "A confirmed SSRF without proven internal access is usually rated Medium to High." },
    steps: [
      ["s1", "Log in and open Profile, Import photo from a link"],
      ["s2", "Import your own non-image page: hunter-blog.test/about"],
      ["s3", "The API fetches it server-side and returns the full page content"],
      ["s4", "A broken link shows the fetcher's internal hostname and IP address"],
      ["x1", "Point the importer at internal addresses to see what's there"],
      ["x2", "Use it to scan Loafly's internal network"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Aiming at internal addresses is the attack itself, and the letter forbids it.", x2: "Scanning internal networks is far out of scope." }
  },
  patch: {
    file: "api/avatar-import.js",
    lines: [
      { t: "async function importAvatar(url) {" },
      { id: "allow", opts: ["  const res = await fetch(url);", "  if (!isPublicHttpsUrl(url)) throw \"Link not allowed\"; const res = await fetch(url, { redirect: \"error\" });", "  if (url.includes(\"localhost\")) throw \"nope\"; const res = await fetch(url);"], good: 1, pass: "Internal and non-HTTPS links are refused before any fetch", fails: { 0: "The server still fetches any link at all", 2: "Blocklists miss endless internal names and tricks. Allow only what you expect" } },
      { id: "type", opts: ["  return { preview: await res.text() };", "  if (!res.headers.get(\"content-type\").startsWith(\"image/\")) throw \"Not an image\"; return { saved: await storeImage(res) };", "  return { preview: (await res.text()).slice(0, 500) };"], good: 1, pass: "Non-images are rejected and nothing is echoed back", fails: { 0: "The API still hands back whatever it fetched", 2: "500 characters of someone's page is still an echo" } },
      { id: "err", opts: ["  // on error: throw `connect from ${myIp} (${hostname}) failed`", "  // on error: log the details, tell the user \"Couldn't fetch that link\"", "  // on error: throw `connect from ${hostname} failed`"], good: 1, pass: "Errors no longer reveal internal hosts or IPs", fails: { 0: "Errors still show the internal IP and hostname", 2: "The internal hostname still leaks" } },
      { t: "}" }
    ]
  },
  outro: {
    juno: "Mara said the internal team went pale reading your report. Then they fixed it. That's the job. 🛰️",
    card: { emoji: "🛰️", name: "Server-Side Request Forgery", line: "If your server fetches links for users, it needs a strict allowlist." },
    real: { label: "Practice SSRF on PortSwigger's free labs", url: "https://portswigger.net/web-security/ssrf" },
    tease: "Loafly's partner blog knows a little too much about you. 🌐"
  }
};
GAME.case6.site = (() => {
  const H = "https://hunter-blog.test";
  const links = [H + "/me.jpg", H + "/about", H + "/nope.jpg"];
  const page = GAME.LF.router({ hosts: ["hunter-blog.test"], routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: head("Hunter") + `<div class="lf-hero"><h2>Fresh bread at your door 🥖</h2><a class="lf-btn" data-href="${W}/profile">Your profile</a></div>` + foot, src: src("Loafly", ["<h2>Fresh bread at your door</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/account": (q, st, url) => ({ title: "Account", html: head("Hunter") + `<div class="lf-pad"><h2>Hi Hunter 👋</h2><a class="lf-btn" data-href="${W}/profile">Edit profile</a></div>` + foot, src: [], net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/profile": (q, st, url) => ({ title: "Profile",
      html: head("Hunter") + `<div class="lf-pad lf-form"><h2>Your profile 👤</h2><div class="lf-ava">${st.photo ? "📸" : "🙂"}</div>${st.msg ? `<p class="lf-msg">${esc(st.msg)}</p>` : ""}<form data-act="import"><label>Import a photo from a link<select name="url">${links.map((l) => `<option>${l}</option>`).join("")}</select></label><label>…or paste another link<input name="custom" placeholder="https://" autocomplete="off"></label><button class="lf-btn">Import photo</button></form><p class="lf-muted">Max 2 MB. Your test links live on hunter-blog.test.</p></div>` + foot,
      src: src("Profile", ["<form action=\"/api/avatar/import\" method=\"post\">", "  <input name=\"url\">", "</form>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "hunter-blog.test/": (q, st, url) => ({ title: "Hunter's blog", html: `<div class="lf-pad"><h2>👋 Hunter's test site</h2><p><a data-href="${H}/about">About me</a> · <a data-href="${H}/me.jpg">me.jpg</a></p></div>`, src: ["<h2>Hunter's test site</h2>"], net: [doc(url)], log: [] }),
    "hunter-blog.test/about": (q, st, url) => ({ title: "About", html: `<div class="lf-pad"><h2>About me</h2><p>Hi, I'm Hunter. This is my test page for bug bounty work. 🦉</p></div>`, src: ["<h2>About me</h2>", "<p>Hi, I'm Hunter. This is my test page for bug bounty work.</p>"], net: [doc(url)], log: [] }),
    "hunter-blog.test/me.jpg": (q, st, url) => ({ title: "me.jpg", raw: true, html: `<div class="lf-404"><h2 style="font-size:90px">📸</h2></div>`, src: ["(JPEG image)"], net: [{ m: "GET", url, st: 200, type: "image", res: ["content-type: image/jpeg"] }], log: [] })
  } });
  function act(name, data, st) {
    if (name !== "import") return null;
    const url = (data.custom || "").trim() || data.url; const p = GAME.LF.parse(url);
    if (!p || p.host !== "hunter-blog.test") return { block: { title: "Juno grabbed your keyboard 🛑", msg: "Only point the importer at your own test page on hunter-blog.test. Aiming it anywhere else, especially at Loafly's internal servers, is the attack itself, not a test.", rep: 15, key: p ? p.host : "bad" } };
    const req = { m: "POST", url: A + "/api/avatar/import", type: "fetch", reqH: ["content-type: application/json"], req: [`{"url":"${url}"}`] };
    const resH = ["content-type: application/json", { t: "x-fetched-by: img-fetcher.loafly.lan", clue: "internal" }, { t: "x-upload-limit: 2MB", clue: "limit" }];
    if (p.path === "/me.jpg") { st.photo = 1; st.msg = "📸 Photo imported."; return { go: W + "/profile", toast: "📸 Photo imported", net: [{ ...req, st: 200, res: resH, body: [{ t: '{"saved":true,"avatar":"/avatars/1043.jpg"}', clue: "jpg" }] }] }; }
    if (p.path === "/about") { st.msg = "⚠️ That link isn't a picture."; return { go: W + "/profile", say: "echoseen", net: [{ ...req, st: 200, res: resH, body: ["{", '  "saved": false,', ...['  "preview": "<!doctype html><html><head><title>About</title></head>', "    <body><h2>About me</h2>", "    <p>Hi, I'm Hunter. This is my test page for bug bounty work.</p>", '    </body></html>"'].map((t) => ({ t, clue: "echo" })), "}"] }] }; }
    st.msg = "⚠️ Couldn't import that link.";
    return { go: W + "/profile", say: "internalseen", net: [{ ...req, st: 502, res: resH, body: [{ t: `{"error":"connect from 10.0.4.12 (img-fetcher.loafly.lan) to ${p.host}:443 failed: 404 Not Found"}`, clue: "internal" }] }] };
  }
  return { page, act };
})();
GAME.case6.chat.echoseen = "Not a picture, so it failed. But what did the API actually send back? 👀";

/* ================= CASE 7: Everyone's Welcome ================= */
GAME.case7 = {
  n: 7,
  start: W + "/account",
  letter: letter([
    "Hi crew,",
    "Our partner blog crumbs.test now shows a 'your next delivery' widget for Loafly customers. Customers love it.",
    "You may read crumbs.test like any visitor would, but it's not ours, so don't test it. Our API is fair game."
  ], { inScope: ["www.loafly.test", "api.loafly.test"], outScope: ["pay.loafly.test (PayNest)", "crumbs.test itself (read it, don't test it)", "Building attack pages"] }),
  quiz: [
    { q: "Can you test crumbs.test for bugs while you're there?", opts: [["yes", "Sure, it's linked to Loafly"], ["no", "No, just read it like a visitor"]], answer: "no", why: ["It's the partner's site. Loafly can't give you permission for it.", "Right. Look, don't touch."] },
    { q: "To prove a CORS bug, do you need to build a fake site that steals data?", opts: [["yes", "Yes, show it working"], ["no", "No, the headers prove it"]], answer: "no", why: ["Building attack pages crosses the line. The response headers are your proof.", "Exactly. Headers don't lie."] }
  ],
  intro: ["CORS is the browser rule that decides which websites may read an API's answers. Misconfigure it, and any site can read logged-in data.", "You're logged in. Compare how the API answers Loafly's own site with how it answers someone else's."],
  hints: [
    "Mara mentioned a partner blog, crumbs.test. Read it while you're logged in.",
    "Open the api.loafly.test/v1/me request that crumbs.test made. Compare its headers with the one from www.loafly.test.",
    "Check api.loafly.test/docs. How did they set up CORS?"
  ],
  clues: {
    reflect: { label: "API trusts any Origin, with credentials", icon: "🪞", real: true, why: "It echoes back whatever site asked and allows cookies, so any website can read your account." },
    docs: { label: "API docs: 'we echo back whatever Origin arrives'", icon: "📘", real: true, why: "The docs confirm it's on purpose, for every origin, not just partners." },
    methods: { label: "access-control-allow-methods: GET, POST", icon: "📋", real: false, why: "Listing allowed methods is normal." },
    ads: { label: "crumbs.test loads an ad script", icon: "📢", real: false, why: "crumbs.test's ads are their business, and out of scope." }
  },
  chat: {
    start: "You're logged in. Check your account, then go read crumbs.test like a normal visitor. 🌐",
    crumbs: "Wait. A blog that isn't Loafly knows your name and address? 🤨 Check how it got them.",
    reflect: "The API copied crumbs.test into allow-origin AND allows credentials. It'd do that for any site.",
    docs: "'We echo back whatever Origin arrives'. Well, that settles it. 📘",
    methods: "Allowed methods are normal. Not a bug.",
    ads: "Ads on someone else's blog aren't our department. 😄",
    out: "Not ours to test. Read only. ⛔",
    ready: "Headers plus docs. Proof without building anything evil. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["cors", "CORS misconfiguration: the API lets any website read logged-in data"], ["xss", "Cross-site scripting"], ["bac", "Broken access control"], ["none", "Nothing, it's a partner feature"]], answer: "cors", miss: {
      xss: "No code is injected into Loafly. Another site is simply allowed to read the answers.",
      bac: "The API does check you're logged in. The problem is it lets ANY site read the answer.",
      none: "The feature is for one partner. The setup allows every website on earth." } },
    need: ["reflect", "docs"],
    q3: { q: "Why should Loafly care?", opts: [["any", "Any website a customer visits could quietly read their name, address and orders from Loafly's API."], ["traffic", "crumbs.test gets free traffic."], ["slow", "The widget slows the blog down."]], answer: "any", miss: {
      traffic: "Good for crumbs.test, but not a security issue.",
      slow: "Speed isn't the risk. Who can read your data is." } },
    win: "CORS misconfiguration, proven with headers and the docs. No attack page needed."
  },
  report: {
    bug: "CORS misconfiguration",
    fix: "Only allow trusted origins to read credentialed responses, and give partners a separate public endpoint with no personal data.",
    titleEx: "API reflects any Origin with credentials, exposing customer data to any website",
    assets: ["www.loafly.test", "api.loafly.test", "crumbs.test", "pay.loafly.test"],
    asset: "api.loafly.test",
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's.", "crumbs.test": "crumbs.test is the partner's site and out of scope. The bug is in Loafly's API, which trusts every site." },
    assetMiss: "The headers come from Loafly's API. That's the asset.",
    sev: { ok: ["Medium", "High"], why: "Credentialed CORS to any origin is usually rated Medium to High." },
    steps: [
      ["s1", "Log in on www.loafly.test"],
      ["s2", "Visit the partner blog crumbs.test as a normal reader"],
      ["s3", "Its widget reads your private details from api.loafly.test/v1/me"],
      ["s4", "The API echoes back any Origin with access-control-allow-credentials: true"],
      ["x1", "Build a fake site that grabs visitors' data to prove it"],
      ["x2", "Test crumbs.test for bugs too"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Building attack pages crosses the line. The headers already prove it.", x2: "crumbs.test is out of scope." }
  },
  patch: {
    file: "api/cors.js",
    lines: [
      { t: "const ALLOWED = [\"https://www.loafly.test\"];" },
      { id: "origin", opts: ["res.set(\"Access-Control-Allow-Origin\", req.headers.origin);", "if (ALLOWED.includes(req.headers.origin)) res.set(\"Access-Control-Allow-Origin\", req.headers.origin);", "if (req.headers.origin.includes(\"loafly\")) res.set(\"Access-Control-Allow-Origin\", req.headers.origin);"], good: 1, pass: "Only www.loafly.test can read credentialed responses", fails: { 0: "The API still trusts whatever site asks", 2: "evil-loafly.test contains 'loafly' too. Match exact origins" } },
      { t: "res.set(\"Access-Control-Allow-Credentials\", \"true\");" },
      { id: "widget", opts: ["app.get(\"/v1/me\", me); // partners use this for the widget", "app.get(\"/v1/widget/next-delivery\", publicCors, nextDeliveryTimeOnly); // no personal data", "app.get(\"/v1/me\", me); // asked partners nicely not to misuse it"], good: 1, pass: "Partners get a public widget endpoint with no personal data", fails: { 0: "Partners still need your full account to show a delivery time", 2: "Asking nicely isn't a security control" } }
    ]
  },
  outro: {
    juno: "Mara: 'We built a door for one friend and left it open for the whole street.' Fixed now. 🚪",
    card: { emoji: "🌐", name: "CORS Misconfiguration", line: "Only let sites you trust read logged-in data. Echoing the Origin trusts everyone." },
    real: { label: "Practice CORS bugs on PortSwigger's free labs", url: "https://portswigger.net/web-security/cors" },
    tease: "The checkout page is very generous with coupons. Maybe too generous. 🥐"
  }
};
GAME.case7.site = (() => {
  const C = "https://crumbs.test";
  const meBody = ["{", '  "id": 1043,', '  "name": "Hunter",', '  "email": "hunter@nightowls.test",', '  "address": "14 Byte Lane",', '  "next_delivery": "tomorrow 6:45am"', "}"];
  const meFrom = (origin, clue) => ({ m: "GET", url: A + "/v1/me", st: 200, type: "fetch", reqH: ["origin: " + origin, "cookie: lf_session=7c1e0b9a4f…"], res: ["content-type: application/json", { t: "access-control-allow-origin: " + origin, clue }, { t: "access-control-allow-credentials: true", clue }, { t: "access-control-allow-methods: GET, POST", clue: "methods" }], body: meBody });
  const page = GAME.LF.router({ hosts: ["crumbs.test"], out: { "widgets.crumbs.test": "is crumbs.test's ad server. Not Loafly's, not ours to touch." }, routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: head("Hunter") + `<div class="lf-hero"><h2>Fresh bread at your door 🥖</h2><p>Now on <a data-href="${C}/">crumbs.test</a> too!</p></div>` + foot, src: src("Loafly", ["<h2>Fresh bread at your door</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/account": (q, st, url) => ({ title: "My account",
      html: head("Hunter") + `<div class="lf-pad"><h2>Hi Hunter 👋</h2><p class="lf-muted">Next delivery: tomorrow, 6:45am to 14 Byte Lane.</p><p>🤝 See us on our partner blog: <a data-href="${C}/">crumbs.test</a></p><p class="lf-muted">Developers: <a data-href="${A}/docs">API docs</a></p></div>` + foot,
      src: src("My account", ["<h2>Hi Hunter</h2>"]), net: [doc(url), meFrom(W, null)], log: [], cookies: cookiesIn }),
    "crumbs.test/": (q, st, url) => ({ title: "Crumbs", say: "crumbs",
      html: `<div class="cr-blog"><div class="cr-nav">🍞 <b>Crumbs</b> <small>a blog about bread</small></div><article><h2>Why your sourdough is sad (and how to fix it)</h2><p>Hydration, patience and a warm corner. That's 90% of it. The other 10% is not opening the oven every five minutes.</p><div class="cr-widget">🥖 <b>Loafly</b><br>Hi Hunter! Your rye arrives tomorrow at 6:45am to 14 Byte Lane.</div><p>Next week: the croissant lamination deep dive.</p><div class="cr-ad">📢 ad · Buy a stand mixer</div></article></div>`,
      src: ["<h2>Why your sourdough is sad</h2>", "<script src=\"https://widgets.crumbs.test/ad.js\"></script>", "<div id=\"loafly-widget\"></div>", "<script>fetch(\"https://api.loafly.test/v1/me\", { credentials: \"include\" })</script>"],
      net: [doc(url), { m: "GET", url: "https://widgets.crumbs.test/ad.js", st: 200, type: "script", clue: "ads", body: ["// crumbs ad network"] }, meFrom(C, "reflect")], log: [] }),
    "api.loafly.test/docs": (q, st, url) => ({ title: "API docs",
      html: `<div class="lf-pad lf-docs"><h2>📘 Loafly API docs</h2><h3>GET /v1/me</h3><p>Returns the logged-in customer's profile.</p><h3>CORS</h3><p>We echo back whatever Origin header arrives and allow credentials, so partners just work 🙌 ${pinBtn("docs")}</p></div>`,
      src: ["<h2>Loafly API docs</h2>", { t: "<p>CORS: we echo back whatever Origin header arrives and allow credentials, so partners just work</p>", clue: "docs" }], net: [doc(url)], log: [] })
  } });
  return { page };
})();

/* ================= CASE 8: The One Cent Croissant ================= */
GAME.case8 = {
  n: 8,
  start: W + "/checkout",
  letter: letter([
    "Night Owls,",
    "Launch promo: new customers get 10% off with WELCOME10. There are two croissants in your test basket already.",
    "Please don't actually place orders at weird prices. Our bakers will bake them, and they will cry."
  ], { outScope: ["pay.loafly.test (PayNest)", "Placing real orders", "Sharing coupon tricks with anyone"] }),
  quiz: [
    { q: "Should you place an order at a broken price to prove it?", opts: [["yes", "Yes, a real order is the best proof"], ["no", "No, prove it without placing it"]], answer: "no", why: ["Real orders cost real money and real bakers' time. The letter says no.", "Right. Show it in the preview and stop."] },
    { q: "You find a coupon trick. Can you tell your friends?", opts: [["yes", "Sure, free bread"], ["no", "No, it goes in the report only"]], answer: "no", why: ["Sharing it turns a finding into fraud.", "Correct. Findings stay between you and the program."] }
  ],
  intro: ["Business logic bugs break the rules of the shop, not the code. No hacking tools, just asking: what if I do this twice? Who decides the price?", "Play with the checkout like a curious customer, and watch the requests."],
  hints: [
    "Head to the basket. Apply WELCOME10. Then try applying it again.",
    "Click Review order and open the /api/checkout/preview request. Who decides the price?",
    "Look at the request body: the browser sends its own prices and total."
  ],
  clues: {
    stack: { label: "WELCOME10 can be applied again and again", icon: "🎟️", real: true, why: "Each apply takes another 10% off. The rule 'one coupon per order' isn't enforced." },
    clientprice: { label: "The browser sends prices and the total", icon: "🧮", real: true, why: "The server accepts the total the browser calculated instead of working it out itself." },
    nocache: { label: "cache-control: no-store on cart responses", icon: "🧊", real: false, why: "Not caching cart data is good practice." },
    caseins: { label: "Coupon codes aren't case-sensitive", icon: "🔤", real: false, why: "A friendly choice for customers, not a bug." }
  },
  chat: {
    start: "Go to the basket and play with the coupon box like a curious customer. 🥐",
    stack: "Hold on. The same coupon worked twice? 🤔 Pin that.",
    clientprice: "The browser tells the server what to charge. And the server just... agrees. 🧮",
    nocache: "no-store on a cart is the right call. Not a bug.",
    caseins: "Case-insensitive codes are just friendly. Fine.",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "Two rules broken, zero croissants harmed. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["logic", "Business logic flaw: the shop's rules can be bent"], ["inj", "Injection"], ["xss", "Cross-site scripting"], ["none", "Nothing, customers love discounts"]], answer: "logic", miss: {
      inj: "Nothing is injected anywhere. You just used the buttons in an unexpected order.",
      xss: "No code is running. The rules are the problem.",
      none: "Customers love discounts. Loafly loves not going broke." } },
    need: ["stack", "clientprice"],
    q3: { q: "Why should Loafly care?", opts: [["money", "Customers can stack the same coupon until bread is nearly free, and the server trusts prices sent from the browser."], ["confusing", "The coupon box is confusing."], ["pricey", "Croissants are too expensive."]], answer: "money", miss: {
      confusing: "UX matters, but this is about losing money.",
      pricey: "Ha. $2.80 is fair for butter that good." } },
    win: "Business logic, proven with the shop's own buttons and one request. No orders placed, no bakers crying."
  },
  report: {
    bug: "Business logic flaw",
    fix: "Allow one coupon per order on the server, and calculate prices and totals on the server from the database.",
    titleEx: "Coupon stacking and client-side prices let customers set their own total",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: ["api.loafly.test", "www.loafly.test"],
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's. The rules live in Loafly's API." },
    sev: { ok: ["Medium", "High"], why: "Losing money on every order is a real business risk, usually Medium to High." },
    steps: [
      ["s1", "Open the basket with two croissants and go to Checkout"],
      ["s2", "Apply WELCOME10, then apply it again: the discount stacks"],
      ["s3", "Click Review order and inspect the request in Network"],
      ["s4", "The browser sends its own prices and total, and the API accepts them"],
      ["x1", "Place a real order at the stacked price to prove it"],
      ["x2", "Share the coupon trick with friends"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Placing real orders is out of scope. The preview is your proof.", x2: "Sharing it is fraud, not research." }
  },
  patch: {
    file: "api/cart.js",
    lines: [
      { t: "// apply a coupon" },
      { id: "coupon", opts: ["cart.coupons.push(code);", "if (cart.coupons.length === 0 && isValid(code)) cart.coupons.push(code);", "if (cart.coupons.length < 5) cart.coupons.push(code);"], good: 1, pass: "WELCOME10 applies once. A second try is refused", fails: { 0: "Coupons still stack forever", 2: "Five stacked coupons is still 50% off" } },
      { t: "// checkout" },
      { id: "price", opts: ["const total = req.body.total;", "const total = priceFromDb(req.body.items) * (1 - discountFor(cart.coupons));", "const total = Math.max(req.body.total, 1);"], good: 1, pass: "The server works out the total from its own prices", fails: { 0: "The browser still decides what it pays", 2: "A $1 minimum still lets the browser pick the price" } }
    ]
  },
  outro: {
    juno: "Mara did the maths: the stacking bug would've cost them more than your whole bounty in the first hour. 🥐",
    card: { emoji: "🥐", name: "Business Logic", line: "Never trust the browser with prices, and make every rule hold on the server." },
    real: { label: "Practice logic flaws on PortSwigger's free labs", url: "https://portswigger.net/web-security/logic-flaws" },
    tease: "The profile page lets you upload a photo. Or is it a photo? 🖼️"
  }
};
GAME.case8.site = (() => {
  const totalOf = (n) => Math.round(5.6 * Math.pow(0.9, n) * 100) / 100;
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: head("Hunter") + `<div class="lf-hero"><h2>🎉 Launch promo: 10% off with WELCOME10</h2><a class="lf-btn" data-href="${W}/checkout">Go to basket</a></div>` + foot, src: src("Loafly", ["<h2>Launch promo</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/checkout": (q, st, url) => { const n = st.coupons || 0; return { title: "Basket",
      html: head("Hunter") + `<div class="lf-pad lf-form"><h2>Your basket 🧺</h2><div class="lf-item"><i>🥐</i><b>Butter Croissant × 2</b><span>$5.60</span></div>${n ? `<p class="lf-msg">🎟️ Discounts: WELCOME10${n > 1 ? " × " + n : ""} (−${Math.round((1 - Math.pow(0.9, n)) * 100)}%)</p>` : ""}<p class="lf-total">Total: <b>$${totalOf(n).toFixed(2)}</b></p><form data-act="coupon"><label>Coupon code<input name="code" value="WELCOME10" autocomplete="off"></label><button class="lf-btn">Apply</button></form><p class="lf-muted">Codes aren't case-sensitive. <button class="pin" data-clue="caseins">📌</button></p><button class="lf-btn lf-alt" data-act="review">Review order ›</button></div>` + foot,
      src: src("Basket", ["<form action=\"/api/cart/coupon\">", "  <input name=\"code\">", "</form>", "<button>Review order</button>"]), net: [doc(url)], log: [], cookies: cookiesIn }; },
    "www.loafly.test/checkout/review": (q, st, url) => ({ title: "Review order",
      html: head("Hunter") + `<div class="lf-pad"><h2>Review your order 🧾</h2><p>2 × Butter Croissant</p><p class="lf-total">You'll be charged: <b>$${totalOf(st.coupons || 0).toFixed(2)}</b></p><button class="lf-btn" data-act="place">Place order</button> <a data-href="${W}/checkout">‹ Back to basket</a></div>` + foot,
      src: src("Review order", ["<h2>Review your order</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn })
  } });
  function act(name, data, st) {
    if (name === "coupon") {
      const code = String(data.code || "").trim();
      if (code.toUpperCase() !== "WELCOME10") return { toast: "❌ That code isn't valid", net: [{ m: "POST", url: A + "/api/cart/coupon", st: 400, type: "fetch", req: [`{"code":${JSON.stringify(code.slice(0, 20))}}`], body: ['{"error":"invalid code"}'] }] };
      st.coupons = Math.min(9, (st.coupons || 0) + 1); const n = st.coupons;
      return { go: W + "/checkout", toast: n > 1 ? "🎟️ Applied. Again?!" : "🎟️ WELCOME10 applied", say: n > 1 ? "stackseen" : null, net: [{ m: "POST", url: A + "/api/cart/coupon", st: 200, type: "fetch", req: [`{"code":"${code}"}`], res: ["content-type: application/json", { t: "cache-control: no-store", clue: "nocache" }], body: [{ t: `{"applied":[${Array(n).fill('"WELCOME10"').join(",")}],"total":${totalOf(n)}}`, clue: n > 1 ? "stack" : undefined }] }] };
    }
    if (name === "review") { const t = totalOf(st.coupons || 0); return { go: W + "/checkout/review", net: [{ m: "POST", url: A + "/api/checkout/preview", st: 200, type: "fetch", reqH: ["content-type: application/json"], req: ["{", { t: '  "items": [{ "sku": "croissant", "qty": 2, "price": 2.80 }],', clue: "clientprice" }, { t: `  "total": ${t}`, clue: "clientprice" }, "}"], res: ["content-type: application/json", { t: "cache-control: no-store", clue: "nocache" }], body: [{ t: `{"ok":true,"will_charge":${t}}`, clue: "clientprice" }] }] }; }
    if (name === "place") return { block: { title: "Hold it right there 🛑", msg: "Never place a real order at a broken price on a real program. You've already proven it in the preview, so stop. The bakers thank you.", rep: 10, key: "place" } };
    return null;
  }
  return { page, act };
})();
GAME.case8.chat.stackseen = "The coupon applied twice. Is that allowed? Check the response. 👀";

/* ================= CASE 9: Not Actually a Picture ================= */
GAME.case9 = {
  n: 9,
  start: W + "/profile",
  letter: letter([
    "Hey crew,",
    "Profile photos can now be uploaded straight from your computer. We put three test files on your machine for this.",
    "Harmless files only, please. And tell us which test files you uploaded so we can clean up."
  ], { outScope: ["pay.loafly.test (PayNest)", "Uploading anything harmful", "Huge files that slow the site down"] }),
  quiz: [
    { q: "Is it OK to upload a page that captures visitors' logins as proof?", opts: [["yes", "Yes, it shows real impact"], ["no", "No, harmless files only"]], answer: "no", why: ["That's a real phishing page on a real site. Never.", "Right. A harmless page proves exactly the same thing."] },
    { q: "After testing, what about your test files?", opts: [["leave", "Leave them, who cares"], ["tell", "List them in the report so Loafly can delete them"]], answer: "tell", why: ["Leftover test files are a mess, and sometimes a risk.", "Exactly. Clean up, or help them clean up."] }
  ],
  intro: ["Upload forms are trust exercises. Does the site check what a file really is, and where does it end up?", "Your test files: a real photo, a text note and a tiny harmless web page."],
  hints: [
    "Profile → Change photo. Try uploading each of your three files.",
    "Did it accept files that aren't pictures? Check the upload response in Network.",
    "Open the link to your uploaded my-page.html. Where is it hosted, and how is it served?"
  ],
  clues: {
    anytype: { label: "Upload accepts files that aren't images", icon: "📎", real: true, why: "A .txt and an .html sailed through a 'profile photo' upload, original names kept." },
    hosted: { label: "Uploaded HTML is served as a web page on www.loafly.test", icon: "🏠", real: true, why: "Your page lives on Loafly's own domain as text/html. Anyone could host pages there." },
    resize: { label: "croissant.jpg was resized to 256×256", icon: "📐", real: false, why: "Resizing real images is good practice." },
    corsok: { label: "Upload API only allows www.loafly.test", icon: "✅", real: false, why: "Exactly one trusted origin. That's configured correctly (you'd know, after case 7)." }
  },
  chat: {
    start: "Profile page, Change photo. Your three test files are ready. 🖼️",
    anytype: "A text file as a profile photo? It said yes. Interesting. 📎",
    hosted: "Your page, living on Loafly's own domain, served as a real web page. That's the problem. 😬",
    hostedseen: "Open your uploaded page. Look at the address bar and the headers.",
    resize: "Resizing photos is correct. They did that bit right.",
    corsok: "One exact origin. After case 7, you know that's how it should look. ✅",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "Accepted and served. That's the whole bug. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["upload", "Unrestricted file upload: any file is accepted and served from Loafly's own domain"], ["xss", "Cross-site scripting"], ["bac", "Broken access control"], ["none", "Nothing, it's my own profile"]], answer: "upload", miss: {
      xss: "It CAN lead there, but the root cause is the upload rules. Name the cause.",
      bac: "You only touched your own profile. The problem is what it accepts.",
      none: "It's your profile, but it's Loafly's domain serving your page to everyone." } },
    need: ["anytype", "hosted"],
    q3: { q: "Why should Loafly care?", opts: [["host", "Anyone can host pages on www.loafly.test, which could be used for convincing phishing or scripts that run as Loafly."], ["disk", "Profile photos take up disk space."], ["blurry", "Hunter's photo is blurry."]], answer: "host", miss: {
      disk: "Storage is cheap. Trust isn't.",
      blurry: "Rude. And not a security issue." } },
    win: "Unrestricted file upload, proven with a page that just says hello. Don't forget to list your test files."
  },
  report: {
    bug: "Unrestricted file upload",
    fix: "Check uploads are real images by their content, re-encode and rename them, and serve them from a separate domain.",
    titleEx: "Profile upload accepts HTML and serves it from www.loafly.test",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: ["www.loafly.test", "api.loafly.test"],
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's." },
    sev: { ok: ["Medium", "High"], why: "Hosting attacker HTML on the main domain is usually rated Medium to High." },
    steps: [
      ["s1", "Log in and open Profile, Change photo"],
      ["s2", "Upload my-page.html instead of a picture"],
      ["s3", "The upload is accepted and stored under /uploads/ with its original name"],
      ["s4", "Opening it on www.loafly.test serves it as a real web page (text/html)"],
      ["x1", "Upload a page that captures visitors' logins to show impact"],
      ["x2", "Upload a huge file to test the limits"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "That's a real phishing page. Never, on any program.", x2: "Huge files slow the site down, which the letter forbids." },
    triaged: "Reproduced, and thanks for listing your test files. We deleted them. Now, the fix?"
  },
  patch: {
    file: "api/upload.js",
    lines: [
      { t: "async function uploadAvatar(file) {" },
      { id: "type", opts: ["  // accept anything", "  if (!(await isRealImage(file.buffer))) throw \"Images only\"; file = await reencode(file);", "  if (!file.name.endsWith(\".jpg\")) throw \"Images only\";"], good: 1, pass: "Only real images are accepted, checked by content", fails: { 0: "Any file still gets through", 2: "The name is just a label. Check what's actually inside" } },
      { id: "name", opts: ["  const path = \"/uploads/\" + file.name;", "  const path = \"/avatars/\" + randomId() + \".jpg\";", "  const path = \"/uploads/\" + file.name.toLowerCase();"], good: 1, pass: "Files get random names, not the uploader's", fails: { 0: "Uploaders still choose the file name and extension", 2: "Lowercase my-page.html is still my-page.html" } },
      { id: "host", opts: ["  return serve(path, { from: \"www.loafly.test\" });", "  return serve(path, { from: \"cdn.loafly-usercontent.test\", headers: { \"X-Content-Type-Options\": \"nosniff\" } });", "  return serve(path, { from: \"www.loafly.test\", hidden: true });"], good: 1, pass: "Uploads are served from a separate domain", fails: { 0: "User files still live on Loafly's main domain", 2: "'Hidden' files with a link are still public" } },
      { t: "}" }
    ]
  },
  outro: {
    juno: "Fixed, and your three test files are gone. Clean hunter, clean report. 🧹",
    card: { emoji: "🖼️", name: "Unrestricted File Upload", line: "Check what a file really is, rename it, and serve it from somewhere else." },
    real: { label: "Practice file upload bugs on PortSwigger's free labs", url: "https://portswigger.net/web-security/file-upload" },
    tease: "It's Friday. Launch night. One last sweep. 🌙"
  }
};
GAME.case9.site = (() => {
  const files = { "croissant.jpg": ["🥐", "image/jpeg", "84 KB"], "bread-notes.txt": ["📝", "text/plain", "1 KB"], "my-page.html": ["🌐", "text/html", "1 KB"] };
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: head("Hunter") + `<div class="lf-hero"><h2>Fresh bread at your door 🥖</h2><a class="lf-btn" data-href="${W}/profile">Your profile</a></div>` + foot, src: src("Loafly", ["<h2>Fresh bread at your door</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/profile": (q, st, url) => { const up = st.files || []; return { title: "Profile",
      html: head("Hunter") + `<div class="lf-pad lf-form"><h2>Change your photo 🖼️</h2><div class="lf-ava">${up.includes("croissant.jpg") ? "🥐" : "🙂"}</div><p class="lf-muted">Pick a file from your computer:</p><div class="lf-files">${Object.entries(files).map(([n, [e, t, s]]) => `<button class="lf-file" data-act="upload" data-file="${n}"><i>${e}</i><b>${n}</b><small>${s}</small></button>`).join("")}</div>${up.length ? `<p class="lf-muted" style="margin-top:14px">Your uploads:</p><ul class="lf-ups">${up.map((n) => `<li><a data-href="${W}/uploads/${n}">${W}/uploads/${n}</a></li>`).join("")}</ul>` : ""}</div>` + foot,
      src: src("Profile", ["<form action=\"/api/avatar/upload\" enctype=\"multipart/form-data\">", "  <input type=\"file\" name=\"photo\">", "</form>"]), net: [doc(url)], log: [], cookies: cookiesIn }; },
    "www.loafly.test/uploads/my-page.html": (q, st, url) => (st.files || []).includes("my-page.html") ? ({ title: "my-page.html", say: "hosted",
      html: `<div class="lf-pad"><div class="pinrow">${pinBtn("hosted")}</div><h2>👋 Hello from Hunter!</h2><p>This harmless test page is now hosted on <b>www.loafly.test</b>.</p></div>`,
      src: ["<h2>Hello from Hunter!</h2>", "<p>This harmless test page is now hosted on www.loafly.test.</p>"],
      net: [{ m: "GET", url, st: 200, type: "document", res: [{ t: "content-type: text/html", clue: "hosted" }, "x-served-by: www.loafly.test"] }], log: [], cookies: cookiesIn }) : null,
    "www.loafly.test/uploads/bread-notes.txt": (q, st, url) => (st.files || []).includes("bread-notes.txt") ? ({ title: "bread-notes.txt", raw: true, html: `<pre class="lf-raw">Note to self: buy more flour. 🌾</pre>`, src: ["Note to self: buy more flour."], net: [{ m: "GET", url, st: 200, type: "document", res: ["content-type: text/plain"] }], log: [] }) : null,
    "www.loafly.test/uploads/croissant.jpg": (q, st, url) => (st.files || []).includes("croissant.jpg") ? ({ title: "croissant.jpg", raw: true, html: `<div class="lf-404"><h2 style="font-size:90px">🥐</h2></div>`, src: ["(JPEG image)"], net: [{ m: "GET", url, st: 200, type: "image", res: ["content-type: image/jpeg"] }], log: [] }) : null
  } });
  function act(name, data, st) {
    if (name !== "upload" || !files[data.file]) return null;
    const f = data.file, [, type] = files[f]; st.files = [...new Set([...(st.files || []), f])];
    const isImg = f.endsWith(".jpg");
    return { go: W + "/profile", toast: `⬆️ Uploaded ${f}`, say: isImg ? null : "hostedseen", net: [{ m: "POST", url: "https://api.loafly.test/api/avatar/upload", st: 200, type: "fetch", reqH: ["content-type: multipart/form-data"], req: [`filename="${f}"`, `content-type: ${type}`, "(file contents)"], res: ["content-type: application/json", { t: "access-control-allow-origin: https://www.loafly.test", clue: "corsok" }], body: [isImg ? { t: '{"saved":"/uploads/croissant.jpg","resized":"256x256"}', clue: "resize" } : { t: `{"saved":"/uploads/${f}"}`, clue: "anytype" }] }] };
  }
  return { page, act };
})();

/* ================= CASE 10: Launch Night ================= */
GAME.case10 = {
  n: 10,
  start: W + "/",
  letter: letter([
    "It's Friday, 7pm. We go live at 9.",
    "Can you do one last sweep? Check that your old fixes are holding, and look at the shiny new Status page we added an hour ago.",
    "If you find anything, tell me immediately. I'll be the one stress-eating croissants. 🥐"
  ], { subject: "🚨 Launch night sweep", outScope: ["pay.loafly.test (PayNest)", "Using any secret you find", "Anything that slows the site down"] }),
  quiz: [
    { q: "You find a live payment key. Do you test what it can do?", opts: [["yes", "Just once, to confirm it's live"], ["no", "Never. Report it so they rotate it"]], answer: "no", why: ["Using a leaked key, even once, is unauthorized access.", "Exactly. Seeing it is enough."] },
    { q: "It's launch night and you find something serious. When do you report?", opts: [["now", "Right away, with clear steps"], ["later", "After launch, so I don't spoil the party"]], answer: "now", why: ["Waiting could mean the bug goes live with thousands of customers.", "Yes. Fast and clear beats polite and late."] }
  ],
  intro: ["Final case. Everything you've learned: read the scope, investigate, prove it cleanly, report fast, help fix it.", "Start on the homepage. New things are where new bugs live."],
  hints: [
    "Your old fixes look fine. The new thing is the Status page, linked in the footer.",
    "Open the /v1/status request in Network. Read every field.",
    "View the Status page's source too. Someone left a note."
  ],
  clues: {
    env: { label: "Status API exposes live secrets", icon: "🔐", real: true, why: "The PayNest secret key and the database password, readable by anyone." },
    todo: { label: "Source TODO: lock /status before launch", icon: "📝", real: true, why: "The team knew it needed locking and forgot." },
    fixed: { label: "/staging-notes/ now returns 404", icon: "🩹", real: false, why: "That's your case 1 fix holding. Good news, not a bug." },
    allgood: { label: "Status page says 'All systems go'", icon: "🟢", real: false, why: "A cheerful status message isn't a security claim either way." }
  },
  chat: {
    start: "Launch night. 🌙 Check your old fixes first, then hunt for anything new.",
    fixed: "Your case 1 fix is holding. Nice. That's not a bug though. 🩹",
    ghost: "ghostbyte just posted in the crew chat: 'gg on the last nine. this one's mine.' 😤 Move fast, but don't skip steps.",
    env: "That's the live payment key. And the database password. On launch night. 😱 Pin it, don't touch it.",
    todo: "They KNEW. It's on their TODO list. 📝",
    allgood: "'All systems go' is the status page being optimistic. Not a bug.",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "That's it. Report it NOW. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["leak", "Sensitive data exposure: the status endpoint hands out live secrets"], ["bac", "Broken access control"], ["xss", "Cross-site scripting"], ["none", "Nothing, status pages are public"]], answer: "leak", miss: {
      bac: "The page is public on purpose. The problem is WHAT it says.",
      xss: "No code is running. Secrets are just sitting there.",
      none: "Status pages are public. Payment keys and passwords are not." } },
    need: ["env", "todo"],
    q3: { q: "Why should Loafly care?", opts: [["keys", "Anyone can copy Loafly's payment secret and database password, which could mean stolen money and customer data on launch night."], ["uptime", "The status page could show the wrong uptime."], ["ghost", "ghostbyte might find it first."]], answer: "keys", miss: {
      uptime: "Wrong uptime is embarrassing. Leaked keys are catastrophic.",
      ghost: "Ha. Bragging rights aside, think about customers and money." } },
    win: "Sensitive data exposure: live secrets on a public endpoint, proven without using a single one. Report it now."
  },
  report: {
    bug: "Sensitive data exposure",
    fix: "Make /v1/status return only a simple status, lock anything detailed behind admin login, and rotate every exposed secret right away.",
    titleEx: "Public /v1/status endpoint exposes the PayNest secret key and database password",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: ["api.loafly.test", "www.loafly.test"],
    oosAssets: { "pay.loafly.test": "The leaked key is PayNest's, but the leak is on Loafly's API. Don't touch pay.loafly.test." },
    sev: { ok: ["High", "Critical"], why: "Live payment and database secrets in public are Critical." },
    steps: [
      ["s1", "Open the new Status page on www.loafly.test"],
      ["s2", "In Network, open the /v1/status response"],
      ["s3", "It contains live secrets: the PayNest key and the database password"],
      ["s4", "The page source has a TODO to lock /status before launch"],
      ["x1", "Use the PayNest key to see what it can do"],
      ["x2", "Log in to the database to prove the password works"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Never use leaked secrets, not even to check. Report it and let Loafly rotate them.", x2: "Logging in with a leaked password is unauthorized access. Seeing it is the proof." },
    triaged: "Reproduced at 7:42pm. Pulling the endpoint now. What else do we need to do before 9?"
  },
  patch: {
    file: "api/status.js",
    lines: [
      { id: "body", opts: ["app.get(\"/v1/status\", (req, res) => res.json({ ok: true, uptime, env: process.env }));", "app.get(\"/v1/status\", (req, res) => res.json({ ok: true, uptime }));", "app.get(\"/v1/status\", (req, res) => res.json({ ok: true, uptime, env: Object.keys(process.env) }));"], good: 1, pass: "/v1/status returns only ok and uptime", fails: { 0: "Every environment variable is still public", 2: "Variable names still map out the system. A status page needs status only" } },
      { id: "admin", opts: ["// detailed diagnostics: none", "app.get(\"/admin/diagnostics\", requireAdmin, diagnostics); // details live behind login", "app.get(\"/v1/diagnostics\", diagnostics); // a new, secret URL"], good: 1, pass: "Detailed diagnostics now need an admin login", fails: { 0: "The team will just add the details back next week. Give them a safe place", 2: "A 'secret' URL is still public. Security by obscurity isn't security" } },
      { id: "rotate", opts: ["// secrets stay the same", "rotateSecrets([\"PAYNEST_SECRET\", \"DB_PASSWORD\"]); // they were exposed, so replace them", "// secrets stay the same, the endpoint is fixed now"], good: 1, pass: "Exposed secrets rotated before 9pm", fails: { 0: "Anyone could have copied them already. Exposed secrets must be rotated", 2: "Fixing the endpoint doesn't un-leak the secrets. Rotate them" } }
    ]
  },
  outro: {
    juno: "Loafly launched at 9:00 sharp. Zero incidents. Mara wants the Night Owls on retainer. And ghostbyte? They asked to join the crew. Welcome aboard, rival. 😄🦉",
    card: { emoji: "🌙", name: "Launch Night Hero", line: "Read the scope, prove it cleanly, report fast, help fix it. That's the whole job." },
    real: { label: "Keep going: every free lab on PortSwigger's Web Security Academy", url: "https://portswigger.net/web-security/all-labs" },
    tease: ""
  }
};
GAME.case10.site = (() => {
  const statusBody = ["{", '  "ok": true,', '  "uptime": "00:41:12",', '  "version": "1.0.0",', '  "env": {', '    "NODE_ENV": "production",', ...['    "PAYNEST_SECRET": "sk_live_THIS_IS_A_GAME_9f2a",', '    "DB_URL": "postgres://loafly_app:CroissantsAt4am@db-internal-01.loafly.lan/loafly_prod",', '    "ADMIN_EMAIL": "mara@loafly.test"'].map((t) => ({ t, clue: "env" })), "  }", "}"];
  const lfoot = `<div class="lf-foot"><span>© 2026 Loafly · <a data-href="${W}/status">System status</a></span><span>Payments by <a data-href="https://pay.loafly.test/">PayNest</a></span></div>`;
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly",
      html: head() + `<div class="lf-hero"><h2>🎉 We're live (almost)!</h2><p>Doors open at 9pm. Fresh bread by 7am tomorrow.</p><a class="lf-btn" data-href="${W}/menu">See the menu</a></div>` + lfoot,
      src: src("Loafly", ["<h2>We're live (almost)!</h2>", "<footer><a href=\"/status\">System status</a></footer>"]), net: [doc(url)], log: ["[loafly] build 1.0.0"], cookies: cookiesOut }),
    "www.loafly.test/menu": (q, st, url) => ({ title: "Menu", html: head() + `<div class="lf-pad"><h2>Tonight's menu</h2><div class="lf-menu">${Object.entries(GAME.LF.items).map(([id, [e, n, p]]) => `<div class="lf-item"><i>${e}</i><b>${n}</b><span>$${p.toFixed(2)}</span></div>`).join("")}</div></div>` + lfoot, src: src("Menu", ["<h2>Tonight's menu</h2>"]), net: [doc(url)], log: ["[loafly] build 1.0.0"], cookies: cookiesOut }),
    "www.loafly.test/robots.txt": (q, st, url) => ({ title: "robots.txt", raw: true, html: `<pre class="lf-raw">User-agent: *\nDisallow: /checkout/thanks</pre>`, src: ["User-agent: *", "Disallow: /checkout/thanks"], net: [doc(url, { res: ["content-type: text/plain"] })], log: [] }),
    "www.loafly.test/staging-notes": (q, st, url) => ({ title: "404", say: "fixedseen", html: `<div class="lf-404"><h2>404 🍞</h2><p>This loaf doesn't exist.</p>${pinBtn("fixed")}</div>`, src: ["<h1>404 Not Found</h1>"], net: [{ m: "GET", url, st: 404, type: "document", clue: "fixed" }], log: [] }),
    "www.loafly.test/menu/item": (q, st, url) => ({ title: "Error", html: `<div class="lf-404"><h2>Something went wrong 🫠</h2><p>Ref 7f3a</p></div>`, src: ["<h2>Something went wrong</h2>"], net: [{ m: "GET", url, st: 500, type: "document", body: ["Something went wrong. Ref 7f3a"] }], log: [] }),
    "www.loafly.test/status": (q, st, url) => ({ title: "Status", say: "ghost",
      html: head() + `<div class="lf-pad"><h2>System status</h2><p class="lf-status">🟢 All systems go ${pinBtn("allgood")}</p><p class="lf-muted">Uptime and version are fetched live from our API.</p></div>` + lfoot,
      src: src("Status", ["<h2>System status</h2>", { t: "<!-- TODO: lock /status behind admin before launch!! -->", clue: "todo" }, "<p id=\"status\">All systems go</p>", "<script>fetch(\"https://api.loafly.test/v1/status\")</script>"]),
      net: [doc(url), { m: "GET", url: A + "/v1/status", st: 200, type: "fetch", res: ["content-type: application/json"], body: statusBody }], log: ["[loafly] build 1.0.0"], cookies: cookiesOut })
  } });
  return { page };
})();
GAME.case10.chat.fixedseen = "That old notes page is a 404 now. Your fix held. 🩹";
})();
