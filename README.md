# STEM Sprint website

Plain HTML, CSS and JavaScript. No build step. Free to host on Cloudflare Pages.

## Pages
index, practice, games, opportunities, blog (Daily Sprint), about, contact, help, login, privacy, terms.
Header and footer (with the newsletter box) are written once in `assets/js/site.js`.

## Edit content without touching page code
- Opportunities: `assets/data/opportunities.js`
- Blog posts: `assets/data/posts.js`
- Practice questions: `assets/data/questions.js`
- Every `[TO CONFIRM]` or `[ADD ...]` is a placeholder. Replace them all before launch.

## Plug in services later (all in `assets/js/config.js`)
- **Newsletter:** create a form in Buttondown, Mailchimp, ConvertKit or Brevo, copy its form-post URL into `newsletter.formAction`. Check the field name and set `emailField` to match.
- **Contact form:** paste a Formspree or Web3Forms URL into `contactForm.action`. Empty = opens the visitor's email app.
- **Login:** set `auth.provider` and `auth.loginUrl`. Add the provider's SDK script to `login.html` and connect the form marked `data-auth`. Supabase, Firebase and Clerk all work with static sites.
- **Real database later:** replace the `assets/data/*.js` files with calls to your API. The page code only reads `window.STEM_OPPS`, `STEM_POSTS` and `STEM_QUESTIONS`.

## Deploy (free)
1. Put this folder in a GitHub repository.
2. Cloudflare dashboard > Workers & Pages > Create > connect the repo. Build command: none. Output directory: `/`.
3. Later, buy a domain and attach it in Cloudflare.

## Before you launch
- Replace the placeholders, then have Privacy Policy and Terms reviewed by a lawyer (your users include under-18s).
- Have a teacher check every practice answer.
- Verify each opportunity on its official website.

---
# Practice platform (v2)

## How it works
- `assets/data/curriculum.js`: every class, exam and subject, plus **verified** chapter lists (`STEM_CHAPTERS`) and which subjects have a finished bank (`STEM_AVAILABLE`).
- `assets/data/questions/<subject-id>.js`: one file per subject. Only the chosen subject is loaded.
- `assets/js/practice.js`: the practice engine (setup, chapter and difficulty filters, five modes, scoring, review, progress).
- Progress is saved in `localStorage` (this browser only, no sync across devices, no secure accounts). The `Store` object in `practice.js` is the one place to swap for a backend.

## Add a new subject bank
1. Confirm the chapter list from the official NCERT (or exam) source. Add it to `STEM_CHAPTERS` with `verified: true` only when confirmed.
2. Copy `assets/data/questions/c6-mathematics.js` and fill it. Required: 25 questions (school: 8 Easy, 10 Medium, 7 Hard; exams: 5 / 10 / 10), 4 options, a worked explanation, chapter names that match the list.
3. Add the subject id to `STEM_AVAILABLE`.
4. Run `node scripts/validate.js`. Fix every problem it lists. It writes `validation-report.md`.

## Status
**Done and tested:** academic structure for Classes 6-12 and JEE Main / JEE Advanced / NEET UG (Botany and Zoology separate); practice dashboard with class > subject > chapter > difficulty > mode; Chapter, Full Subject, Mixed, Revision and Mock Test modes (mock hides answers until finished); scoring, accuracy, review, restart; local progress tracking; honest newsletter, contact and login messages; empty states for Opportunities and Daily Sprint; privacy page updated for local progress.
**Question bank:** 1 of 77 banks finished (Class 6 Mathematics, 25 questions). The other 76 are pending. Chapter lists for them must be verified before questions are written.
**Not done yet:** Topic Practice (topics not mapped), timed mock tests, JEE Advanced multi-correct and numerical question types, real login, real newsletter and contact backends, verified opportunities, Daily Sprint posts, legal review of Privacy and Terms.
