/* Academic structure. Subject ids: <class-or-exam>-<subject>. Chapters live in STEM_CHAPTERS and are added only after verification. */
(function () {
  const S = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "History", "Geography", "Civics", "Economics", "Computer Science"];
  const H = ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Computer Science", "Economics", "Accountancy", "Business Studies", "Physical Education"];
  const slug = s => s.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
  const subj = (id, n) => ({ id: id + "-" + slug(n), name: n });
  const classes = [6, 7, 8, 9, 10, 11, 12].map(c => ({ id: "c" + c, name: "Class " + c, subjects: (c < 11 ? S.filter(n => n !== "Economics" || c >= 9) : H).map(n => subj("c" + c, n)) }));
  const ex = (id, name, list) => ({ id, name, subjects: list.map(n => subj(id, n)) });
  window.STEM_CURR = {
    reference: "NCERT-aligned (initial reference). Other boards can be added later; chapters differ between boards.",
    groups: [
      { id: "school", name: "School Classes", items: classes },
      { id: "exams", name: "Competitive Exams", items: [
        ex("jee-main", "JEE Main", ["Physics", "Chemistry", "Mathematics"]),
        ex("jee-advanced", "JEE Advanced", ["Physics", "Chemistry", "Mathematics"]),
        ex("neet", "NEET UG", ["Physics", "Chemistry", "Botany", "Zoology"])] }
    ]
  };
  /* Only verified chapter lists belong here. verified:false = title still to be confirmed, no questions yet. */
  window.STEM_CHAPTERS = {
    "c6-mathematics": {
      edition: "NCERT Ganita Prakash, Class 6 (current edition, 10 chapters)",
      chapters: [
        { id: "patterns", name: "Patterns in Mathematics", verified: true },
        { id: "lines-angles", name: "Lines and Angles", verified: true },
        { id: "number-play", name: "Number Play", verified: true },
        { id: "data-handling", name: "Data Handling and Presentation", verified: true },
        { id: "prime-time", name: "Prime Time", verified: true },
        { id: "perimeter-area", name: "Perimeter and Area", verified: false },
        { id: "fractions", name: "Fractions", verified: true },
        { id: "constructions", name: "Playing with Constructions", verified: false },
        { id: "symmetry", name: "Symmetry", verified: true },
        { id: "integers", name: "The Other Side of Zero", verified: true }
      ]
    }
  };
  window.STEM_AVAILABLE = ["c6-mathematics"]; /* subjects that have a finished question file */
})();
