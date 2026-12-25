// Checks for the token function. Fake keys, no network: LiveKit's RoomService is a stand-in in this file.
//   npm run check
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createService, signJwt } from '../handler.mjs'
import { buildMetadata } from '../agent-config.mjs'

const KEY = 'APIfakekey123'
const SECRET = 'fake-secret-not-real-0123456789abcdef'
const ORIGIN = 'http://localhost:4100'
const ENV = { LIVEKIT_URL: 'wss://example-project.livekit.cloud', LIVEKIT_API_KEY: KEY, LIVEKIT_API_SECRET: SECRET, LIVEKIT_AGENT_NAME: 'test-worker' }
let failed = 0
const ok = (name, pass, note = '') => {
  if (!pass) failed++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`)
}
const decode = (jwt) => JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString())
const verify = (jwt) => {
  const [h, p, s] = jwt.split('.')
  return createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url') === s
}

function world({ rooms = [], env = {}, down = false } = {}) {
  const state = { rooms: [...rooms], calls: [], logs: [], t: Date.parse('2026-12-25T10:00:00Z') }
  const fetchImpl = async (url, init) => {
    const method = String(url).split('/').pop()
    const claims = decode(init.headers.Authorization.replace('Bearer ', ''))
    state.calls.push({ url: String(url), method, claims, body: JSON.parse(init.body), signed: verify(init.headers.Authorization.replace('Bearer ', '')) })
    if (down) return { ok: false, status: 503, json: async () => ({}) }
    if (method === 'ListRooms') return { ok: true, status: 200, json: async () => ({ rooms: state.rooms }) }
    if (method === 'DeleteRoom') {
      state.rooms = state.rooms.filter((r) => r.name !== JSON.parse(init.body).room)
      return { ok: true, status: 200, json: async () => ({}) }
    }
    return { ok: false, status: 404, json: async () => ({}) }
  }
  const handle = createService({ ...ENV, ...env }, { fetchImpl, now: () => state.t, log: (o) => state.logs.push(JSON.stringify(o)) })
  const post = (o = {}) => handle({ method: 'POST', origin: ORIGIN, ip: '203.0.113.1', ...o })
  return { state, handle, post }
}
const sec = (w) => Math.floor(w.state.t / 1000)

// origin and method
{
  const w = world()
  ok('GET is refused (POST only)', (await w.handle({ method: 'GET', origin: ORIGIN })).status === 405)
  const none = await w.post({ origin: '' })
  ok('no Origin is refused', none.status === 403)
  const bad = await w.post({ origin: 'https://evil.example' })
  ok('unknown origin is refused, with no CORS header', bad.status === 403 && !bad.headers['Access-Control-Allow-Origin'])
  ok('preflight: allowed origin 204, unknown origin 403', (await w.handle({ method: 'OPTIONS', origin: ORIGIN })).status === 204 && (await w.handle({ method: 'OPTIONS', origin: 'https://evil.example' })).status === 403)
  ok('oversized body is refused', (await w.post({ bodyBytes: 5000 })).status === 413)
  ok('refused requests never reach LiveKit', w.state.calls.length === 0)
}

// the token
{
  const w = world()
  const r = await w.post()
  const j = JSON.parse(r.body)
  const c = decode(j.token)
  ok('answer is { url, token, room, maxSeconds }', r.status === 200 && Object.keys(j).sort().join() === 'maxSeconds,room,token,url' && j.url === ENV.LIVEKIT_URL && j.maxSeconds === 90)
  ok('token is signed with the secret (HS256) and names the API key as issuer', verify(j.token) && c.iss === KEY)
  ok('token lasts 120 s', c.exp - sec(w) === 120, `${c.exp - sec(w)} s`)
  ok('token joins one room only, the new demo- room', c.video.roomJoin === true && c.video.room === j.room && /^demo-\d{10}-[0-9a-f]{12}$/.test(j.room))
  ok('caller may publish a microphone only, no data, no admin', c.video.canPublish === true && c.video.canPublishSources.join() === 'microphone' && c.video.canPublishData === false && !c.video.roomAdmin && !c.video.roomCreate && !c.video.roomList)
  ok('identity is random, not personal', /^caller-[0-9a-f]{10}$/.test(c.sub))
  const a = c.roomConfig?.agents?.[0]
  ok('the worker named in LIVEKIT_AGENT_NAME is dispatched by the token', c.roomConfig.agents.length === 1 && a.agentName === 'test-worker' && typeof a.metadata === 'string')
  ok('answer and log do not contain the secret', !r.body.includes(SECRET) && !w.state.logs.join('').includes(SECRET) && !w.state.logs.join('').includes(KEY))
  ok('no address is written to the log', !w.state.logs.join('').includes('203.0.113.'))
  ok('CORS header and no-store on the answer', r.headers['Access-Control-Allow-Origin'] === ORIGIN && r.headers['Cache-Control'] === 'no-store')
  const list = w.state.calls[0]
  ok('LiveKit RoomService is asked first, with a signed server token (roomList + roomCreate)', list.url === 'https://example-project.livekit.cloud/twirp/livekit.RoomService/ListRooms' && list.signed && list.claims.video.roomList === true && list.claims.video.roomCreate === true && list.claims.exp - sec(w) <= 60)
  ok(`whole token is ${j.token.length} characters (it travels in the connection address)`, j.token.length < 7000, `${j.token.length}`)

  // metadata against the worker's contract field names
  const m = JSON.parse(a.metadata)
  const AGENT_FIELDS = ['id', 'name', 'description', 'agent_type', 'language', 'voice', 'greeting', 'system_instructions', 'knowledge_base', 'call_handling_instructions', 'escalation_rules', 'working_hours', 'transfer_number', 'booking_config', 'outcome_options', 'status']
  const TOP_FIELDS = ['channel', 'direction', 'organization', 'agent', 'lead', 'recording']
  const size = Buffer.byteLength(a.metadata)
  ok('metadata is under 60 KB', size < 60_000, `${size} bytes`)
  ok('metadata uses only the contract top-level fields', Object.keys(m).every((k) => TOP_FIELDS.includes(k)), Object.keys(m).join())
  ok('agent uses only the contract agent fields', Object.keys(m.agent).every((k) => AGENT_FIELDS.includes(k)))
  ok('organization uses only name, timezone, industry, currency', Object.keys(m.organization).every((k) => ['name', 'timezone', 'industry', 'currency'].includes(k)))
  ok('web, inbound, inbound receptionist', m.channel === 'web' && m.direction === 'inbound' && m.agent.agent_type === 'inbound_receptionist')
  ok('no call_id or other ids, so nothing is sent to any backend', !('call_id' in m) && !('call_record_id' in m) && !('organization_id' in m) && !('voice_agent_id' in m) && !('lead_id' in m) && m.lead === null)
  ok('recording consent is the literal false', m.recording.consent_given === false)
  ok('same business as the scripted demo', m.organization.name === 'Baarah Chulhe' && m.agent.greeting.includes('Baarah Chulhe'))
  ok('greeting says it is an AI demo for a made-up business', /AI/.test(m.agent.greeting) && /demo/.test(m.agent.greeting) && /made-up/.test(m.agent.greeting))
  ok('language lets it follow Hindi, English and Hinglish', m.agent.language === 'hinglish' && /Hindi/.test(m.agent.system_instructions))
  ok('booking is enabled', m.agent.booking_config.enabled === true)
  ok('working hours are valid HH:MM pairs for all seven days', Object.keys(m.agent.working_hours.days).length === 7 && Object.values(m.agent.working_hours.days).every((d) => d.every((p) => p.length === 2 && p.every((x) => /^\d\d:\d\d$/.test(x)))))
  ok('metadata is the same object buildMetadata() gives', JSON.stringify(buildMetadata()) === a.metadata)
}

// per-IP
{
  const w = world()
  for (let i = 0; i < 3; i++) await w.post()
  const r = await w.post()
  const j = JSON.parse(r.body)
  ok('4th call in an hour from one address is refused (429 ip_limit)', r.status === 429 && j.error === 'ip_limit' && j.retryAfter > 0)
  ok('another address still gets through', (await w.post({ ip: '203.0.113.2' })).status === 200)
  w.state.t += 3601_000
  ok('the address is allowed again an hour later', (await w.post()).status === 200)
}

// daily cap
{
  const w = world({ env: { VOICE_DAILY_CAP: '2' } })
  await w.post({ ip: '198.51.100.1' })
  await w.post({ ip: '198.51.100.2' })
  const r = await w.post({ ip: '198.51.100.3' })
  ok('daily cap refuses the next call (429 daily_cap)', r.status === 429 && JSON.parse(r.body).error === 'daily_cap')
}

// live rooms and the hard stop
{
  const t = Math.floor(Date.parse('2026-12-25T10:00:00Z') / 1000)
  const w = world({ rooms: [{ name: `demo-${t - 30}-aaaaaaaaaaaa` }, { name: `demo-${t - 80}-bbbbbbbbbbbb` }, { name: 'web-someone-elses-room' }] })
  const r = await w.post()
  ok('2 demo rooms live: the caller hears busy (429 busy), no token', r.status === 429 && JSON.parse(r.body).error === 'busy')
  ok('busy does not use up the address allowance', (await w.post()).status === 429 && (await w.post()).status === 429 && JSON.parse((await w.post()).body).error === 'busy')
  ok('rooms that are not demo rooms are never touched', !w.state.calls.some((c) => c.method === 'DeleteRoom'))

  const w2 = world({ rooms: [{ name: `demo-${t - 151}-cccccccccccc` }, { name: `demo-${t - 900}-dddddddddddd` }, { name: `demo-${t - 100}-eeeeeeeeeeee` }, { name: 'web-other', creation_time: String(t - 5000) }] })
  const r2 = await w2.post()
  const deleted = w2.state.calls.filter((c) => c.method === 'DeleteRoom').map((c) => c.body.room)
  ok('demo rooms older than 150 s are deleted before answering', deleted.length === 2 && deleted.every((n) => /cccc|dddd/.test(n)), deleted.join(', '))
  ok('then a token is given (1 live room left)', r2.status === 200)
  ok('the other project room is still there', w2.state.rooms.some((x) => x.name === 'web-other'))
}

// LiveKit unreachable, and not configured
{
  const w = world({ down: true })
  const r = await w.post()
  ok('LiveKit unreachable: no token (503 line_down)', r.status === 503 && JSON.parse(r.body).error === 'line_down')
  for (const missing of ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET', 'LIVEKIT_AGENT_NAME']) {
    const w3 = world({ env: { [missing]: '' } })
    const r3 = await w3.post()
    ok(`without ${missing}: 503 not_configured, LiveKit not called`, r3.status === 503 && JSON.parse(r3.body).error === 'not_configured' && w3.state.calls.length === 0)
  }
}

// packaging
{
  const vc = JSON.parse(readFileSync(new URL('../.vc-config.json', import.meta.url), 'utf8'))
  const entry = await import('../index.mjs')
  ok('Vercel function config: nodejs22.x, handler index.mjs with a default (req, res) export', vc.runtime === 'nodejs22.x' && vc.handler === 'index.mjs' && typeof entry.default === 'function')
  ok('signJwt gives three base64url parts', signJwt({ a: 1 }, 'x').split('.').length === 3)
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
