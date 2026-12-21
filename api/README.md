# api – URG Juice Shop API tests

Two layers against the local Juice Shop (`http://localhost:3000`):

| Layer | Location | Run |
|---|---|---|
| Postman collection (16 requests, token chaining, tests on every request) | `postman/` | `npm run test:postman` |
| Playwright + TypeScript suite (28 tests, JSON Schema check on every response) | `tests/`, `src/` | `npm test` |

## Setup
1. Start Juice Shop on port 3000.
2. `npm install`
3. Optional: copy `.env.example` to `.env` to point at another URL.

## Coverage
- `auth.spec.ts` – registration, login, wrong password, whoami
- `products.spec.ts` – search, empty search, no match, quote input, product by id, security header
- `basket.spec.ts` – read/add items, no-token access, BVA on quantity (-1, 0, 1, 5, 6), update past the limit, duplicate add
- `authorization.spec.ts` – user A vs user B's basket, user listing

A failing test here is a finding: each failure must be linked to a defect in Jira.

## Importing the collection into Postman
File → Import → select both files in `postman/`, then choose the "URG local" environment. Run the folders in order.
