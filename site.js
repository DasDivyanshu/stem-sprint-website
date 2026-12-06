(function () {
  const C = window.STEM_CONFIG || {}, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NAV = [["Practice", "practice.html"], ["Games", "games.html"], ["Opportunities", "opportunities.html"], ["Daily Sprint", "blog.html"], ["Who We Are", "about.html"], ["Contact", "contact.html"]];
  const here = location.pathname.split("/").pop() || "index.html";
  const login = C.auth && C.auth.provider !== "none" && C.auth.loginUrl ? C.auth.loginUrl : "login.html";
  const nf = (C.newsletter && C.newsletter.emailField) || "email";

  const h = $("#site-header");
  if (h) h.innerHTML = `<header class="top"><a class="skip" href="#main">Skip to content</a><div class="bar"><a class="brand" href="index.html"><img src="assets/img/logo.png" alt="">STEM Sprint</a><nav aria-label="Main">${NAV.map(n => `<a href="${n[1]}"${here === n[1] ? ' class="on"' : ""}>${n[0]}</a>`).join("")}</nav><a class="btn pri" href="${login}">Log in</a></div></header>`;

  const f = $("#site-footer");
  if (f) f.innerHTML = `<footer class="foot"><div class="wrap"><div class="news"><div class="eyebrow">Daily Sprint</div><h2>STEM news and new opportunities, in your inbox</h2><form data-newsletter><label for="nl">Your email</label><div class="row"><input id="nl" name="${esc(nf)}" type="email" required placeholder="you@example.com" autocomplete="email"><button class="btn pri">Subscribe</button></div><p class="mut" style="font-size:13px;margin:10px 0 0">By subscribing you agree to our <a href="privacy.html" style="text-decoration:underline">Privacy Policy</a>.</p><div class="msg" role="status"></div></form></div><div class="fgrid"><div><div class="brand"><img src="assets/img/logo.png" alt="">STEM Sprint</div><p class="mut" style="font-size:14px">STEM for Class 6-12, JEE and NEET. Spot the pattern.</p></div><div><a href="practice.html">Practice</a><a href="games.html">Games</a><a href="opportunities.html">Opportunities</a><a href="blog.html">Daily Sprint</a></div><div><a href="about.html">Who We Are</a><a href="contact.html">Contact</a><a href="help.html">Help Center</a></div><div><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a><a href="${esc(C.instagram || "#")}" rel="noopener">Instagram @stemsprint</a></div></div></div></footer>`;

  /* Forms: newsletter, contact, login. Each reads its endpoint from config.js */
  const send = (a, fd) => fetch(a, { method: "POST", body: fd, mode: "no-cors" });
  document.querySelectorAll("form[data-newsletter],form[data-contact],form[data-auth]").forEach(fm => fm.addEventListener("submit", e => {
    e.preventDefault();
    const m = fm.querySelector(".msg"), fd = new FormData(fm);
    if (fm.hasAttribute("data-newsletter")) {
      const a = C.newsletter && C.newsletter.formAction;
      if (!a) { m.textContent = "Newsletter sign-up is not connected yet, so your email was not saved. Please check back soon."; return; }
      send(a, fd).then(() => { m.textContent = "You are in. Check your inbox."; fm.reset(); }).catch(() => { m.textContent = "Something went wrong. Please try again."; });
    } else if (fm.hasAttribute("data-contact")) {
      const a = C.contactForm && C.contactForm.action;
      if (!a) { m.textContent = "Opening your email app. Your message is only sent when you send it from there."; location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent("STEM Sprint enquiry from " + fd.get("name")) + "&body=" + encodeURIComponent(fd.get("message")); return; }
      send(a, fd).then(() => { m.textContent = "Message sent. Thank you!"; fm.reset(); }).catch(() => { m.textContent = "Something went wrong. Please try again."; });
    } else {
      m.textContent = "Accounts are coming soon. Nothing you typed was saved.";
    }
  }));

  /* Data-driven sections */
  const O = $("#opp-list");
  if (O) O.innerHTML = !(window.STEM_OPPS || []).length ? '<p class="mut">No verified opportunities are listed yet. We add a program only after checking its official page.</p>' : (window.STEM_OPPS || []).map(o => `<article class="card"><div>${o.tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div><h3>${esc(o.name)}</h3><p class="mut">${esc(o.organiser)} · ${esc(o.who)}</p><p><b class="am">Deadline:</b> ${esc(o.deadline)} · <b>Cost:</b> ${esc(o.cost)}</p>${o.link ? `<a class="btn" href="${esc(o.link)}" rel="noopener" target="_blank">Official page</a>` : ""}</article>`).join("");

  const P = $("#post-list");
  if (P) P.innerHTML = !(window.STEM_POSTS || []).length ? '<p class="mut">The first Daily Sprint posts are coming soon.</p>' : (window.STEM_POSTS || []).map(p => `<article class="card" style="margin-bottom:16px"><span class="tag">${esc(p.tag)}</span> <span class="mut">${esc(p.date)}</span><h3>${esc(p.title)}</h3><p class="mut">${esc(p.body)}</p></article>`).join("");

  const Q = window.STEM_QUESTIONS || [], PL = $("#practice-list");
  if (PL) {
    PL.innerHTML = Q.map((q, i) => `<article class="card" data-i="${i}" style="margin-bottom:16px"><span class="tag">${esc(q.subject)}</span><span class="tag">${esc(q.cls)}</span><h3>${esc(q.q)}</h3>${q.options.map((o, j) => `<button class="btn opt" data-j="${j}">${esc(o)}</button>`).join("")}<div class="msg" role="status"></div></article>`).join("");
    PL.addEventListener("click", e => {
      const b = e.target.closest(".opt"); if (!b) return;
      const c = b.closest("article"), q = Q[c.dataset.i], j = +b.dataset.j;
      c.querySelectorAll(".opt").forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add("ok"); });
      if (j !== q.answer) b.classList.add("no");
      c.querySelector(".msg").innerHTML = `<b>Pattern:</b> ${esc(q.pattern)} ${esc(q.explain)}`;
    });
  }

  /* Pattern Arcade: number-sequence game */
  const G = $("#game");
  if (G) {
    let score = 0, n = 0, cur;
    const round = () => {
      const geo = Math.random() < .5, a = 2 + Math.floor(Math.random() * 7), d = 2 + Math.floor(Math.random() * 5), r = 2 + Math.floor(Math.random() * 2);
      const s = [0, 1, 2, 3, 4].map(i => geo ? a * Math.pow(r, i) : a + d * i), ans = s[4], o = new Set([ans]);
      while (o.size < 4) { const x = ans + Math.floor(Math.random() * 11) - 5; if (x > 0) o.add(x); }
      cur = { ans, rule: geo ? "Multiply by " + r + " each time" : "Add " + d + " each time" };
      const opts = [...o].sort(() => Math.random() - .5);
      G.innerHTML = `<div class="card"><div class="eyebrow">Round ${n + 1} · Score ${score}</div><h3>What comes next?</h3><div class="boxes" style="margin:14px 0">${s.slice(0, 4).map(v => `<div class="box">${v}</div>`).join("")}<div class="box q">?</div></div><div class="row">${opts.map(v => `<button class="btn" data-v="${v}">${v}</button>`).join("")}</div><div class="msg" role="status"></div></div>`;
    };
    G.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.next) { round(); return; }
      if (!b.dataset.v) return;
      const ok = +b.dataset.v === cur.ans; n++; if (ok) score++;
      G.querySelectorAll("[data-v]").forEach(x => { x.disabled = true; if (+x.dataset.v === cur.ans) x.classList.add("ok"); });
      if (!ok) b.classList.add("no");
      G.querySelector(".msg").innerHTML = `${ok ? "Correct!" : "Not quite."} <b>Pattern:</b> ${cur.rule}. <button class="btn pri" data-next="1" style="margin-left:8px">Next</button>`;
    });
    round();
  }
})();
