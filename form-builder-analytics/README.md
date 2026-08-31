# form-builder-analytics

Submissions and interaction-analytics service for the form builder.

This service exists because the form builder's **Submissions** and **Analytics**
pages, the **form-builder-sdk**, and exported form HTML all post to and read from
an analytics API on port `4000`. Form definitions themselves live in
`form-builder-service` (port `3006`) — this service only stores what happens
*after* a form is rendered.

## Running

```bash
npm install
cp .env.example .env    # already provided; edit if your Mongo differs
npm run start:dev
```

Requires MongoDB. Defaults to `mongodb://localhost:27017/form-builder-analytics`
— a separate database from `form-builder-service`, so form definitions and
submission data stay independent.

Swagger UI: <http://localhost:4000/api/docs>

## Endpoints

All routes are under the global `/api` prefix, and every response is wrapped as
`{ "success": true, "data": ... }` — the frontend checks `success` before
reading `data`.

| Method | Path | Used by |
|---|---|---|
| `POST` | `/api/submissions/submit` | SDK + exported form HTML, on submit |
| `GET` | `/api/submissions/form/:formId` | Submissions page — table rows |
| `GET` | `/api/submissions/form/:formId/stats` | Submissions page — header counters |
| `POST` | `/api/analytics/track` | SDK + exported HTML, per field interaction |
| `GET` | `/api/analytics/submissions/:formId` | Analytics page — basic analytics |
| `GET` | `/api/advancedAnalytics/:formId` | Analytics page — per-visitor detail |
| `GET` | `/api/advancedAnalytics/:formId/summary` | Analytics page — summary tiles |

`advancedAnalytics` is camelCase because that is the URL the existing frontend
already calls.

## Data model

Two collections, both keyed by `formId`:

- **`submissions`** — one document per completed submission: `submittedData`
  (field id → value), plus `metadata.completionTime`, `userAgent` and
  `ipAddress`.
- **`analytics_events`** — one document per interaction (`focus`, `change`,
  `blur`, …), carrying `fieldId`, `fieldLabel` and `value`.

### How visitors are identified

Submissions arrive with an explicit `userId` (the SDK resolves the visitor's
public IP client-side before posting). Tracking events **do not** carry one —
the tracker payload is `{ eventType, fieldId, fieldLabel, value, formId,
timestamp }`. So for events the service falls back to the request IP
(`x-forwarded-for`, else `request.ip`). That is what allows the advanced
analytics views to group events per visitor.

Consequence worth knowing: behind a proxy that does not set
`x-forwarded-for`, every visitor collapses into one bucket. If you need
reliable per-visitor analytics in production, have the SDK send an explicit
`userId` on track calls too — the DTO already accepts one.

## Derived values

Aggregation happens in the service layer, not in Mongo, so the logic is
readable and unit-testable:

- `completionRate` — share of submissions where a field was answered. Blank
  strings, `null` and empty arrays count as unanswered.
- `topValues` — the 5 most frequent answers per field, with percentages
  relative to *answered* submissions (not all submissions).
- `sessionDuration` — seconds between a visitor's first and last event, so a
  single-event visitor is `0`.
- `activeUsers` — visitors with at least one event in the last 24 hours.

Empty forms return fully-zeroed structures rather than erroring, so the
Analytics page renders an empty state instead of failing.

## Tests

`test/` holds two dependency-free scripts. Run `npm run build` first, as both
load from `dist/`:

```bash
node test/logic-test.js    # aggregation math + response shapes, stubbed models
node test/route-test.js    # route registration + param precedence, stubbed services
```

`logic-test.js` asserts the response shapes against what the frontend's
TypeScript interfaces expect. `route-test.js` guards the routing hazard where
`/:formId/summary` could be shadowed by `/:formId`.
