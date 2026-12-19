# Architecture

## Overview

```mermaid
flowchart LR
  subgraph Browser
    Pages["Pages and components"] --> Hooks["Hooks (useFetch, usePantry)"]
    Pages --> Auth["AuthContext"]
    Hooks --> Http["Axios client"]
    Auth --> Http
  end

  subgraph Server["Express API (/api/v1)"]
    Routes["Routes"] --> MW["Middleware: auth, validate"]
    MW --> Controllers
    Controllers --> Services["Services (business rules)"]
    Services --> Models["Mongoose models"]
    Errors["errorHandler"]
  end

  Http -- "JSON + httpOnly cookie" --> Routes
  Models --> DB[("MongoDB")]
  MW -. "error" .-> Errors
  Services -. "error" .-> Errors
  Errors -. "JSON error" .-> Http
```

## Request lifecycle

Taking `POST /api/v1/pantry/:id/use` with the body `{ "amount": 1 }`:

1. **App middleware** ([app.js](../server/src/app.js)) sets security headers, checks CORS, parses JSON and cookies, and strips MongoDB operators such as `$gt` from input.
2. **`requireAuth`** verifies the JWT in the cookie and sets `req.userId`. No valid token means 401.
3. **`validate(useItemSchema)`** checks the body with Zod. A bad body means 400 with one detail per field.
4. **The controller** passes plain values to the service and sends back what it returns.
5. **The service** applies the rule: decrement atomically, and add a shopping entry if the item ran out.
6. **On any error**, `asyncHandler` forwards it to `errorHandler`, the only place that builds error responses.

## Data model

| Collection | Main fields | Indexes |
|---|---|---|
| `users` | `name`, `email`, `passwordHash` (excluded from queries by default) | unique `email` |
| `pantryitems` | `owner`, `name`, `category`, `quantity`, `unit`, `expiryDate`, `location`, `notes`, `autoRestock` | `owner`; `owner + expiryDate`; text on `name` |
| `shoppingitems` | `owner`, `name`, `quantity`, `unit`, `checked`, `sourceItem` | `owner` |

`status` (fresh, expiring soon, expired) is not stored. It depends on today's date, so a stored value would become wrong overnight.

## Design decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| JWT in an httpOnly, SameSite=Lax cookie | Page JavaScript cannot read it, and browsers do not send it on cross-site writes | Client and API must share a site. Hosting them on unrelated domains needs `SameSite=None` and CSRF tokens |
| Stateless JWT, no sessions collection | No database lookup on each request | A stolen token stays valid until it expires (7 days). Logout only clears the cookie |
| Ownership is part of every query | Another user's item looks exactly like a missing one, so the API returns 404 and does not confirm that it exists | Each service function must take `owner`. Tests cover this |
| Expiry rules live in one file, [expiry.js](../server/src/utils/expiry.js) | Badges, filters and dashboard counts cannot disagree | "Today" is the UTC day, not the user's local day |
| `$facet` for the dashboard | Five summaries over the same matched items in one query | All facets must fit in a single 16 MB document, which is far beyond a household pantry |
| Single atomic updates for use and restock | Two requests at once cannot overdraw stock or add it twice | The update is an aggregation pipeline, which is harder to read than `$inc`. It also rounds away floating point error |
| No multi-document transactions | They need a replica set, which makes local setup harder | If the database fails between the two writes of a use or restock, the second one is lost |
| Search uses an escaped, case-insensitive regex | A partial word such as "mil" finds "Milk" | It scans all of one user's items. The text index on `name` matches whole words only, so it is not used yet |
| Restock matches on name and unit | Adding 2 l to 500 ml would give a wrong total | The same food in two units becomes two entries |
| Restock keeps the earlier date if old stock remains | Old food is never hidden behind a newer date | The new pack may look as if it expires sooner than it does |
| Used-up items stay listed but leave the counts | Nothing is left to expire, and the entry is ready to be restocked | Dashboard totals can be lower than the pantry total |
| Rate limit on login and register only | They are the password-guessing targets. The client calls `/auth/me` on every page load | Other routes have no limit |
| Pantry filters live in the URL | Refresh keeps them, and dashboard cards can link to a filtered list | None worth noting at this size |
