/* Run: node scripts/validate.js   Checks curriculum, question banks, links, JS syntax and engine logic. Writes validation-report.md */
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, ".."), errs = [], notes = [];
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const run = f => { try { vm.runInContext(read(f), ctx, { filename: f }); } catch (e) { errs.push(f + ": " + e.message); } };
run("assets/data/curriculum.js");
const qdir = path.join(root, "assets/data/questions");
fs.readdirSync(qdir).filter(f => f.endsWith(".js")).forEach(f => run("assets/data/questions/" + f));

const QB = ctx.STEM_QB || {}, CH = ctx.STEM_CHAPTERS || {}, subjects = [];
ctx.STEM_CURR.groups.forEach(g => g.items.forEach(it => it.subjects.forEach(s => subjects.push({ ...s, group: g.id, item: it.name }))));
const ids = new Set(); let complete = 0, partial = 0, pending = 0;
subjects.forEach(s => {
  const target = s.group === "school" ? { Easy: 8, Medium: 10, Hard: 7 } : { Easy: 5, Medium: 10, Hard: 10 };
  const bank = QB[s.id];
  if (!bank) { pending++; return; }
  const dist = { Easy: 0, Medium: 0, Hard: 0 }, chNames = ((CH[s.id] || {}).chapters || []).filter(c => c.verified).map(c => c.name);
  bank.forEach(q => {
    const w = q.id;
    if (ids.has(q.id)) errs.push("duplicate id " + w); ids.add(q.id);
    if (!Array.isArray(q.options) || q.options.length !== 4) errs.push(w + ": needs 4 options");
    else if (new Set(q.options).size !== 4) errs.push(w + ": duplicate options");
    if (!Number.isInteger(q.correctAnswer) || q.correctAnswer < 0 || q.correctAnswer > 3) errs.push(w + ": bad correctAnswer");
    if (!q.explanation || q.explanation.length < 15) errs.push(w + ": explanation missing");
    if (!chNames.includes(q.chapter)) errs.push(w + ": chapter not in verified list: " + q.chapter);
    if (!(q.difficulty in dist)) errs.push(w + ": bad difficulty"); else dist[q.difficulty]++;
    if (new Set(bank.map(x => x.question)).size !== bank.length) errs.push(s.id + ": repeated question text");
  });
  const ok = bank.length === 25 && Object.keys(target).every(k => dist[k] === target[k]);
  if (ok) complete++; else { partial++; errs.push(s.id + ": has " + bank.length + " questions, distribution " + JSON.stringify(dist) + ", required 25 as " + JSON.stringify(target)); }
});

/* links and syntax */
const files = fs.readdirSync(root);
files.filter(f => f.endsWith(".html")).forEach(f => {
  const t = read(f); let m; const re = /(?:href|src)="([^"#:]+?)"/g;
  while ((m = re.exec(t))) if (!/^https?:|^mailto:/.test(m[1]) && !fs.existsSync(path.join(root, m[1]))) errs.push(f + ": broken link " + m[1]);
});
(function walk(d) { fs.readdirSync(d).forEach(n => { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith(".js")) { try { new vm.Script(fs.readFileSync(p, "utf8")); } catch (e) { errs.push(p + ": syntax " + e.message); } } }); })(root);

/* engine self-test */
const E = require("../assets/js/practice.js"), bank = QB["c6-mathematics"] || [];
try {
  assert.strictEqual(E.filter(bank, { chapter: "Fractions" }).length, 3);
  assert.strictEqual(E.filter(bank, { difficulty: "Hard" }).length, 7);
  assert.strictEqual(E.filter(bank, { chapter: "Fractions", difficulty: "Easy" }).length, 1);
  assert.strictEqual(E.filter(bank, { chapter: "all", difficulty: "All" }).length, 25);
  const qs = bank.slice(0, 4), g = E.grade(qs, [qs[0].correctAnswer, (qs[1].correctAnswer + 1) % 4, null, qs[3].correctAnswer]);
  assert.deepStrictEqual([g.correct, g.wrong, g.skipped, g.score, g.max, g.accuracy], [2, 1, 1, 2, 4, 67]);
  const s = E.summarize([{ subject: "a", chapter: "x", difficulty: "Easy", correct: true }, { subject: "a", chapter: "x", difficulty: "Easy", correct: false }]);
  assert.deepStrictEqual([s.total, s.correct, s.chapter.x.n], [2, 1, 2]);
  assert.strictEqual(E.shuffle(bank).length, bank.length);
  notes.push("Engine self-test: filtering by chapter and difficulty, scoring, accuracy and progress summary all passed.");
} catch (e) { errs.push("engine self-test: " + e.message); }

const rep = ["# Validation report", "", "Banks required: " + subjects.length + " (25 questions each). Complete: " + complete + ". Partial: " + partial + ". Pending: " + pending + ".",
  "Questions in the bank: " + ids.size + ". All ids unique, 4 options, valid answer index and explanation checked per question.", "", ...notes.map(n => "- " + n), "", errs.length ? "## Problems\n" + errs.map(e => "- " + e).join("\n") : "No problems found in the files that exist.", ""].join("\n");
fs.writeFileSync(path.join(root, "validation-report.md"), rep); console.log(rep); process.exit(errs.length ? 1 : 0);
