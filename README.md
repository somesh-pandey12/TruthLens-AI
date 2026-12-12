<p align="center">
  <img src="docs/banner.png" alt="TruthLens: check a claim against live sources before you share it" width="100%">
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-20232A?style=flat&logo=react&logoColor=61DAFB">
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-20232A?style=flat&logo=vite&logoColor=FFD62E">
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind-3-20232A?style=flat&logo=tailwindcss&logoColor=38BDF8">
  <img alt="Node.js 18+" src="https://img.shields.io/badge/Node.js-18%2B-20232A?style=flat&logo=nodedotjs&logoColor=6CC24A">
  <img alt="Express 4" src="https://img.shields.io/badge/Express-4-20232A?style=flat&logo=express&logoColor=FFFFFF">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-20232A?style=flat&logo=mongodb&logoColor=47A248">
</p>

# TruthLens

TruthLens is a claim-verification web app. You submit a headline, a forwarded message or a news link; it searches the live web for evidence, has an AI model weigh that evidence, and returns a sourced assessment: a verdict, a credibility score and the list of sources it relied on.

**Live:** https://truth-lens-ai-pi-nine.vercel.app

## Screenshots

*Screenshots use sample data.*

<p align="center">
  <img src="docs/screenshots/home.png" alt="Landing page" width="900">
</p>

<p align="center">
  <img src="docs/screenshots/report.png" alt="Assessment report with verdict, credibility score and evidence" width="640">
</p>

<table>
  <tr>
    <td width="62%" valign="top">
      <img src="docs/screenshots/history.png" alt="Saved assessments with verdict tags" width="100%">
    </td>
    <td width="38%" valign="top">
      <img src="docs/screenshots/mobile.png" alt="Assessment report on a phone" width="100%">
    </td>
  </tr>
</table>

## How an assessment is produced

1. **Input.** Up to 5,000 characters of text, a link, or both. If a link is given, the article text is fetched (Tavily Extract).
2. **Search.** Up to two queries are built, one from the URL slug and one from the submitted text. Each is run against Tavily Search (6 results per query). Duplicate URLs are dropped and at most 8 sources are kept as evidence.
3. **Assessment.** The submission, the article text (if any) and the numbered evidence go to a Groq-hosted model with `temperature: 0.1` and JSON output. The prompt tells the model to judge only from the evidence provided. Models listed in `GROQ_MODEL` are tried in order, so a rate-limited or failing model falls through to the next.
4. **Post-processing.** The server clamps the output before it is stored:
   - an invalid verdict becomes `UNVERIFIED`;
   - with no evidence at all, the verdict is forced to `UNVERIFIED` and confidence is capped at 30;
   - `UNVERIFIED` scores are held between 35 and 65;
   - if every search call failed, a red flag says so.
5. **Storage.** The result is saved to the signed-in user's history. A failed save never hides the result from the user.

Results from the same website as a submitted link are treated as proof that the article exists, not as independent confirmation.

## Design decisions

- **Evidence first.** The model is instructed to judge only from retrieved sources and to answer `UNVERIFIED` when they do not cover the claim, instead of falling back on what it remembers.
- **Guardrails outside the model.** Score and confidence limits are enforced in code, so a badly behaved model response cannot produce a confident verdict without evidence.
- **Trust the server, not the browser.** The Google ID token is verified on the server and only then exchanged for the app's own session token.
- **Degrade rather than fail.** Model fallback, database reconnect with retry, a clear 503 while the database is down, and an explicit red flag when web search is unavailable.
- **Protect paid quotas.** Analysis requires sign-in and is rate limited, so anonymous traffic cannot spend Groq or Tavily usage.

## Stack

| Layer | Technology |
|---|---|
| Client | React 18, Vite 5, Tailwind CSS 3, React Router 6, `@react-oauth/google` |
| Server | Node.js (>= 18.11), Express 4, Mongoose 8, helmet, cors, express-rate-limit, jsonwebtoken, google-auth-library |
| Data | MongoDB (Atlas in production) |
| External APIs | Google Identity Services, Groq (chat completions), Tavily (search and extract) |
| Hosting | Vercel (client), Render (server) |

## Architecture

```
Browser (Vercel)
  │  Google sign-in  ──►  ID token
  │  POST /api/auth/google { credential }
  ▼
Express API (Render)
  ├─ verifies the ID token against GOOGLE_CLIENT_ID, issues its own 7-day JWT
  ├─ /api/analysis/analyze ──► Tavily (extract + search) ──► Groq ──► MongoDB
  └─ /api/analysis/history  ◄── MongoDB
```

## Repository layout

```
.
├── client/                     React single-page app
│   └── src/
│       ├── components/         Navbar, Analyzer, ResultView, GoogleSignIn, ...
│       ├── context/            AuthContext (session state)
│       ├── lib/                api.js (fetch wrapper), verdict.js (labels and colours)
│       └── pages/              Home, Login, History, Methodology
├── server/
│   └── src/
│       ├── config/             env parsing, MongoDB connection
│       ├── controllers/        auth and analysis handlers
│       ├── middleware/         auth, requireDb, rate limits, error handling
│       ├── models/             User, Analysis
│       ├── routes/
│       ├── services/           analyzer (pipeline), groq, tavily
│       └── server.js           entry point
├── docs/                       README images
└── render.yaml                 Render service definition
```

## Running locally

