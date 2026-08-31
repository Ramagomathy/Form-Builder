# Form Builder

A drag-and-drop form builder: design a form, publish it to an environment, then
render it on any site via an SDK or a self-contained HTML export.

## The four projects

| Project | What it is | Port |
|---|---|---|
| `form-builder-service` | Forms, fields and publish records (NestJS + MongoDB) | `3006` |
| `form-builder-analytics` | Submissions and interaction analytics (NestJS + MongoDB) | `4000` |
| `form-builder-frontend` | The builder UI (React 19 + Vite + Redux Toolkit) | `5173` |
| `form-builder-sdk` | Client library that fetches and renders published forms | — |
| `demo-site-form` | Example consumer site using the SDK | `5174` |

The two services are deliberately separate: form *definitions* are authored
rarely and read often, while submissions and tracking events are high-volume
writes. They use different databases and can scale independently.

## Prerequisites

- Node.js 20+
- MongoDB running on `localhost:27017`

Either a local install (`brew services start mongodb-community`) or a container:

```bash
docker run -d --name form-builder-mongo -p 27017:27017 mongo:7
```

Both services create their own database on first write, so there is no schema
or seed step.

## First-time setup

Order matters in one place only: **the SDK must be built before the demo site
installs**, because the demo site consumes it as a local `file:` dependency.

```bash
# 1. SDK first — demo-site-form depends on its dist/ output
cd form-builder-sdk        && npm install && npm run build

# 2. Services
cd ../form-builder-service   && npm install && cp -n .env.example .env
cd ../form-builder-analytics && npm install && cp -n .env.example .env

# 3. Apps
cd ../form-builder-frontend  && npm install && cp -n .env.example .env
cd ../demo-site-form         && npm install
```

> **form-builder-frontend note:** if you are pulling this after the Contentstack
> removal, delete `node_modules` and `package-lock.json` first. The old lockfile
> still pins the private-registry UI package and a plain `npm ci` will fail.
> ```bash
> cd form-builder-frontend && rm -rf node_modules package-lock.json && npm install
> ```

## Running

Four terminals. Start the services before the UI so the first page load has an
API to talk to.

```bash
cd form-builder-service   && npm run start:dev    # :3006
cd form-builder-analytics && npm run start:dev    # :4000
cd form-builder-frontend  && npm run dev          # :5173
cd demo-site-form         && npm run dev          # :5174
```

API docs (Swagger): <http://localhost:3006/docs> and <http://localhost:4000/api/docs>

## How the pieces talk

```
form-builder-frontend ──── forms / fields / publish ────► form-builder-service :3006
         │                                                        │
         └──── submissions / analytics ───► form-builder-analytics :4000
                                                   ▲
                                                   │ submit + track
demo-site-form ── form-builder-sdk ── GET /publish/:projectKey/:formId ─► :3006
```

A published form is addressed by two values: the **project key** (from the
form's project connection in Settings) and the **form id**. The SDK's `getForm`
takes them in that order.

## Configuration

Every variable has a working default in the matching `.env.example`.

| Project | Variable | Default |
|---|---|---|
| `form-builder-service` | `PORT` | `3006` |
| | `MONGODB_URI` | `mongodb://localhost:27017/form-builder-service` |
| `form-builder-analytics` | `PORT` | `4000` |
| | `MONGODB_URI` | `mongodb://localhost:27017/form-builder-analytics` |
| `form-builder-frontend` | `VITE_API_URL` | `http://localhost:3006` |
| | `VITE_ANALYTICS_URL` | `http://localhost:4000` |
| | `VITE_ORGANIZATION_UID`, `VITE_USER_ID` | any non-empty value |

There is **no authentication layer**. `VITE_ORGANIZATION_UID` and `VITE_USER_ID`
are passed as plain request headers and trusted as-is, so the services must not
be exposed publicly as they stand.

The SDK reads its own hosts from `form-builder-sdk/src/client/config.ts`, where
they are module constants rather than environment variables. Point the SDK at a
non-local backend by editing that file and rebuilding.

## Smoke test

Verifies the whole pipeline in about two minutes.

1. **Create** — open <http://localhost:5173>, click **New Form**, give it a
   title, pick single- or multi-page.
2. **Build** — drag fields onto the canvas. Edit labels and validation in the
   right sidebar. Click **Save**.
3. **Connect a project** — go to **Settings → Project**. Enter any project name
   and project key (there is no external system to validate against — the key is
   just the public address your form is fetched by). Keep or edit the default
   environments, then **Connect**.
4. **Publish** — click **Publish**, tick an environment, confirm. You should get
   a success dialog and one downloaded HTML file per environment.
5. **Verify the API** — with the project key and form id from Settings:
   ```bash
   curl -H "environment: development" \
     http://localhost:3006/publish/<projectKey>/<formId>
   ```
   Expect the form JSON with a `project` object and a `pages` array.
6. **Submit** — open the downloaded HTML file in a browser and submit it, or use
   the demo site. Then check it landed:
   ```bash
   curl http://localhost:4000/api/submissions/form/<formId>
   ```
7. **See it in the UI** — enable analytics for the form in **Settings**, then
   open **Submissions** and **Analytics**.

If step 6 returns an empty array, the form was exported without analytics
enabled — analytics is opt-in per form in Settings.

## Tests

```bash
cd form-builder-sdk       && npm test
cd form-builder-analytics && npm run build && node test/logic-test.js && node test/route-test.js
```

The analytics tests are dependency-free and need no database: they stub the
Mongoose models and assert the response shapes the frontend's TypeScript
interfaces expect.

## Known gaps

- **No auth.** Organization and user identity come from unverified headers.
- **Visitor identity for tracking events is IP-based.** The tracker payload has
  no user id, so events are grouped by request IP. Behind a proxy that does not
  set `x-forwarded-for`, all visitors collapse into one bucket.
- **`demo-site-form` renders from local mocks** (`src/mocks/formMocks.ts`) rather
  than fetching a published form, so it exercises the SDK's renderer but not the
  SDK → service fetch path. Step 5 above covers that path directly.
- **The SDK hardcodes its hosts** rather than reading environment variables.
- **`form-builder-service` publish records are per-environment**, so one logical
  publish across three environments is three documents.
