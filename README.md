# PantryPulse

> Track what is in your pantry, catch food before it expires, and turn what is running low into a shopping list.

[Watch the demo video (45 seconds)](https://cdn.jsdelivr.net/gh/Akshay-S-31/pantrypulse@main/docs/demo.mp4)

![Dashboard with counts of expired, expiring and fresh items](docs/screenshots/dashboard.png)

## Problem

Households throw away food because nobody knows what they have or when it expires. PantryPulse gives one place to log items, see what is expiring, and restock.

## Features

- Register, log in and log out, with a JWT in an httpOnly cookie
- Add, edit and delete pantry items with category, location, quantity, unit, expiry date and notes
- Freshness status worked out from the date: fresh, expiring soon (within 3 days) or expired
- Search, filter, sort and pagination, all kept in the URL
- Dashboard with status counts, items per category and the five items to use first
- "Use" an item, and it joins the shopping list when it runs out (can be turned off per item)
- Shopping list with restock back into the pantry
- Zod validation, central error handling, rate-limited login and security headers

## Tech stack

MongoDB, Express 4, React 18 (Vite), Node 20+, Mongoose 8, Zod, JWT, Jest, Supertest, Vitest, React Testing Library, ESLint, Prettier, GitHub Actions.

## Architecture

```mermaid
flowchart LR
  UI["React client"] -- "JSON + httpOnly cookie" --> R["Routes"]
  R --> M["Middleware: auth, validate"]
  M --> C["Controllers"]
  C --> S["Services"]
  S --> O["Mongoose models"]
  O --> DB[("MongoDB")]
  M -. "errors" .-> E["errorHandler"]
  S -. "errors" .-> E
```

Controllers stay thin and business rules live in services. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the full diagram, the request lifecycle and the trade-offs. [docs/API.md](docs/API.md) lists every endpoint.

```
server/src/   routes, middleware, controllers, services, models, schemas
server/tests/ backend tests
client/src/   pages, components, hooks, context, api
docs/         API, architecture, testing, screenshots
```

## Setup

You need Node 20.19 or later and a MongoDB, either local or on Atlas.

```bash
git clone https://github.com/Akshay-S-31/pantrypulse.git
cd pantrypulse
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
```

In `server/.env`, set `JWT_SECRET` to at least 32 characters. The server will not start without it. This prints a suitable value:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Change `MONGO_URI` if your MongoDB is not on `127.0.0.1:27017`. Then load the demo data (optional):

```bash
npm run seed
```

## Run

```bash
npm run dev      # client on :5173, API on :5001
npm test         # backend and frontend tests
npm run lint
```

Open <http://localhost:5173>. Demo login: `demo@pantrypulse.dev` / `Demo@1234`

The API uses port 5001 because macOS AirPlay Receiver already uses 5000.

## Screenshots

| Pantry | Add item |
|---|---|
| ![Pantry list with filters and days left](docs/screenshots/pantry.png) | ![Add item form](docs/screenshots/add-item.png) |

| Shopping list | Login |
|---|---|
| ![Shopping list with restock buttons](docs/screenshots/shopping-list.png) | ![Login page](docs/screenshots/login.png) |

## Testing

85 backend tests and 24 frontend tests pass, with 97.6% backend line coverage. They include ownership isolation, parallel requests and every edge case of the "use" and "restock" rules.

Testing exposed a real bug: items created in the same millisecond could appear oldest first under "Recently added". [docs/TESTING.md](docs/TESTING.md) explains it, and has the full coverage list and a manual checklist.

## Known limitations

- No email verification, password reset or refresh tokens. A login lasts 7 days, and logging out clears the cookie but does not revoke the token.
- No unit conversion: 500 ml and 1 l of milk are separate entries.
- "Today" is the UTC day, so in India an item changes status at 05:30 rather than at midnight.
- One account per pantry: no sharing within a household.
- No notifications or image uploads. Expiring items are only visible in the app.
- Using up or restocking an item writes to two collections without a transaction, so a database failure between the writes could lose the second one.
- The cookie settings expect the client and API on the same site. Hosting them on unrelated domains needs extra CSRF protection.
- Reloading the page while the API is down shows the login page, because the client cannot check the session. Reloading once it is back restores the login.
- `npm audit` reports advisories for the Mongoose 8 and React Router 6 release lines. The MongoDB driver ones need options this app does not set, or a `mongodb+srv://` address with tampered DNS. Upgrade to Mongoose 9 before using an Atlas `mongodb+srv://` address in production.

---

## AI development experience

I built PantryPulse with **Claude Code**, Anthropic's coding agent. It wrote most of the code, tests and documentation. I gave it a written specification and working rules, made the decisions it brought to me, and checked the result.

My main rules were to follow a fixed build order in small commits, to keep the code simple enough for me to explain, and never to say something works without running it.

### Activities

**1. Building the API from the specification**
- **What I asked for:** models, login, pantry items, validation, dashboard and shopping list, built in that order.
- **What it produced:** the Express API, with business rules in services and every query limited to the logged-in user.
- **How it was checked:** requests against a running server at each stage, then automated tests, including one user trying to reach another user's items.
- **Commits:** `eff5be6`, `32f96af`, `d28ac88`

**2. Getting "use" and "restock" right**
- **What I asked for:** using an item up adds it to the shopping list, and restocking puts it back in the pantry.
- **What it produced:** single atomic database updates, so two requests at once cannot overdraw stock or add it twice. It also rounds quantities, because 0.3 − 0.1 − 0.1 − 0.1 is not exactly 0 in floating point.
- **How it was checked:** tests with parallel requests and decimal amounts.
- **Commits:** `714bb67`, `7076052`

**3. Tracking down a test that failed only sometimes**
- **What happened:** one backend test failed in a run where no backend code had changed.
- **How AI helped:** it repeated the tests until the failure came back, traced it to items created in the same millisecond, and wrote a test that fails every time without the fix.
- **Commit:** `0a4f228`

**4. Fixing a failed GitHub Actions run**
- **What I asked for:** I shared a screenshot of my Actions page, where the first run had failed and the second had passed.
- **How AI helped:** it compared the timings and concluded that the first-time MongoDB download was using up the tests' time limit. It showed that a slow download breaks the old setup and not the new one.
- **Commit:** `c1f5584`

### What I checked myself

- Ran the app and clicked through it
- Ran the automated tests
- Read through how the main files work
- Pushed the repository and checked the GitHub Actions results

### Where the AI was wrong

- **Sorting:** the bug in activity 3 was in code the AI had written. Its tests passed many times before one run exposed it.
- **Layout:** its first version of the "Use" box was too wide. The tests could not see that, but a screenshot did (`492c03a`).
- **Test setup:** its first version depended on a fast download, the most likely cause of the failed run in activity 4.
- **Documentation:** it first wrote that reloading the page while the API is down shows an error. Trying it showed the login page instead, so the text was corrected.

What I take from this is that passing tests are not proof. Each of these was found by running the real thing.