Requirements: Node.js 18.11 or newer, a MongoDB database (a local instance or a free Atlas cluster), a [Groq](https://console.groq.com) API key, a [Tavily](https://tavily.com) API key and a Google OAuth client ID (see below).

```bash
# server
cd server
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
# fill in the values, then:
npm run dev                 # http://localhost:5000

# client (second terminal)
cd client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

The server logs a warning for every missing key at start-up. In development it falls back to an insecure `JWT_SECRET`; in production it refuses to start without one.

## Configuration

### Server (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Signs session tokens. Use 32 or more random characters |
| `GOOGLE_CLIENT_ID` | yes | OAuth client ID; ID tokens are verified against it |
| `GROQ_API_KEY` | yes | Groq API key |
| `TAVILY_API_KEY` | yes | Tavily API key |
| `CLIENT_URL` | yes | Allowed browser origin(s), comma separated, no trailing slash |
| `GROQ_MODEL` | no | Comma-separated model list, tried in order. Default: `openai/gpt-oss-120b,qwen/qwen3.6-27b,openai/gpt-oss-20b` |
| `PORT` | no | Defaults to `5000` |
| `NODE_ENV` | no | `production` enables stricter start-up checks |
| `RENDER_EXTERNAL_URL` | no | If set in production, the server pings its own `/health` every 10 minutes |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Client (`client/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the server, e.g. `http://localhost:5000` |
| `VITE_GOOGLE_CLIENT_ID` | The same OAuth client ID as the server |

Vite inlines these at build time, so changing them on Vercel requires a redeploy.

## Google sign-in setup

1. In the [Google Cloud Console](https://console.cloud.google.com), create a project and configure the OAuth consent screen (External).
2. Publish the consent screen. In "Testing" mode only listed test users can sign in.
3. Create an OAuth client ID of type **Web application**.
4. Under **Authorized JavaScript origins**, add `http://localhost:5173` and your production client origin. No redirect URIs are needed: the app uses the ID-token flow.
5. Put the client ID in both `.env` files.

## API

Base path: `/api`. Protected routes expect `Authorization: Bearer <token>`.

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/health` | no | Liveness check; includes the deployed commit |
| POST | `/api/auth/google` | no | Exchange a Google ID token (`{ credential }`) for a session token |
| GET | `/api/auth/me` | yes | Current user |
| GET | `/api/analysis/status` | no | Database state, whether keys are configured, allowed origins |
| POST | `/api/analysis/analyze` | yes | Run a verification (`{ text, url }`) |
| GET | `/api/analysis/history?page=` | yes | The user's saved assessments, 10 per page |
| DELETE | `/api/analysis/history/:id` | yes | Delete one assessment |

Example response from `POST /api/analysis/analyze`:

```json
{
  "verdict": "MISLEADING",
  "score": 38,
  "confidence": 82,
  "claim": "Drinking hot lemon water every morning completely cures cancer.",
  "summary": "No clinical evidence shows that lemon water cures cancer...",
  "tone": "sensational",
  "redFlags": ["Promises a complete cure with no qualification"],
  "sources": [
    { "title": "Can lemon water treat or prevent cancer?", "url": "https://...", "domain": "example.org", "stance": "contradicts" }
  ],
  "usedArticle": false,
  "searchedAt": "2026-12-12T07:11:00.000Z",
  "saved": true
}
```

`verdict` is one of `TRUE`, `FALSE`, `MISLEADING`, `UNVERIFIED`. `stance` is `supports`, `contradicts` or `neutral`.

Rate limits (per IP): 300 requests per 15 minutes across `/api`, 8 analyses per minute, and 20 failed sign-in attempts per 15 minutes.

## Security notes

- The Google ID token is verified on the server (signature, expiry, audience) and the account's email must be verified by Google. The browser never decides who a user is.
- Sessions are the app's own JWTs, valid for 7 days. The client keeps the token in `localStorage`, which is simple but readable by any script on the page. The app renders no user-generated HTML, but keep that trade-off in mind if you extend it.
- CORS uses an allow-list taken from `CLIENT_URL`. `helmet` sets standard security headers, JSON bodies are limited to 100 kB, and every history query is scoped to the authenticated user.

## Deployment

**Server on Render.** `render.yaml` defines the service (root directory `server`, health check `/health`). Set the secret variables listed above in the dashboard. Make sure the deploy marked *Live* is the commit you expect; a failed deploy leaves the previous version running.

**Client on Vercel.** Import the repository with root directory `client` and the Vite preset. Set `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID`. `vercel.json` rewrites all paths to `index.html` so client-side routes survive a refresh.

**Order that avoids most first-deploy problems:**

1. MongoDB Atlas: create the cluster and allow network access from Render.
2. Google Cloud: create the OAuth client.
3. Render: deploy the server with all variables.
4. Vercel: deploy the client with the Render URL.
5. Set `CLIENT_URL` on Render to the final Vercel URL and add that URL to the Google authorized origins.

The Render free tier sleeps when idle, so the first request after a pause can take 30 to 60 seconds. The client sends a request to `/health` on load to wake it early.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Browser reports a CORS error | `CLIENT_URL` does not match the page's origin exactly (scheme and host, no trailing slash). Open `/api/analysis/status` and compare `allowedOrigins`. Each Vercel preview URL is a different origin. |
| `Route not found: POST /api/auth/google` | The running server is an older commit. Check the Render deploy list and compare `commit` in `/health` with your latest commit. |
| Google `origin_mismatch` | The page's origin is missing from the Authorized JavaScript origins. |
| `Google sign-in failed` (401) | `GOOGLE_CLIENT_ID` on the server differs from `VITE_GOOGLE_CLIENT_ID` on the client. |
| `Database is not connected yet` (503) | Wrong `MONGO_URI`, or Atlas network access does not include the server. The server retries every 10 seconds. |

## Limitations

- Assessments are automated and there is no human review. The model can be wrong.
- Quality depends on what the search returns. Results can be incomplete, outdated or biased, and very recent events are often `UNVERIFIED`.
- Opinions, predictions and satire cannot be verified as true or false.
- The score is an indication, not a measurement. Confirm anything important with primary sources.