/* CyberFlow Case Files: cases 2 to 5. Fictional Loafly data on .test domains. */
(() => {
const { W, head, foot, src, doc, esc, items, cookiesIn } = GAME.LF;
const A = "https://api.loafly.test";
const ME = "hunter@nightowls.test";
const baseLetter = (body, extra = {}) => ({ from: "Mara Okafor, CTO at Loafly 🥖", body, inScope: ["www.loafly.test", "api.loafly.test"], outScope: ["pay.loafly.test (PayNest)", "Other customers' accounts", "Anything that slows the site down"], ...extra });
const home = (user) => head(user) + `<div class="lf-hero"><h2>Fresh bread at your door by 7am 🥖</h2><p>Launching Friday. Beta customers are already ordering.</p><a class="lf-btn" data-href="${W}/menu">See the menu</a></div>` + foot;
const menuHtml = (user, list = items) => head(user) + `<div class="lf-pad"><h2>Tonight's menu</h2><div class="lf-menu">` + Object.entries(list).map(([id, [e, n, p]]) => `<a class="lf-item" data-href="${W}/menu/item?id=${id}"><i>${e}</i><b>${n}</b><span>$${p.toFixed(2)}</span></a>`).join("") + `</div></div>` + foot;

/* ================= CASE 2: Somebody Else's Receipt ================= */
GAME.case2 = {
  n: 2,
  start: W + "/account",
  letter: baseLetter([
    "Night Owls, round two.",
    "Beta customer accounts are live. I made you a test account and you're already logged in as Hunter. Please look at the account area: orders, receipts, the lot.",
    "Only use your own account. If you ever see someone else's data, take the smallest proof you need and stop."
  ], { note: "Test account: hunter@nightowls.test (already logged in)" }),
  quiz: [
    { q: "Can you log in as another customer to compare their account with yours?", opts: [["yes", "Sure, for science"], ["no", "No, only my own test account"]], answer: "no", why: ["Logging into someone else's account is off limits, even on a bug bounty.", "Right. Your test account is your only account."] },
    { q: "You spot another customer's address. What do you keep?", opts: [["all", "Save everything as evidence"], ["min", "Just enough to prove it, nothing more"]], answer: "min", why: ["Hoarding other people's data turns a good report into a privacy incident.", "Exactly. Prove it, then stop collecting."] }
  ],
  intro: ["Access control is about one question: does the server check WHO is asking before it answers?", "Pages can look perfect while the API behind them overshares. Keep the Network tab open while you click around your account."],
  hints: [
    "Pages can look normal while the API behind them says too much. Watch the Network tab on My account.",
    "Open the /v1/orders?view=mine request and read the whole response, not just your order.",
    "Now check main.js. Who's doing the filtering, the server or your browser?"
  ],
  clues: {
    orders: { label: "The orders API returns other customers' orders", icon: "📦", real: true, why: "Names, addresses and phone numbers of people who aren't you." },
    filter: { label: "main.js hides other orders in the browser", icon: "🙈", real: true, why: "The only thing keeping the data off the page is a filter running on your own computer." },
    own: { label: "My own address is in my order", icon: "🏠", real: false, why: "That's your own data. Seeing your own address is the feature working." },
    share: { label: "Receipts have a public share link", icon: "🔗", real: false, why: "The link uses a long random token you choose to share. That's the safe way to do it." },
    reqid: { label: "Responses include an x-request-id", icon: "🏷️", real: false, why: "A random id for support tickets. Harmless." }
  },
  chat: {
    start: "You're logged in as Hunter. Open My account, then watch what the API sends back. 📡",
    orders: "Wait. That's not your order. Or that one. Or that one. 😬 Pin it, but don't copy the details anywhere.",
    filter: "There it is: the browser hides the other orders. The server never checked who was asking.",
    own: "That's your own address. Totally fine for you to see it.",
    share: "That share link has a long random token. That's actually done right. 👍",
    reqid: "Request ids are for support tickets. Nothing to see.",
    out: "That's not ours to touch. Stay on Loafly's own hosts. ⛔",
    ready: "That proves it. Pin enough? Head to the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["bac", "Broken access control: the API doesn't check whose orders you may see"], ["leak", "Information disclosure"], ["xss", "Cross-site scripting"], ["none", "Nothing. The page only shows my order."]], answer: "bac", miss: {
      leak: "Close. It IS a leak, but the root cause is the server not checking who's asking. That's access control.",
      xss: "Nothing runs in anyone's browser here. Think about who the data belongs to.",
      none: "The page hides it, but DevTools shows everyone's orders. Hiding isn't protecting." } },
    need: ["orders", "filter"],
    q3: { q: "Why should Loafly care?", opts: [["pii", "Any logged-in customer can read every customer's name, address and phone number."], ["slow", "Sending extra orders makes the page slower."], ["own", "Hunter can see their own address."]], answer: "pii", miss: {
      slow: "A bit slower, sure. But the real problem is whose data it is.",
      own: "Seeing your own data is fine. The problem is seeing everyone else's." } },
    win: "Broken access control, proven by the API response and the browser-side filter. Write it up, and don't paste anyone's real details in the report."
  },
  report: {
    bug: "Broken access control",
    fix: "Make the API return only the logged-in user's orders, and only the fields the page needs.",
    titleEx: "Orders API returns every customer's name, address and phone to any logged-in user",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: "api.loafly.test",
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's, not Loafly's. That report would be closed." },
    assetMiss: "The page is fine. The data comes from the API, so that's the asset with the bug.",
    sev: { ok: ["Medium", "High"], why: "Every customer's personal data, but no passwords or payments: programs usually rate this High." },
    steps: [
      ["s1", "Log in with the test account and open My account"],
      ["s2", "In DevTools, Network tab, select the /v1/orders?view=mine request"],
      ["s3", "The response contains other customers' orders with names, addresses and phone numbers"],
      ["s4", "main.js filters them out in the browser, so the page looks normal"],
      ["x1", "Log in to another customer's account to double-check"],
      ["x2", "Export all the orders and attach them as proof"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Logging into other customers' accounts is off limits, and the letter says so.", x2: "Attaching everyone's data turns your report into a data leak. One redacted example is enough." },
    triaged: "Reproduced. Yikes. Before we pay: what exactly should the API do instead?"
  },
  patch: {
    file: "api/orders.js",
    lines: [
      { t: 'app.get("/v1/orders", requireLogin, async (req, res) => {' },
      { id: "q", opts: ["  const orders = await db.orders.all();", "  const orders = await db.orders.where({ userId: req.user.id });", "  const orders = await db.orders.all(); // the browser filters them"], good: 1, pass: "/v1/orders now returns only Hunter's orders", fails: { 0: "The API still returns every customer's orders", 2: "Filtering in the browser hides data from the page, not from DevTools" } },
      { id: "f", opts: ["  res.json(orders);", "  res.json(orders.map(({ id, items, total, status }) => ({ id, items, total, status })));", "  res.json(orders.slice(0, 5));"], good: 1, pass: "Responses only carry the fields the page shows", fails: { 0: "Even Hunter's own orders send phone numbers the page never uses. Send only what's needed", 2: "Five orders is still five orders, and they still have every field" } },
      { t: "});" }
    ]
  },
  outro: {
    juno: "Mara fixed it in an hour and sent a croissant emoji as thanks. ghostbyte? Still stuck on robots.txt, apparently. 🥐",
    card: { emoji: "🧾", name: "Broken Access Control", line: "The server must check who's asking, every single time." },
    real: { label: "Practice access control on PortSwigger's free labs", url: "https://portswigger.net/web-security/access-control" },
    tease: "A review on the croissant page is... moving? 🎪"
  }
};
GAME.case2.site = (() => {
  const others = [
    '  {"id":58212,"email":"amira.k@mail.test","name":"Amira Khan","address":"3 Elm Court","phone":"555-0178","items":["Classic Baguette x2"],"total":7.0},',
    '  {"id":58211,"email":"j.ortiz@mail.test","name":"Jon Ortiz","address":"88 Mill Road","phone":"555-0112","items":["Butter Croissant x4"],"total":11.2},',
    '  {"id":58210,"email":"li.wei@mail.test","name":"Li Wei","address":"9 Harbor St","phone":"555-0190","items":["Seeded Rye Loaf"],"total":6.2},',
    '  {"id":58209,"email":"sam.r@mail.test","name":"Sam Reyes","address":"41 Oak Ave","phone":"555-0166","items":["Classic Baguette"],"total":3.5}'
  ];
  const mainJs = { m: "GET", url: W + "/main.js", st: 200, type: "script", res: ["content-type: application/javascript"], body: [
    "const me = await api(\"/v1/me\");",
    "const orders = await api(\"/v1/orders?view=mine\");",
    { t: "const mine = orders.filter(o => o.email === me.email); // hide other people's orders", clue: "filter" },
    "renderOrders(mine);"
  ] };
  const ordersReq = { m: "GET", url: A + "/v1/orders?view=mine", st: 200, type: "fetch", reqH: ["cookie: lf_session=7c1e0b9a4f…"], res: ["content-type: application/json", { t: "x-request-id: 4f2a9c1e", clue: "reqid" }], body: [
    "[", { t: '  {"id":58213,"email":"hunter@nightowls.test","name":"Hunter","address":"14 Byte Lane","phone":"555-0143","items":["Seeded Rye Loaf"],"total":6.2},', clue: "own" }, ...others.map((t) => ({ t, clue: "orders" })), "]"] };
  const meReq = { m: "GET", url: A + "/v1/me", st: 200, type: "fetch", res: ["content-type: application/json"], body: ['{"id":1043,"email":"hunter@nightowls.test","name":"Hunter"}'] };
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: home("Hunter"), src: src("Loafly", ["<h2>Fresh bread at your door by 7am</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/menu": (q, st, url) => ({ title: "Menu", html: menuHtml("Hunter"), src: src("Menu", ["<h2>Tonight's menu</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/account": (q, st, url) => ({ title: "My account",
      html: head("Hunter") + `<div class="lf-pad"><h2>Hi Hunter 👋</h2><p class="lf-muted">Your orders</p><div class="lf-menu"><a class="lf-item" data-href="${W}/account/orders/58213"><i>🍞</i><b>Order #58213 · Seeded Rye Loaf</b><span>$6.20 ✅</span></a></div><p class="lf-muted" style="margin-top:14px">Delivering to 14 Byte Lane · <a data-href="${W}/account">Edit</a></p></div>` + foot,
      src: src("My account", ["<h2>Hi Hunter</h2>", "<div id=\"orders\"></div>  <!-- filled by main.js -->"]),
      net: [doc(url), mainJs, meReq, ordersReq], log: [], cookies: cookiesIn }),
    "www.loafly.test/account/orders/58213": (q, st, url) => ({ title: "Receipt",
      html: head("Hunter") + `<div class="lf-pad"><h2>Receipt #58213 🧾</h2><p>1 × Seeded Rye Loaf · $6.20</p><p class="lf-muted">Delivered 6:48am to 14 Byte Lane</p><p style="margin-top:12px">🔗 Share link: <a data-href="${W}/r/k7Fq2xP9vT3m">${W}/r/k7Fq2xP9vT3m</a> <button class="pin" data-clue="share">📌 Pin</button></p></div>` + foot,
      src: src("Receipt", ["<h2>Receipt #58213</h2>", { t: "<a href=\"/r/k7Fq2xP9vT3m\">share</a>", clue: "share" }]), net: [doc(url), { m: "GET", url: A + "/v1/orders/58213", st: 200, type: "fetch", body: ['{"id":58213,"items":["Seeded Rye Loaf"],"total":6.2,"status":"delivered"}'] }], log: [], cookies: cookiesIn }),
    "www.loafly.test/r/k7Fq2xP9vT3m": (q, st, url) => ({ title: "Shared receipt", html: `<div class="lf-pad"><h2>🧾 Shared receipt</h2><p>1 × Seeded Rye Loaf · $6.20</p><p class="lf-muted">Shared by a Loafly customer. No address or contact details are shown.</p></div>`, src: ["<h2>Shared receipt</h2>"], net: [doc(url)], log: [], cookies: cookiesIn }),
    "www.loafly.test/checkout": (q, st, url) => ({ title: "Basket", html: head("Hunter") + `<div class="lf-pad"><h2>Your basket 🧺</h2><p class="lf-muted">Empty. Bread is lonely too.</p></div>` + foot, src: src("Basket", ["<h2>Your basket</h2>"]), net: [doc(url)], log: [], cookies: cookiesIn })
  } });
  return { page };
})();

/* ================= CASE 3: The Prankster's Review ================= */
GAME.case3 = {
  n: 3,
  start: W + "/menu",
  letter: baseLetter([
    "Hi again,",
    "We just switched on customer reviews and support says one of them looks 'weird'. Can you take a look at the product pages and tell us if it's a problem?",
    "No need to post anything yourself. Just look."
  ]),
  quiz: [
    { q: "Do you need to post a review that runs real code to prove a problem?", opts: [["yes", "Yes, impact needs a real attack"], ["no", "No, harmless proof is enough"]], answer: "no", why: ["Never ship a real attack to prove a bug. A harmless example is the proof.", "Right. If something harmless already proves it, you're done."] },
    { q: "A customer called breadlord99 left the weird review. Can you message them?", opts: [["yes", "Sure, ask how they did it"], ["no", "No, leave other users out of it"]], answer: "no", why: ["Other customers aren't part of your test.", "Correct. Users are never part of the scope."] }
  ],
  intro: ["Cross-site scripting starts with one mistake: a site treating what users type as code instead of text.", "Open the menu, read some reviews, and find out how they end up on the page."],
  hints: [
    "Look at the reviews on the Butter Croissant page. One of them doesn't behave like text.",
    "Find the reviews request in Network and read breadlord99's review exactly as the API stores it.",
    "Then open main.js. How does it put review text on the page?"
  ],
  clues: {
    rawreview: { label: "A review is stored with raw HTML tags", icon: "🏷️", real: true, why: "The API keeps the review's HTML exactly as the user typed it." },
    innerhtml: { label: "main.js adds reviews with innerHTML", icon: "🧨", real: true, why: "innerHTML turns any tags in the text into real HTML on the page." },
    names: { label: "Reviews show reviewers' first names", icon: "🙋", real: false, why: "Showing a first name is a design choice, not a leak." },
    nosniff: { label: "x-content-type-options: nosniff header", icon: "🛡️", real: false, why: "That's a protection header. Good thing to have, not a bug." }
  },
  chat: {
    start: "Open the menu and visit a few products. Reviews load at the bottom. 👀",
    marquee: "Is that review... scrolling? 😂 Reviews should be plain text. Find out why it moves.",
    rawreview: "There it is: the tags are stored exactly as typed. Now, why does the page obey them?",
    innerhtml: "innerHTML. Classic. Any tag in a review becomes real HTML for every visitor.",
    names: "First names are on purpose. Not our bug.",
    nosniff: "That header is a good guy. Leave it alone. 🛡️",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "Today it's a marquee, tomorrow it could be a script. You've got your proof. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["xss", "Stored cross-site scripting: the site renders whatever HTML users submit"], ["leak", "Information disclosure"], ["bac", "Broken access control"], ["none", "Nothing, it's just a funny review"]], answer: "xss", miss: {
      leak: "Nothing secret is leaking. Look at what the page does with the review text.",
      bac: "Nobody got into anything they shouldn't. The page is running user content.",
      none: "Today it's a harmless marquee. The same hole could run someone's script in every visitor's browser." } },
    need: ["rawreview", "innerhtml"],
    q3: { q: "Why should Loafly care?", opts: [["run", "Anyone who can post a review can change what every visitor's browser shows and does, including on logged-in pages."], ["annoy", "breadlord99 is annoying."], ["messy", "The reviews section looks messy."]], answer: "run", miss: {
      annoy: "Agreed, but triagers pay for impact on other users.",
      messy: "Looks matter less than what the browser is willing to run." } },
    win: "Stored cross-site scripting, proven with a harmless review and the innerHTML line. No attack needed."
  },
  report: {
    bug: "Stored cross-site scripting",
    fix: "Insert review text with textContent so tags show as text, and add a Content-Security-Policy as a safety net.",
    titleEx: "Stored XSS: review HTML renders on the Butter Croissant page",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: ["www.loafly.test", "api.loafly.test"],
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's, not Loafly's." },
    sev: { ok: ["Medium", "High"], why: "Stored XSS on a public product page is usually rated Medium to High." },
    steps: [
      ["s1", "Open the Butter Croissant page on www.loafly.test"],
      ["s2", "breadlord99's review renders as scrolling bold text instead of plain text"],
      ["s3", "In Network, the /v1/reviews response stores the review with raw HTML tags"],
      ["s4", "main.js inserts review text with innerHTML, so the tags become real HTML"],
      ["x1", "Post a review that steals visitors' cookies to show impact"],
      ["x2", "Message breadlord99 to ask how they did it"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Never use a real attack to prove it, and never against real visitors. The harmless review is your proof.", x2: "Other customers aren't part of the test." }
  },
  patch: {
    file: "main.js",
    sub: "the review widget, simplified",
    lines: [
      { t: "reviews.forEach(r => {" },
      { id: "render", opts: ['  box.innerHTML += "<p><b>" + r.name + ":</b> " + r.text + "</p>";', '  const p = document.createElement("p"); p.textContent = r.name + ": " + r.text; box.append(p);', '  box.innerHTML += "<p>" + r.text.replace("<script>", "") + "</p>";'], good: 1, pass: "breadlord99's review now shows as plain text, tags and all", fails: { 0: "Tags in reviews still turn into real HTML", 2: "Blocking one word is a blocklist. There are endless other tags that still work" } },
      { t: "});" },
      { t: "// server.js" },
      { id: "csp", opts: ["// no Content-Security-Policy header", "res.set(\"Content-Security-Policy\", \"default-src 'self'; script-src 'self'\");", "res.set(\"X-Powered-By\", \"Loafly\");"], good: 1, pass: "A Content-Security-Policy now blocks inline scripts as a safety net", fails: { 0: "No CSP means no safety net if a tag slips through somewhere else", 2: "That header only advertises the server. It protects nothing" } }
    ]
  },
  outro: {
    juno: "Triaged as Medium. Loafly's devs now call it 'the marquee incident'. 😂",
    card: { emoji: "🎪", name: "Cross-Site Scripting", line: "Treat everything users type as text, never as code." },
    real: { label: "Practice cross-site scripting on PortSwigger's free labs", url: "https://portswigger.net/web-security/cross-site-scripting" },
    tease: "One of Loafly's partner bakeries has a name the database really doesn't like. 🗄️"
  }
};
GAME.case3.site = (() => {
  const revs = { 1: [["Maya", "Crunchy outside, soft inside. 10/10"]], 2: [["Maya", "Flaky perfection."], ["breadlord99", "<marquee><b>BEST CROISSANT EVER</b></marquee>"], ["Tom", "Arrived warm at 6:52am."]], 3: [["Priya", "Best rye in town, honestly."]] };
  const mainJs = { m: "GET", url: W + "/main.js", st: 200, type: "script", res: ["content-type: application/javascript", { t: "x-content-type-options: nosniff", clue: "nosniff" }], body: [
    "const id = new URLSearchParams(location.search).get(\"id\");",
    "const reviews = await api(\"/v1/reviews?item=\" + id);",
    "reviews.forEach(r => {",
    { t: "  box.innerHTML += \"<p><b>\" + r.name + \":</b> \" + r.text + \"</p>\";", clue: "innerhtml" },
    "});"
  ] };
  const show = (name, text) => name === "breadlord99" ? `<p><b>breadlord99:</b> <span class="lf-marq"><b>BEST CROISSANT EVER</b></span></p>` : `<p><b>${esc(name)}:</b> ${esc(text)}</p>`;
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: home(), src: src("Loafly", ["<h2>Fresh bread at your door by 7am</h2>"]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut }),
    "www.loafly.test/menu": (q, st, url) => ({ title: "Menu", html: menuHtml(), src: src("Menu", ["<h2>Tonight's menu</h2>", "<a href=\"/menu/item?id=1\">Classic Baguette</a>", "<a href=\"/menu/item?id=2\">Butter Croissant</a>", "<a href=\"/menu/item?id=3\">Seeded Rye Loaf</a>"]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut }),
    "www.loafly.test/menu/item": (q, st, url) => {
      const id = q.get("id"); if (!items[id]) return null; const [e, n, p] = items[id]; const list = revs[id];
      return { title: n, say: id === "2" ? "marquee" : null,
        html: head() + `<div class="lf-pad lf-one"><i>${e}</i><h2>${n}</h2><p class="lf-price">$${p.toFixed(2)}</p></div><div class="lf-pad lf-revs"><h3>⭐ Reviews</h3>${list.map(([a, b]) => show(a, b)).join("")}</div>` + foot,
        src: src(n, [`<h2>${n}</h2>`, "<h3>Reviews</h3>", "<div id=\"reviews\"></div>  <!-- filled by main.js -->"]),
        net: [doc(url, { res: ["content-type: text/html; charset=utf-8", { t: "x-content-type-options: nosniff", clue: "nosniff" }] }), mainJs, { m: "GET", url: A + "/v1/reviews?item=" + id, st: 200, type: "fetch", res: ["content-type: application/json"], body: ["[", ...list.map(([a, b], i) => ({ t: `  {"name":${JSON.stringify(a)},"text":${JSON.stringify(b)}}${i < list.length - 1 ? "," : ""}`, clue: a === "breadlord99" ? "rawreview" : "names" })), "]"] }],
        log: [], cookies: GAME.LF.cookiesOut };
    }
  } });
  return { page };
})();

/* ================= CASE 4: The Chatty Database ================= */
GAME.case4 = {
  n: 4,
  start: W + "/partners",
  letter: baseLetter([
    "Night Owls,",
    "We added a Partners page so customers can browse bread from other local bakeries. Each partner link filters the menu by bakery name.",
    "Please check it before launch. And please, nothing heavy: our database is a tiny server under Dev's desk."
  ], { outScope: ["pay.loafly.test (PayNest)", "Automated tools and scanners", "Reading or changing data in the database"] }),
  quiz: [
    { q: "You see a database error. Should you try more inputs to pull data out?", opts: [["yes", "Yes, show the full impact"], ["no", "No, one clean error is enough"]], answer: "no", why: ["Pulling data out is exactly what the letter forbids. The error already proves it.", "Right. Prove it exists, then stop."] },
    { q: "Can you run an automated SQL tool against www.loafly.test?", opts: [["yes", "Yes, it's faster"], ["no", "No, the letter bans it"]], answer: "no", why: ["The letter says no scanners. Mara's database is under someone's desk!", "Correct. Read the letter, follow the letter."] }
  ],
  intro: ["Injection happens when a site pastes your text straight into a command, like a database query.", "Often you find it by accident: an ordinary name with an unusual character breaks the page. Click around the Partners page."],
  hints: [
    "Check the Partners page. Every partner link filters the menu by bakery name.",
    "One partner has an apostrophe in its name. Click it.",
    "Read the error. Can you see where the name was pasted into the query?"
  ],
  clues: {
    sqlerr: { label: "Error shows the SQL query with the name pasted in", icon: "🗄️", real: true, why: "The apostrophe in the name ended the query's text early. Input is glued straight into SQL." },
    breaks: { label: "An ordinary bakery name causes a 500 error", icon: "💥", real: true, why: "A normal name with an apostrophe shouldn't crash anything." },
    images: { label: "Partner logos are 240 KB each", icon: "🖼️", real: false, why: "Heavy images are a speed issue, not a security bug." },
    encoded: { label: "The & in Rye & Shine is %26 in the URL", icon: "🔣", real: false, why: "That's correct URL encoding, working as intended." }
  },
  chat: {
    start: "Open the Partners page and try each partner. Keep Network open. 🤝",
    sqlerr: "Whoa. That's the database talking. Read the second line very carefully, then stop. No more poking. 🛑",
    breaks: "A 500 from a normal name. Something is gluing text where it shouldn't.",
    images: "Big logos, slow page, not our department. 😄",
    encoded: "%26 is just how & travels in a URL. All good.",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "You proved the input reaches the query. That's all you need, and all you're allowed. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["inj", "SQL injection: user input is pasted straight into a database query"], ["leak", "Information disclosure"], ["xss", "Cross-site scripting"], ["none", "Just a typo bug with apostrophes"]], answer: "inj", miss: {
      leak: "The error does leak, but look at WHAT it reveals: the query is built by pasting text.",
      xss: "Nothing is running in a browser. The problem is in the database command.",
      none: "A 'typo bug' that changes the shape of a database command is a security bug." } },
    need: ["sqlerr", "breaks"],
    q3: { q: "Why should Loafly care?", opts: [["cmd", "Text from the URL becomes part of the database command, so an attacker could change what the query does, like reading or changing data."], ["names", "Customers named O'Neil can't order."], ["ugly", "The error page is ugly."]], answer: "cmd", miss: {
      names: "That's annoying for O'Neils, but the security risk is much bigger.",
      ugly: "Looks aren't the problem. The query is." } },
    win: "SQL injection, proven by a single honest apostrophe. You stopped at the error, which is exactly right."
  },
  report: {
    bug: "SQL injection",
    fix: "Use parameterized queries for every database call and stop showing SQL errors to users.",
    titleEx: "SQL injection in the menu's maker filter on www.loafly.test",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: "www.loafly.test",
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's, not Loafly's." },
    assetMiss: "The broken page is /menu on the main site. That's the asset.",
    sev: { ok: ["High", "Critical"], why: "Injection into a live database is usually rated High or Critical." },
    steps: [
      ["s1", "Open the Partners page on www.loafly.test"],
      ["s2", "Click the Mama O'Neil's partner link"],
      ["s3", "The server returns a 500 with a database syntax error"],
      ["s4", "The error shows the apostrophe from the name breaking the SQL query"],
      ["x1", "Try commands that dump the customer table to prove it"],
      ["x2", "Run an automated SQL tool at full speed"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Dumping data is exactly what the letter forbids. The error is enough proof.", x2: "Automated tools are out of scope in the letter." },
    triaged: "Reproduced, and thank you for stopping at the error. What's the fix?"
  },
  patch: {
    file: "routes/menu.js",
    lines: [
      { t: 'app.get("/menu", async (req, res) => {' },
      { t: "  const maker = req.query.maker;" },
      { id: "q", opts: ["  const rows = await db.query(\"SELECT * FROM products WHERE maker = '\" + maker + \"'\");", "  const rows = await db.query(\"SELECT * FROM products WHERE maker = $1\", [maker]);", "  const rows = await db.query(\"SELECT * FROM products WHERE maker = '\" + maker.replace(\"'\", \"\") + \"'\");"], good: 1, pass: "Mama O'Neil's menu loads normally, apostrophe and all", fails: { 0: "The name is still pasted into the SQL", 2: "Stripping characters breaks real names and misses tricks. Use parameters" } },
      { id: "err", opts: ["  // errors bubble up with the query text", "  // errors: log.error(err) on the server, users see \"Something went wrong\"", "  // errors bubble up, but only the first line"], good: 1, pass: "Errors no longer show SQL to visitors", fails: { 0: "Visitors still see the SQL query in error pages", 2: "The first line still shows the query" } },
      { t: "});" }
    ]
  },
  outro: {
    juno: "That one was a big deal. Mara called it 'the scariest apostrophe of my life'. ghostbyte reported it two hours later. Duplicate. 😎",
    card: { emoji: "🗄️", name: "Injection", line: "Keep data and commands apart: parameterized queries, always." },
    real: { label: "Practice SQL injection on PortSwigger's free labs", url: "https://portswigger.net/web-security/sql-injection" },
    tease: "Time to look at how Loafly handles logins. Spoiler: not great. 🔑"
  }
};
GAME.case4.site = (() => {
  const partners = [["🌾", "Rye & Shine", "Rye%20%26%20Shine"], ["🍀", "Mama O'Neil's", "Mama%20O'Neil's"], ["🧁", "Crumb Club", "Crumb%20Club"]];
  const goods = { "Rye & Shine": [["🍞", "Dark Rye", 5.9], ["🥨", "Rye Pretzel", 2.4]], "Crumb Club": [["🧁", "Vanilla Cupcake", 3.1], ["🍪", "Oat Cookie", 1.8]] };
  const logos = partners.map(([, n], i) => ({ m: "GET", url: W + `/img/partner-${i + 1}.png`, st: 200, type: "image", res: ["content-type: image/png", "content-length: 245760"], clue: "images", body: ["(PNG image, 240 KB)"] }));
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: home(), src: src("Loafly", ["<h2>Fresh bread at your door by 7am</h2>", "<a href=\"/partners\">Partner bakeries</a>"]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut }),
    "www.loafly.test/partners": (q, st, url) => ({ title: "Partners",
      html: head() + `<div class="lf-pad"><h2>Our partner bakeries 🤝</h2><div class="lf-menu">${partners.map(([e, n, u]) => `<a class="lf-item" data-href="${W}/menu?maker=${u}"><i>${e}</i><b>${esc(n)}</b><span>Browse ›</span></a>`).join("")}</div></div>` + foot,
      src: src("Partners", ["<h2>Our partner bakeries</h2>", ...partners.map(([, n, u]) => ({ t: `<a href="/menu?maker=${u}">${n}</a>`, clue: u.includes("%26") ? "encoded" : undefined }))]),
      net: [doc(url), ...logos], log: [], cookies: GAME.LF.cookiesOut }),
    "www.loafly.test/menu": (q, st, url) => {
      const maker = q.get("maker");
      if (!maker) return { title: "Menu", html: menuHtml(), src: src("Menu", ["<h2>Tonight's menu</h2>"]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut };
      if (maker.includes("'")) {
        const shown = maker.slice(0, 40);
        const err = [
          `error: syntax error at or near "${(shown.split("'")[1] || "").split(/\s/)[0] || "'"}"`,
          `LINE 1: SELECT * FROM products WHERE maker = '${shown}'`,
          "    at Parser.parseErrorMessage (/srv/loafly/node_modules/pg-protocol/dist/parser.js:287:98)",
          "    at buildMenu (/srv/loafly/app/routes/menu.js:22:14)"
        ];
        return { title: "500", say: "sqlerr",
          html: `<div class="lf-err"><h2>500 Internal Server Error</h2><div class="pinrow"><button class="pin" data-clue="sqlerr">📌 Pin</button></div><pre>${err.map(esc).join("\n")}</pre></div>`,
          src: err.map((t) => ({ t, clue: "sqlerr" })),
          net: [{ m: "GET", url, st: 500, type: "document", clue: "breaks", res: ["content-type: text/plain"], body: err.map((t) => ({ t, clue: "sqlerr" })) }], log: [], cookies: GAME.LF.cookiesOut };
      }
      const list = goods[maker];
      if (!list) return { title: "Menu", html: head() + `<div class="lf-pad"><h2>${esc(maker)}</h2><p class="lf-muted">No products from this bakery yet.</p></div>` + foot, src: src("Menu", [`<h2>${esc(maker)}</h2>`]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut };
      return { title: maker, html: head() + `<div class="lf-pad"><h2>${esc(maker)} 🤝</h2><div class="lf-menu">${list.map(([e, n, p]) => `<div class="lf-item"><i>${e}</i><b>${n}</b><span>$${p.toFixed(2)}</span></div>`).join("")}</div></div>` + foot, src: src(maker, [`<h2>${esc(maker)}</h2>`]), net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut };
    }
  } });
  return { page };
})();

