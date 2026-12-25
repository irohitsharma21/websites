# Voice token: the live voice call on the main site

What was read, on 25 Dec 2026 (official docs only):

| Question | What the docs say | Where |
|---|---|---|
| Does "Gemini Flash 3.1 live preview" exist? | Yes. The model ID is `gemini-3.1-flash-live-preview`. Google's newer live models are `gemini-live-1` and `gemini-4-live`; the 3.1 preview is still listed. | https://aistudio.google.com/docs/live-api/capabilities (ai.google.dev now redirects here) and https://docs.livekit.io/agents/models/realtime/plugins/gemini/ |
| Gemini price | Free tier: "Free of charge", but Google uses free-tier content to improve its products. Paid tier: audio in $3.00 per 1M tokens (about $0.005 a minute), audio out $12.00 per 1M tokens (about $0.018 a minute), text in $0.75, text out $4.50. A 90-second call is at most about 3.5 US cents. | https://aistudio.google.com/docs/pricing |
| Gemini free-tier limits | Only `gemini-live-1` has numbers on the page (5 requests a minute, 20 a day, 5 sessions at once). For `gemini-3.1-flash-live-preview` the page says to look at the rate-limit dashboard in Google AI Studio. | https://aistudio.google.com/docs/rate-limits |
| LiveKit Cloud free plan ("Build") | 1,000 agent session minutes and 5,000 WebRTC participant minutes a month, 5 agent sessions at once, 100 connections at once. The allowance is a hard cap: when it is used up new calls fail, with no bill. It resets on the 1st of the month and is shared by all your free projects. After a quiet spell the agent can take 10 to 20 seconds to join. | https://docs.livekit.io/deploy/admin/quotas-and-limits/ |
| Token for a public page | LiveKit's "development token server" is for development only: "any frontend app can request a token with any permissions". LiveKit Cloud does not host a production token endpoint, so a small endpoint of your own is needed. That is this folder. | https://docs.livekit.io/frontends/authentication/tokens/sandbox-token-server/ and https://docs.livekit.io/frontends/authentication/tokens/endpoint/ |
| Dispatching the agent from the token | A token can carry `roomConfig.agents[{ agentName, metadata }]`. LiveKit dispatches that agent when the token creates the room. If the room already exists the dispatch is ignored. | https://docs.livekit.io/agents/server/agent-dispatch/ |
| Room API used for the hard stop | `POST /twirp/livekit.RoomService/ListRooms` needs `roomList`; `DeleteRoom` needs `roomCreate` and disconnects everyone in the room. | https://docs.livekit.io/reference/server/server-apis/ |
| Live captions in the page | Text stream topic `lk.transcription`; the sender identity says whose words they are. | https://docs.livekit.io/agents/build/text/ |
| Checking a deployed agent | `lk cloud auth`, then `lk agent status`, `lk agent logs`. Secrets: `lk agent secrets`, `lk agent update-secrets`. | https://docs.livekit.io/deploy/agents/quickstart/ and https://docs.livekit.io/deploy/agents/secrets/ |

## What this is

One small function with no dependencies. The page calls it with `POST`, and it answers
`{ url, token, room, maxSeconds }`. The token lasts 2 minutes and can do one thing: join one new room
named `demo-<time>-<random>` as one caller with a microphone. The token also dispatches **your existing
voice worker** into that room and tells it, in the dispatch metadata, to play Baarah Chulhe, the same made-up
restaurant as the scripted call (`agent-config.mjs`). No agent code is written or deployed here.

Protections: allowed origins only, POST only, 3 calls an hour per address, 60 a day, at most 2 demo rooms live
at once, and any demo room older than 150 seconds is deleted before a new token is given. Recording consent is
`false` and there is no `call_id`, so the worker reports to no backend.

## Plan A: reuse your existing voice worker (your steps)

1. Check the worker is still deployed. In a terminal: `lk cloud auth` (sign in, pick the project), then from the
   worker's folder `lk agent status`. It should say it is running. Note the agent name it registers under.
2. Open the LiveKit Cloud dashboard, your project, Settings, API keys. Create a key for the website
   (or use an existing one). You need the project URL (`wss://...livekit.cloud`), the API key and the API secret.
3. Open Vercel, the main site's project, Settings, Environment Variables. Add these four yourself, for Production:
   `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_AGENT_NAME`. Do not send the key or secret to anyone.
4. Tell the developer "done". Nothing secret needs to be sent. The developer then switches the page on
   (`NEXT_PUBLIC_VOICE_LIVE=1`), copies this function into the site's build output and deploys.

For the developer: copy `index.mjs`, `handler.mjs`, `agent-config.mjs` and `.vc-config.json` to
`.vercel/output/functions/api/voice-token.func/` (Build Output API, runtime `nodejs22.x`). The page calls
`/api/voice-token` unless `NEXT_PUBLIC_VOICE_TOKEN_URL` says otherwise. Local run: copy `.env.example` to `.env`,
fill it, `npm run dev`, then `POST http://localhost:8788/api/voice-token`. Checks: `npm run check`.

## Honest limits

- **The 90 seconds is kept by the page, not by LiveKit.** The page hangs up at 90 s. Someone who takes a token
  and bypasses the page can stay until your worker's own maximum call length. The only hard stop this function
  has is deleting demo rooms older than 150 s, and that runs only when the next person asks for a token.
- **The counters are in memory.** On Vercel each running copy keeps its own and they reset when it sleeps. The
  "2 rooms live" check asks LiveKit itself, so that one holds. The real ceiling is your LiveKit and Gemini plan quota.
- **Visible to anyone who inspects the page:** the LiveKit project address, the room name, and (inside the token,
  which is only signed, not encrypted) the agent name and the business text in `agent-config.mjs`. No key or secret is in it.
- **Cost.** LiveKit free plan: a hard cap, no bill. Gemini: free tier costs nothing but Google may use the audio to
  improve its products; on the paid tier a 90 s call is at most about 3.5 US cents, so 60 calls a day is at most about $2.10 a day.
- **What the worker keeps.** This site stores nothing. Your worker keeps its own event log when no backend is
  configured, and that log can include the words spoken. Check that before the page says more than "this site stores nothing".

## Plan B: the old worker is gone

Deploy a small fresh agent to LiveKit Cloud (Python, `livekit-agents[google]`, `google.realtime.RealtimeModel` with
`gemini-3.1-flash-live-preview`, `@server.rtc_session(agent_name=...)`), with `lk agent create` and the Gemini key set as a
LiveKit secret. A first draft was started in `services/voice-agent/` and deleted unfinished: nothing of it remains.
This function stays the same; only `LIVEKIT_AGENT_NAME` and the metadata shape in `agent-config.mjs` would change.

## Not tested (no keys were available)

Nothing here has talked to a real LiveKit project, your worker, or Gemini. Check on the first real run:
the token is accepted and the room is created; the worker is dispatched from `roomConfig.agents` and accepts the
metadata; it greets first, in the caller's language; captions arrive on `lk.transcription`; hanging up ends the
room; ListRooms and DeleteRoom work with the server token; the token (about 5,000 characters) is not too long
for the connection address; `x-real-ip` is set on Vercel so the per-address limit works.
