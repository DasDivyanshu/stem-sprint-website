/* Practice engine. Core functions are pure (testable in Node). UI is built with DOM methods, never innerHTML. */
(function (root) {
  "use strict";
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const filter = (bank, o) => bank.filter(q => (!o.chapter || o.chapter === "all" || q.chapter === o.chapter) && (!o.difficulty || o.difficulty === "All" || q.difficulty === o.difficulty));
  function grade(qs, ans) {
    let c = 0, w = 0, sc = 0, mx = 0;
    qs.forEach((q, i) => { mx += q.marks; const a = ans[i]; if (a == null) return; if (a === q.correctAnswer) { c++; sc += q.marks; } else { w++; sc -= q.negativeMarks; } });
    const att = c + w;
    return { correct: c, wrong: w, skipped: qs.length - att, attempted: att, score: sc, max: mx, accuracy: att ? Math.round(100 * c / att) : 0 };
  }
  function summarize(attempts) {
    const by = k => { const m = {}; attempts.forEach(a => { const x = m[a[k]] || (m[a[k]] = { n: 0, c: 0 }); x.n++; if (a.correct) x.c++; }); return m; };
    return { total: attempts.length, correct: attempts.filter(a => a.correct).length, subject: by("subject"), chapter: by("chapter"), difficulty: by("difficulty") };
  }
  const C = { shuffle, filter, grade, summarize };
  if (typeof module !== "undefined") module.exports = C;
  if (typeof document === "undefined") return;
  root.STEMPractice = C;

  const app = document.querySelector("#app"), CU = root.STEM_CURR, CHS = root.STEM_CHAPTERS || {}, AV = root.STEM_AVAILABLE || [];
  root.STEM_QB = root.STEM_QB || {};
  /* Progress storage. Swap this object for API calls when a backend exists. */
  const Store = {
    key: "stemsprint.progress.v1",
    load() { try { return JSON.parse(localStorage.getItem(this.key)) || { attempts: [] }; } catch (e) { return { attempts: [] }; } },
    add(rows) { const d = this.load(); d.attempts = d.attempts.concat(rows).slice(-5000); try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) { /* storage blocked */ } },
    clear() { try { localStorage.removeItem(this.key); } catch (e) { /* ignore */ } }
  };
  const h = (t, a, ...k) => {
    const e = document.createElement(t);
    for (const x in a || {}) { const v = a[x]; if (v === false || v == null) continue; if (x === "class") e.className = v; else if (x === "for") e.htmlFor = v; else if (x.slice(0, 2) === "on") e[x] = v; else e.setAttribute(x, v === true ? "" : v); }
    k.flat().forEach(c => e.append(c)); return e;
  };
  const sel = (id, label, opts, val, on) => h("div", {}, h("label", { for: id }, label), h("select", { id, onchange: e => on(e.target.value) }, opts.map(o => h("option", { value: o[0], selected: o[0] === val }, o[1]))));
  const loadBank = id => new Promise(res => {
    if (root.STEM_QB[id]) return res(root.STEM_QB[id]);
    if (!AV.includes(id)) return res(null);
    const s = document.createElement("script"); s.src = "assets/data/questions/" + id + ".js";
    s.onload = () => res(root.STEM_QB[id] || null); s.onerror = () => res(null); document.head.append(s);
  });

  const st = { g: "school", it: null, sb: null, chap: "all", diff: "All", mode: "chapter", bank: null, msg: "" };
  const grp = () => CU.groups.find(x => x.id === st.g);
  const item = () => grp().items.find(x => x.id === st.it) || grp().items[0];
  const subj = () => item().subjects.find(x => x.id === st.sb) || item().subjects[0];
  const MODES = [["chapter", "Chapter Practice"], ["subject", "Full Subject Practice"], ["mixed", "Mixed Practice"], ["revision", "Revision Practice (your past mistakes)"], ["mock", "Mock Test (answers shown at the end)"]];
  let tk = 0;

  async function setup() {
    const my = ++tk; st.it = item().id; st.sb = subj().id;
    st.bank = await loadBank(st.sb); if (my !== tk) return;
    const info = CHS[st.sb], have = st.bank ? [...new Set(st.bank.map(q => q.chapter))] : [];
    const chOpts = [["all", "All chapters" + (st.bank ? " (" + st.bank.length + " questions)" : "")]].concat(((info && info.chapters) || []).filter(c => have.includes(c.name)).map(c => [c.name, c.name + " (" + st.bank.filter(q => q.chapter === c.name).length + ")"]));
    if (!chOpts.some(o => o[0] === st.chap)) st.chap = "all";
    const msg = st.msg || (st.bank ? "" : "The question bank for this subject is still being prepared and verified. Try Class 6 Mathematics."); st.msg = "";
    app.replaceChildren(
      h("div", { class: "card" }, h("h2", {}, "Start practising"),
        h("div", { class: "grid" },
          sel("g", "Section", CU.groups.map(x => [x.id, x.name]), st.g, v => { st.g = v; st.it = null; st.sb = null; st.chap = "all"; setup(); }),
          sel("it", st.g === "school" ? "Class" : "Exam", grp().items.map(x => [x.id, x.name]), st.it, v => { st.it = v; st.sb = null; st.chap = "all"; setup(); }),
          sel("sb", "Subject", item().subjects.map(x => [x.id, x.name]), st.sb, v => { st.sb = v; st.chap = "all"; setup(); }),
          sel("ch", "Chapter", chOpts, st.chap, v => { st.chap = v; }),
          sel("df", "Difficulty", ["All", "Easy", "Medium", "Hard"].map(x => [x, x]), st.diff, v => { st.diff = v; }),
          sel("md", "Mode", MODES, st.mode, v => { st.mode = v; })),
        info ? h("p", { class: "mut" }, "Curriculum: " + info.edition) : "",
        h("p", { class: "msg", role: "status" }, msg),
        h("button", { class: "btn pri", disabled: !st.bank, onclick: start }, "Start")),
      dash());
  }
  function start() {
    const o = { chapter: st.chap, difficulty: st.diff }; let qs;
    if (st.mode === "chapter") qs = filter(st.bank, o);
    else if (st.mode === "subject") qs = filter(st.bank, { difficulty: st.diff });
    else if (st.mode === "mixed") qs = shuffle(filter(st.bank, { difficulty: st.diff }));
    else if (st.mode === "revision") { const wrong = new Set(Store.load().attempts.filter(a => !a.correct).map(a => a.qid)); qs = st.bank.filter(q => wrong.has(q.id)); }
    else qs = shuffle(filter(st.bank, o));
    if (!qs.length) { st.msg = st.mode === "revision" ? "No past mistakes saved for this subject yet." : "No questions match these choices."; return setup(); }
    run(qs, st.mode === "mock");
  }
  const rec = (q, ok) => ({ qid: q.id, subject: (q.exam || q.class) + " " + q.subject, chapter: q.chapter, difficulty: q.difficulty, correct: ok, ts: Date.now() });
  function run(qs, mock) {
    let i = 0; const ans = Array(qs.length).fill(null), done = Array(qs.length).fill(false);
    const draw = () => {
      const q = qs[i], rev = !mock && done[i];
      app.replaceChildren(h("div", { class: "card" },
        h("div", { class: "eyebrow" }, "Question " + (i + 1) + " of " + qs.length + " · " + q.difficulty + " · " + q.chapter),
        h("progress", { value: i + 1, max: qs.length, "aria-label": "Progress" }),
        h("h2", { style: "margin-top:14px" }, q.question),
        q.options.map((o, j) => h("button", { class: "btn opt" + (rev ? (j === q.correctAnswer ? " ok" : j === ans[i] ? " no" : "") : ans[i] === j ? " pri" : ""), disabled: rev, "aria-pressed": ans[i] === j ? "true" : "false", onclick: () => { ans[i] = j; draw(); } }, o)),
        h("div", { class: "msg", role: "status" }, rev ? (ans[i] === q.correctAnswer ? "Correct. " : "Not quite. ") + q.explanation : ""),
        h("div", { class: "row", style: "margin-top:14px" },
          h("button", { class: "btn", disabled: i === 0, onclick: () => { i--; draw(); } }, "Previous"),
          mock ? "" : h("button", { class: "btn pri", disabled: ans[i] == null || done[i], onclick: () => { done[i] = true; Store.add([rec(q, ans[i] === q.correctAnswer)]); draw(); } }, "Check answer"),
          h("button", { class: "btn", disabled: i === qs.length - 1, onclick: () => { i++; draw(); } }, "Next"),
          h("button", { class: "btn", onclick: () => finish(qs, ans, mock) }, mock ? "Finish test" : "Finish"))));
    };
    draw();
  }
  function finish(qs, ans, mock) {
    const g = grade(qs, ans);
    if (mock) Store.add(qs.map((q, i) => ans[i] == null ? null : rec(q, ans[i] === q.correctAnswer)).filter(Boolean));
    app.replaceChildren(
      h("div", { class: "card" }, h("h2", {}, "Results"),
        h("p", {}, "Score " + g.score + " / " + g.max + " · Accuracy " + g.accuracy + "% (" + g.correct + " correct, " + g.wrong + " wrong, " + g.skipped + " skipped)"),
        h("div", { class: "row" }, h("button", { class: "btn pri", onclick: () => run(mock ? shuffle(qs) : qs, mock) }, "Restart"), h("button", { class: "btn", onclick: setup }, "New practice"))),
      qs.map((q, i) => h("details", { open: ans[i] !== q.correctAnswer },
        h("summary", {}, (i + 1) + ". " + q.question + (ans[i] == null ? " (skipped)" : ans[i] === q.correctAnswer ? " ✓" : " ✗")),
        h("p", {}, "Your answer: " + (ans[i] == null ? "none" : q.options[ans[i]]) + ". Correct: " + q.options[q.correctAnswer] + "."),
        h("p", { class: "mut" }, q.explanation))));
  }
  function dash() {
    const A = Store.load().attempts, s = summarize(A);
    const list = (m, t) => h("details", {}, h("summary", {}, t), h("ul", {}, Object.entries(m).map(([k, v]) => h("li", {}, k + ": " + v.c + "/" + v.n + " correct (" + Math.round(100 * v.c / v.n) + "%)"))));
    let armed = false;
    const rb = h("button", { class: "btn", onclick: () => { if (!armed) { armed = true; rb.textContent = "Click again to erase all progress"; return; } Store.clear(); setup(); } }, "Reset progress");
    return h("div", { class: "card", style: "margin-top:16px" }, h("h2", {}, "Your progress"),
      h("p", { class: "mut" }, "Saved only in this browser on this device. It does not sync to other devices and is lost if you clear your browser data."),
      s.total ? h("div", {}, h("p", {}, "Attempted " + s.total + " · Correct " + s.correct + " · Accuracy " + Math.round(100 * s.correct / s.total) + "%"), list(s.subject, "By subject"), list(s.chapter, "By chapter"), list(s.difficulty, "By difficulty")) : h("p", { class: "mut" }, "No attempts yet."),
      s.total ? rb : "");
  }
  setup();
})(typeof window !== "undefined" ? window : globalThis);
