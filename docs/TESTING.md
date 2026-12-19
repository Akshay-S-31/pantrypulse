# Testing

## Run the tests

```bash
npm test                 # backend, then frontend
npm run test:coverage    # backend with a coverage report
npm run lint             # ESLint and Prettier
```

No MongoDB is needed: the backend tests start a real MongoDB in memory. The first run downloads it (about 85 MB).

## Results

| Suite | Tools | Tests |
|---|---|---|
| Backend | Jest, Supertest, mongodb-memory-server | 85 passing |
| Frontend | Vitest, React Testing Library | 24 passing |

Backend line coverage is **97.6%**. The run fails below 80%. `index.js` (process start-up) and the seed script are left out of the figure, because they are run by hand.

## What is covered

| File | Covers |
|---|---|
| `auth.test.js` | Registration rules, password hashing, duplicate email, login, missing, tampered and expired tokens, logout |
| `pantry.test.js` | CRUD, each validation rule, filters, sorting, pages, ownership isolation, every `use` edge case including parallel requests |
| `dashboard.test.js` | Counts against a known fixture, an empty pantry, other users' items excluded |
| `shopping.test.js` | CRUD, ownership, and the restock rules: create, merge, refill, different unit, double restock |
| `app.test.js` | Health check, 404, CORS, rate limit, error mapping |
| `ItemForm.test.jsx` | Client validation, submitted values, editing, errors from the API |
| `FilterBar.test.jsx` | Each filter, clearing filters, the 300 ms debounce |
| `ProtectedRoute.test.jsx` | Loading, redirect to login, redirect after a later 401 |
| `StatusBadge.test.jsx` | Every status as text, and the days-left wording |

There are no automated browser tests in the repository. The pages themselves are covered by the manual checklist below.

## Do the tests catch real mistakes?

Six important rules were broken on purpose, one at a time, to see whether the backend suite noticed. Each change made at least one test fail:

1. Delete without the owner check
2. Use without the stock check
3. Restock matching across users
4. "Expiring soon" ending one day early
5. Dashboard counting used-up items
6. Restock allowed twice

## Bugs found and fixed

**"Recently added" could show the older item first.** One sorting test failed in a run where no backend code had changed. Repeating the test files showed that `?sort=-created` failed in 2 of 14 runs. Two items created in the same millisecond have equal `createdAt` values, and the tie-breaker sorted `_id` ascending, so the older one came first. It now sorts descending. The shopping list had no tie-breaker, so it got the same one. A new test gives two items the same creation time and fails every time without the fix.

**The "Use" amount box was too wide.** This showed up in a screenshot, not in a test. A global `input` rule and the component's rule had equal specificity, so stylesheet order decided the winner. The width is now set on the wrapping label, which the global rule does not touch.

## Manual test checklist

Run `npm run seed` and `npm run dev`, then open <http://localhost:5173>.

- [ ] Opening `/pantry` while logged out redirects to login, and logging in returns to the pantry
- [ ] A wrong password shows an error and stays on the page
- [ ] Registering with empty fields shows an error for each field
- [ ] The demo account shows 3 expired, 6 expiring soon and 16 fresh right after seeding
- [ ] A dashboard card opens the pantry with that status selected
- [ ] Search, each filter and each sort change the list, and a refresh keeps them
- [ ] Next and Previous move through the pages
- [ ] Adding an item with a past expiry date is refused
- [ ] Editing an item saves, and a past date is allowed
- [ ] Using more than is left is refused
- [ ] Using all of an item marks it "Used up" and adds it to the shopping list
- [ ] With "Add to my shopping list when it runs out" off, nothing is added
- [ ] Deleting asks for confirmation, and Escape cancels
- [ ] Restock ticks the entry and puts it back in the pantry
- [ ] With the API stopped, moving to another page shows an error, and "Try again" works once it is back
- [ ] Everything works with the keyboard alone, with a visible focus ring
- [ ] At 360 px wide nothing scrolls sideways
- [ ] Logging out returns to the login page