/* ================= CASE 5: Keys Under the Mat ================= */
const TOKEN = btoa(JSON.stringify({ uid: 1043, email: ME, role: "customer", pw: "$2b$10$Qe1vK9mX2cR8tLp0aZ4h7O.wJ3nBfYd6sUq1GxE5iHkTlMvN9rPa", exp: "2027-12-04" }, null, 1));
GAME.case5 = {
  n: 5,
  start: W + "/login",
  letter: baseLetter([
    "Night Owls,",
    "Logins and password resets are done. Can you check them? You have a test account with a test password, it's already filled in on the login page.",
    "Test only with your own account, please. Never other customers' emails."
  ], { note: "Test account: hunter@nightowls.test (password pre-filled)" }),
  quiz: [
    { q: "Can you request a password reset for another customer to see what happens?", opts: [["yes", "Yes, it's just an email"], ["no", "No, only my own account"]], answer: "no", why: ["Sending resets to real customers affects real people. Your account only.", "Right. One account, yours."] },
    { q: "You find a secret token in a response. Should you use it?", opts: [["yes", "Try it once to confirm"], ["no", "Never. Report it, don't use it"]], answer: "no", why: ["Using a secret, even once, crosses from testing into attacking.", "Exactly. Seeing it is the proof."] }
  ],
  intro: ["Authentication bugs are about how a site handles who you are: passwords, sessions and reset links.", "Log in, then look at what your browser was given. Cookies live in the Storage tab."],
  hints: [
    "Log in with the test account, then look at your cookies in Storage. Is the session readable?",
    "Hit 🔓 Decode on lf_session. What's inside?",
    "Try 'Forgot password' for your own email and read the API's response in Network."
  ],
  clues: {
    token: { label: "Session token contains the password hash", icon: "🎟️", real: true, why: "Anyone who gets the cookie gets the hash, plus a token that lasts a whole year." },
    reset: { label: "Reset API returns the secret reset token", icon: "📮", real: true, why: "The token should only ever be in the email. Anyone who requests a reset for an email gets it." },
    flags: { label: "Session cookie has no HttpOnly or Secure", icon: "🍪", real: true, why: "Any script on the page can read it, and it can travel over plain HTTP." },
    theme: { label: "lf_theme cookie has no HttpOnly", icon: "🎨", real: false, why: "It only says light or dark. Non-sensitive cookies don't need HttpOnly." },
    ratelimit: { label: "Login has a rate limit header", icon: "⏱️", real: false, why: "That's a protection against password guessing. Good, not a bug." }
  },
  chat: {
    start: "Log in with the test account first. Then Storage tab, cookies. 🍪",
    loggedin: "You're in. Now: what exactly did the server hand your browser?",
    token: "Base64 isn't encryption. And that's... the password hash. In a cookie. Valid for a year. 😬",
    flags: "No HttpOnly means any script on the page can read that cookie. Not great.",
    resetsent: "Reset email sent. But did the response send anything else? Check Network.",
    reset: "The secret reset token, right there in the response. Don't use it. Just pin it. 🛑",
    theme: "The theme cookie is just 'light'. It doesn't need protection.",
    ratelimit: "A rate limit is a good thing. They did that part right.",
    out: "Not ours to touch. Stay on Loafly's hosts. ⛔",
    ready: "Two strong pieces of proof. To the 🧩 board."
  },
  crack: {
    q1: { q: "What's the bug?", opts: [["auth", "Broken authentication: secrets and tokens are handled carelessly"], ["xss", "Cross-site scripting"], ["bac", "Broken access control"], ["none", "Nothing, logins work fine"]], answer: "auth", miss: {
      xss: "No code is running anywhere. Look at what the tokens contain and where they go.",
      bac: "Close, but this is about how identity is handled: tokens and resets.",
      none: "Logins 'work', but the secrets behind them are lying around." } },
    need: ["token", "reset"],
    q3: { q: "Why should Loafly care?", opts: [["takeover", "Anyone could reset any customer's password with just their email, and session cookies carry secrets readable by any script."], ["long", "Users stay logged in a bit long."], ["theme", "The theme cookie isn't protected."]], answer: "takeover", miss: {
      long: "A year IS too long, but the reset token is the real disaster.",
      theme: "The theme cookie is harmless." } },
    win: "Broken authentication: a leaky session token and a reset token handed to whoever asks. And you didn't use either. 👏"
  },
  report: {
    bug: "Broken authentication",
    fix: "Sign short-lived session tokens with no secrets inside, set HttpOnly and Secure, and only ever send reset tokens by email.",
    titleEx: "Password reset API returns the reset token, enabling account takeover",
    assets: ["www.loafly.test", "api.loafly.test", "pay.loafly.test"],
    asset: ["api.loafly.test", "www.loafly.test"],
    oosAssets: { "pay.loafly.test": "pay.loafly.test is PayNest's, not Loafly's." },
    sev: { ok: ["High", "Critical"], why: "A reset token anyone can get means account takeover, which is High or Critical." },
    steps: [
      ["s1", "Log in with the test account"],
      ["s2", "Decode the lf_session cookie in Storage: it holds the password hash and has no HttpOnly"],
      ["s3", "Request a password reset for your own email"],
      ["s4", "The reset API response includes the secret reset token"],
      ["x1", "Request resets for other customers' emails to confirm"],
      ["x2", "Try common passwords on the admin account"]
    ],
    order: ["s1", "s2", "s3", "s4"],
    decoys: { x1: "Never touch other customers' accounts, not even with a reset email.", x2: "Guessing passwords is an attack, and it's out of scope." },
    triaged: "Reproduced. That's a critical. What should our auth code do instead?"
  },
  patch: {
    file: "api/auth.js",
    lines: [
      { t: "// on login" },
      { id: "tok", opts: ["const token = btoa(JSON.stringify({ uid, email, role, pw: user.pwHash, exp: \"1y\" }));", "const token = sign({ uid, role, exp: \"8h\" }, SECRET);", "const token = btoa(JSON.stringify({ uid, email, role, exp: \"1y\" }));"], good: 1, pass: "Session token is signed, short-lived and holds no secrets", fails: { 0: "The token still carries the password hash", 2: "Unsigned tokens can be edited by anyone, and a year is far too long" } },
      { id: "ck", opts: ["res.cookie(\"lf_session\", token);", "res.cookie(\"lf_session\", token, { httpOnly: true, secure: true, sameSite: \"lax\" });", "res.cookie(\"lf_session\", btoa(token));"], good: 1, pass: "Cookie is HttpOnly and Secure: scripts can't read it", fails: { 0: "Scripts on the page can still read the session cookie", 2: "Encoding it again isn't protection. Anyone can decode it" } },
      { t: "// on password reset" },
      { id: "rst", opts: ["res.json({ sent: true, debug_token: resetToken });", "mail.send(user.email, resetLink(resetToken)); res.json({ sent: true });", "res.json({ sent: true, debug_token: resetToken.slice(0, 8) });"], good: 1, pass: "Reset tokens only travel by email", fails: { 0: "The reset token is still in the API response", 2: "Half a token is still a leak, and it was a debug line that should never ship" } }
    ]
  },
  outro: {
    juno: "Critical, and fixed before lunch. And you never used what you found. That's what makes you a hunter, not an attacker. 🦉",
    card: { emoji: "🔑", name: "Broken Authentication", line: "Secrets stay on the server. The browser gets a signed, short-lived ticket." },
    real: { label: "Practice authentication bugs on PortSwigger's free labs", url: "https://portswigger.net/web-security/authentication" },
    tease: "Loafly added 'import a profile photo from a link'. What could go wrong? 🛰️"
  }
};
GAME.case5.site = (() => {
  const sessCookies = [{ n: "lf_session", v: TOKEN, f: "Lax (no HttpOnly, no Secure)", dec: true, decClue: "token", clue: "flags" }, { n: "lf_theme", v: "light", f: "Lax", clue: "theme" }];
  const page = GAME.LF.router({ routes: {
    "www.loafly.test/": (q, st, url) => ({ title: "Loafly", html: home(st.logged ? "Hunter" : ""), src: src("Loafly", ["<h2>Fresh bread at your door by 7am</h2>"]), net: [doc(url)], log: [], cookies: st.logged ? sessCookies : GAME.LF.cookiesOut }),
    "www.loafly.test/login": (q, st, url) => ({ title: "Log in",
      html: head(st.logged ? "Hunter" : "") + `<div class="lf-pad lf-form"><h2>Log in 🔐</h2><form data-act="login"><label>Email<input name="email" value="${ME}" readonly></label><label>Password<input value="••••••••••" readonly></label><p class="lf-muted">Test password from Mara's letter is pre-filled.</p><button class="lf-btn">Log in</button></form><p><a data-href="${W}/forgot">Forgot password?</a></p></div>` + foot,
      src: src("Log in", ["<form action=\"/api/login\" method=\"post\">", "  <input name=\"email\">", "  <input name=\"password\" type=\"password\">", "</form>"]), net: [doc(url)], log: [], cookies: st.logged ? sessCookies : GAME.LF.cookiesOut }),
    "www.loafly.test/account": (q, st, url) => st.logged ? ({ title: "My account", say: "loggedin",
      html: head("Hunter") + `<div class="lf-pad"><h2>Hi Hunter 👋</h2><p class="lf-muted">You're logged in. Your next delivery: tomorrow, 6:45am.</p></div>` + foot,
      src: src("My account", ["<h2>Hi Hunter</h2>"]), net: [doc(url), { m: "GET", url: A + "/v1/me", st: 200, type: "fetch", reqH: ["cookie: lf_session=" + TOKEN.slice(0, 16) + "…"], body: ['{"id":1043,"name":"Hunter"}'] }],
      log: [{ t: "[loafly] session loaded from document.cookie: lf_session=" + TOKEN.slice(0, 18) + "…", clue: "flags" }], cookies: sessCookies }) : ({ title: "Log in first", html: head() + `<div class="lf-pad"><h2>Please log in first 🔐</h2><a class="lf-btn" data-href="${W}/login">Log in</a></div>` + foot, src: [], net: [doc(url)], log: [], cookies: GAME.LF.cookiesOut }),
    "www.loafly.test/forgot": (q, st, url) => ({ title: "Forgot password",
      html: head(st.logged ? "Hunter" : "") + `<div class="lf-pad lf-form"><h2>Forgot your password? 📮</h2><form data-act="reset"><label>Your email<input name="email" value="${ME}" readonly></label><button class="lf-btn">Send reset link</button></form><p class="lf-muted">Only your own test email, per the letter.</p></div>` + foot,
      src: src("Forgot password", ["<form action=\"/api/password/reset\" method=\"post\">", "  <input name=\"email\">", "</form>"]), net: [doc(url)], log: [], cookies: st.logged ? sessCookies : GAME.LF.cookiesOut }),
    "www.loafly.test/forgot/sent": (q, st, url) => ({ title: "Check your inbox", html: head(st.logged ? "Hunter" : "") + `<div class="lf-pad"><h2>Check your inbox 📬</h2><p class="lf-muted">If that email has an account, a reset link is on its way.</p></div>` + foot, src: src("Sent", ["<h2>Check your inbox</h2>"]), net: [doc(url)], log: [], cookies: st.logged ? sessCookies : GAME.LF.cookiesOut })
  } });
  function act(name, data, st) {
    if (name === "login") {
      st.logged = true;
      return { go: W + "/account", toast: "🔓 Logged in as Hunter", net: [{ m: "POST", url: A + "/api/login", st: 200, type: "fetch", reqH: ["content-type: application/json"], req: [`{"email":"${ME}","password":"••••••••••"}`], res: ["content-type: application/json", { t: "set-cookie: lf_session=" + TOKEN.slice(0, 16) + "…; Path=/; SameSite=Lax", clue: "flags" }, { t: "x-ratelimit-remaining: 4", clue: "ratelimit" }], body: ['{"ok":true}'] }] };
    }
    if (name === "reset") return { go: W + "/forgot/sent", toast: "📧 Reset email sent", say: "resetsent", net: [{ m: "POST", url: A + "/api/password/reset", st: 200, type: "fetch", req: [`{"email":"${ME}"}`], res: ["content-type: application/json"], body: ["{", '  "sent": true,', { t: '  "debug_token": "8f3e1c27b9d04a6e5c1f"', clue: "reset" }, "}"] }] };
    return null;
  }
  return { page, act };
})();
})();
