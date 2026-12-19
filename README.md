# FocusForge by DDD

**DDD = Dynamic Dyslexia Duo.** FocusForge is a touch-first learning app for kids with ADHD and dyslexia. It builds reading and math skills and treats hyperfocus as a superpower to aim, not a problem to fix.

Prototype v0.1: grades K-8. Live at https://focusforge.education

## What's inside

- **Word Builder**: structured-literacy phonics. A short spoken lesson, then build words from sound tiles. Grades K-2 (short vowels, digraphs), 3-5 (blends, vowel teams, prefixes), 6-8 (Latin and Greek roots, suffixes).
- **Number Dash**: short math rounds with pictures (dots, arrays, number lines, fraction groups, balance). Answer with the number pad or by voice.
- **Hyperfocus quests**: pick a passion (superheroes, jiu-jitsu, wrestling, baseball, football, video games, space, animals), pick words or numbers, and lock in for 5 to 20 minutes. Gentle landing at the end and a focus check-in.
- **Belt ranks**: white to black belt, with stripes, for reading and math.
- **Duo mode**: two players take turns as one team. Built for parent and kid.
- **Coach**: step-by-step hints on request, like a push-in support teacher.
- **Grown-ups area** (behind a quick math check): IEP/504-style accommodations, presets, progress by skill, and a CSV export for IEP meetings.
- **Ideas** (Grown-ups → Ideas, or "Suggest an idea" on Home): grown-ups with an account suggest new features, subjects, classes, courses or content (geography, history, civics and more), see the status of their ideas, and vote "Me too" on the public idea board. Admins review ideas and set them to Planned, Building, Done or Not now.
- **Grown-up accounts** (optional): email and password sign-up and login for parents and teachers (18+), opt-in update emails with one-click unsubscribe, account deletion, and an admin screen to send update emails.

### Accommodations (Grown-ups → Accommodations)

Read-aloud with word highlighting · voice answers · dyslexia-friendly fonts (Lexend, OpenDyslexic) · text size · wide spacing · background tint · fewer items per round · timer off, 1.5x or 2x · movement breaks · focus view (no animations) · coach hints.

## Privacy by design

- No accounts, no personal data, no ads, no trackers, no analytics, no chat, no outside links on learner screens.
- Settings and progress live in the browser on the device only (localStorage).
- Fonts are bundled with the app; nothing loads from third-party servers.
- Voice answers: the browser turns speech into text and the app never stores audio. By default, voice is used only where the browser can recognize speech **on the device**. Grown-ups can allow cloud recognition in settings.

This design keeps the prototype clear of COPPA consent requirements because nothing is collected. Any future accounts or cloud sync must add verifiable parental consent first. Not legal advice.

## Run it on your computer (Windows, Mac or Linux)

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/jmtech-pro/ddd-focusforge.git
cd ddd-focusforge
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

### Try it on a phone or tablet

Make sure the phone and computer are on the same Wi-Fi, then run:

```bash
npm run phone
```

Open the `Network:` address it prints on the phone. If Windows asks about the firewall, allow access on private networks.

Note: browsers only allow the microphone on `localhost` or `https://` sites, so voice answers won't work over the Wi-Fi address. Everything else does. Voice will work on a phone once the app is hosted online.

## Other commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the content and logic tests |
| `npm run build` | Builds the site into `dist/` for hosting |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code |

## Accounts and the API

Accounts run as Cloudflare Pages Functions (`functions/api/`) with a Cloudflare D1 database (`migrations/`). Only grown-ups' email, a PBKDF2-hashed password, role and email preference are stored. Nothing about children is stored on the server.

| Endpoint | What it does |
| --- | --- |
| `POST /api/signup` | Create a grown-up account (must confirm 18+) |
| `POST /api/login`, `POST /api/logout` | Sessions use an HttpOnly, Secure cookie |
| `GET/PATCH/DELETE /api/me` | Current user, email preference, delete account |
| `GET/POST /api/admin/updates` | Admins only: send an update email to subscribers |
| `GET/POST /api/unsubscribe?t=` | One-click unsubscribe |
| `GET/POST /api/requests` | Idea board and your own ideas; send an idea (logged in) |
| `POST/DELETE /api/requests/:id` | Toggle a "Me too" vote; take back your own new idea |
| `GET/PATCH/DELETE /api/admin/requests` | Admins only: review ideas, set status and public note |

Run the full app with accounts locally:

```bash
npm run build
npx wrangler d1 migrations apply ddd-focusforge-db --local
npx wrangler pages dev dist --binding ADMIN_EMAILS=you@example.com
```

Update emails need a sending domain plus either a `RESEND_API_KEY` secret or a Cloudflare Email `EMAIL` binding (Workers Paid plan), and `EMAIL_FROM` in `wrangler.toml`. Until then the admin screen shows that sending is not set up.

## Hosting

`npm run build` makes a static site in `dist/`. Any static host works: Vercel, Netlify or Cloudflare Pages (build command `npm run build`, output folder `dist`).

## Project layout

```
src/
  content/   reading lessons, themed words, math problem generator, themes
  lib/       settings, progress and belts, speech helpers, app state
  components/ shared UI (read-aloud text, mic button, timer bar, overlays)
  screens/   Home, Word Builder, Number Dash, Hyperfocus, Grown-ups
public/      app icon, manifest and offline service worker
```

## License

MIT. See [LICENSE](LICENSE).
