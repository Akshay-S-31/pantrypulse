# API reference

Base URL: `http://localhost:5001/api/v1`

Login state is an httpOnly cookie named `token`. Browsers send it when the request includes credentials. With curl, use `-c jar -b jar`.

## Response format

```json
{ "success": true, "data": {}, "meta": {} }
```

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "expiryDate", "message": "Expiry date cannot be in the past" }]
  }
}
```

`meta` and `details` appear only where they apply. Outside production, 500 errors also include a `stack`.

| Status | Meaning |
|---|---|
| 400 | Invalid body, query or id, malformed JSON, or using more than is in stock |
| 401 | Not logged in, expired session, or wrong email or password |
| 404 | No such route, or no such item belonging to you |
| 409 | Email already registered, or shopping item already checked off |
| 429 | More than 10 login or register attempts from one IP in 15 minutes |
| 500 | Unexpected error |

## Endpoints

| Method and path | Login | Purpose |
|---|---|---|
| `POST /auth/register` | No | Create an account and log in |
| `POST /auth/login` | No | Log in |
| `POST /auth/logout` | No | Clear the cookie |
| `GET /auth/me` | Yes | Current user |
| `GET /pantry` | Yes | List items with filters, sorting and pages |
| `POST /pantry` | Yes | Add an item |
| `GET /pantry/:id` | Yes | Get one item |
| `PATCH /pantry/:id` | Yes | Change any fields of an item |
| `DELETE /pantry/:id` | Yes | Delete an item |
| `POST /pantry/:id/use` | Yes | Use some of an item |
| `GET /dashboard/summary` | Yes | Counts and soonest-expiring items |
| `GET /shopping` | Yes | List entries, unchecked first |
| `POST /shopping` | Yes | Add an entry |
| `PATCH /shopping/:id` | Yes | Change `name`, `quantity`, `unit` or `checked` |
| `DELETE /shopping/:id` | Yes | Delete an entry |
| `POST /shopping/:id/restock` | Yes | Check off an entry and add it to the pantry |
| `GET /health` | No | API and database state |

## Auth

### `POST /auth/register`

```json
{ "name": "Ann", "email": "ann@example.com", "password": "Passw0rd!" }
```

`name` is 2 to 50 characters. `password` is at least 8 characters and at most 72 bytes.

Response `201`, plus the cookie:

```json
{
  "success": true,
  "data": {
    "name": "Ann",
    "email": "ann@example.com",
    "createdAt": "2026-12-19T10:03:31.208Z",
    "updatedAt": "2026-12-19T10:03:31.208Z",
    "id": "6b265673887c9bce3f8cc946"
  }
}
```

`POST /auth/login` takes `email` and `password` and returns the same `data` with status `200`.

## Pantry

### `GET /pantry`

| Query | Values | Default |
|---|---|---|
| `search` | Any part of the name | |
| `category` | `produce`, `dairy`, `meat`, `grains`, `canned`, `frozen`, `beverages`, `snacks`, `condiments`, `other` | |
| `location` | `pantry`, `fridge`, `freezer` | |
| `status` | `fresh`, `expiring_soon`, `expired` (leaves out used-up items) | |
| `sort` | `expiry`, `-expiry`, `name`, `-created` | `expiry` |
| `page` | 1 or more | `1` |
| `limit` | 1 to 50 | `10` |

`data` is an array of items, with `"meta": { "page": 1, "limit": 10, "total": 26, "totalPages": 3 }`.

### `POST /pantry`

```json
{
  "name": "Milk",
  "category": "dairy",
  "quantity": 2,
  "unit": "l",
  "expiryDate": "2026-12-21",
  "location": "fridge",
  "notes": "Semi-skimmed",
  "autoRestock": true
}
```

`unit` is one of `pcs`, `g`, `kg`, `ml`, `l`, `pack`. `notes` and `autoRestock` are optional. `expiryDate` must be today or later. `PATCH` also accepts past dates.

Response `201`:

```json
{
  "success": true,
  "data": {
    "owner": "6b265682de8734be6b220d75",
    "name": "Milk",
    "category": "dairy",
    "quantity": 2,
    "unit": "l",
    "expiryDate": "2026-12-21T00:00:00.000Z",
    "location": "fridge",
    "notes": "Semi-skimmed",
    "autoRestock": true,
    "createdAt": "2026-12-19T10:03:46.572Z",
    "updatedAt": "2026-12-19T10:03:46.572Z",
    "status": "expiring_soon",
    "id": "6b265682de8734be6b220d77"
  }
}
```

### `POST /pantry/:id/use`

```json
{ "amount": 2 }
```

Returns the updated item and `"meta": { "addedToShoppingList": true }`. The flag is true when the item reached 0 and `autoRestock` is on. Using more than is left returns `400`:

```json
{ "success": false, "error": { "message": "Cannot use 0.5 kg: only 0.3 kg left" } }
```

## Dashboard

### `GET /dashboard/summary`

Used-up items are not counted. `soonestExpiring` holds up to five full pantry items that have not expired yet, shortened here.

```json
{
  "success": true,
  "data": {
    "statusCounts": { "fresh": 1, "expiring_soon": 2, "expired": 0 },
    "categoryCounts": [
      { "category": "produce", "count": 2 },
      { "category": "dairy", "count": 1 }
    ],
    "soonestExpiring": [{ "name": "Milk", "status": "expiring_soon" }]
  }
}
```

## Shopping

### `POST /shopping`

```json
{ "name": "Eggs", "quantity": 12, "unit": "pcs" }
```

`quantity` defaults to 1 and `unit` to `pcs`.

### `POST /shopping/:id/restock`

```json
{ "expiryDate": "2027-01-29" }
```

The body is optional. Without a date, the item expires 7 days from today.

- If the pantry has an item with the same name (ignoring case) and unit, the quantity is added to it. Its date becomes the new one if it was used up. Otherwise the earlier of the two dates is kept.
- If not, a new pantry item is created in category `other` and location `pantry`.

Returns `{ "shoppingItem": {}, "pantryItem": {} }` in `data`. Restocking an entry that is already checked returns `409`.

## Health

`GET /health` returns `{ "status": "ok", "db": "connected" }`, or status `503` with `{ "status": "error", "db": "disconnected" }`. It does not use the response format above.
