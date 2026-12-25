// Token function for the live voice demo. No dependencies (Node 20+).
// POST only. It answers { url, token, room, maxSeconds }: a 2-minute LiveKit token that can do one thing,
// join ONE new room ("demo-...") as one caller with a microphone, with your existing voice worker dispatched
// into it and told (in the dispatch metadata) to play the made-up business.
// Nothing the browser sends is used. The LiveKit keys are read only from the environment, never logged or returned.
import { createHmac, randomBytes } from 'node:crypto'
import { buildMetadata } from './agent-config.mjs'

const HOUR = 3600_000
const PREFIX = 'demo-'
const num = (v, d, min, max) => {
  const n = Number(v)
  return v === undefined || v === '' || !Number.isFinite(n) ? d : Math.min(max, Math.max(min, Math.floor(n)))
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')

/** HS256 JWT, the format LiveKit access tokens use. */
export function signJwt(claims, secret) {
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(claims)}`
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`
}

export function readConfig(env) {
  const url = (env.LIVEKIT_URL || '').trim().replace(/\/+$/, '')
  return {
    url,
    http: url.replace(/^ws/i, 'http'),
    apiKey: (env.LIVEKIT_API_KEY || '').trim(),
    apiSecret: (env.LIVEKIT_API_SECRET || '').trim(),
    agentName: (env.LIVEKIT_AGENT_NAME || '').trim(),
    origins: (env.VOICE_ALLOWED_ORIGINS || 'https://studio.revoraa.online,https://rohit-sharma-studio.vercel.app,http://localhost:4100')
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    perIp: num(env.VOICE_PER_IP_PER_HOUR, 3, 1, 1000),
    triesPerIp: num(env.VOICE_TRIES_PER_IP_PER_HOUR, 12, 1, 1000),
    daily: num(env.VOICE_DAILY_CAP, 60, 1, 100000),
    maxLive: num(env.VOICE_MAX_LIVE_ROOMS, 2, 1, 50),
    maxAge: num(env.VOICE_MAX_ROOM_AGE_SECONDS, 150, 60, 900),
    ttl: num(env.VOICE_TOKEN_TTL_SECONDS, 120, 30, 600),
    maxSeconds: num(env.VOICE_CALL_SECONDS, 90, 5, 600),
    maxBody: num(env.VOICE_MAX_BODY_BYTES, 1024, 0, 65536),
  }
}

export function createService(env = process.env, { fetchImpl = fetch, now = Date.now, log = (o) => console.log(JSON.stringify(o)) } = {}) {
  const cfg = readConfig(env)
  const metadata = JSON.stringify(buildMetadata())
  const calls = new Map() // ip -> times a token was given
  const tries = new Map() // ip -> times LiveKit was asked on this address's behalf
  let day = { key: '', count: 0 }

  const recent = (map, ip, t) => {
    const list = (map.get(ip) || []).filter((x) => t - x < HOUR)
    if (list.length) map.set(ip, list)
    else map.delete(ip)
    return list
  }
  const reply = (status, body, origin, extra = {}) => {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...extra }
    if (origin) headers['Access-Control-Allow-Origin'] = origin
    return { status, headers, body: body === null ? '' : JSON.stringify(body) }
  }
  const note = (outcome, extra = {}) => log({ t: new Date(now()).toISOString(), ev: 'voice-token', outcome, ...extra })

  const serverToken = (t) =>
    signJwt({ iss: cfg.apiKey, sub: 'voice-token', nbf: Math.floor(t / 1000) - 5, exp: Math.floor(t / 1000) + 60, video: { roomList: true, roomCreate: true } }, cfg.apiSecret)
  async function roomService(method, body, t) {
    const r = await fetchImpl(`${cfg.http}/twirp/livekit.RoomService/${method}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${serverToken(t)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    })
    if (!r.ok) throw Object.assign(new Error('livekit'), { status: r.status })
    return r.json()
  }
  const born = (room) => {
    const m = /^demo-(\d{9,11})-/.exec(room.name || '')
    return m ? Number(m[1]) : Number(room.creation_time ?? room.creationTime ?? 0)
  }

  /** The only hard stop there is: demo rooms past their time are deleted, then the live ones are counted. */
  async function sweep(t) {
    const list = await roomService('ListRooms', {}, t)
    const rooms = (Array.isArray(list) ? list : list.rooms || []).filter((r) => String(r.name || '').startsWith(PREFIX))
    const old = rooms.filter((r) => t / 1000 - born(r) > cfg.maxAge)
    const done = await Promise.allSettled(old.map((r) => roomService('DeleteRoom', { room: r.name }, t)))
    const failed = done.filter((d) => d.status === 'rejected').length
    return { live: rooms.length - old.length + failed, deleted: old.length - failed }
  }

  return async function handle({ method = 'GET', origin = '', ip = 'unknown', bodyBytes = 0 }) {
    const t = now()
    const o = String(origin || '').replace(/\/+$/, '')
    const allowed = o && cfg.origins.includes(o) ? o : ''
    if (method === 'OPTIONS') {
      if (!allowed) return reply(403, { error: 'origin_refused' }, '')
      return reply(204, null, allowed, { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' })
    }
    if (method !== 'POST') return reply(405, { error: 'post_only' }, allowed, { Allow: 'POST, OPTIONS' })
    if (!allowed) {
      note('origin_refused')
      return reply(403, { error: 'origin_refused' }, '')
    }
    if (bodyBytes > cfg.maxBody) return reply(413, { error: 'body_too_large' }, allowed)
    if (!cfg.url || !cfg.apiKey || !cfg.apiSecret || !cfg.agentName || !/^wss?:\/\//i.test(cfg.url)) {
      note('not_configured')
      return reply(503, { error: 'not_configured' }, allowed)
    }
    const who = String(ip || 'unknown').slice(0, 64)
    const had = recent(calls, who, t)
    if (had.length >= cfg.perIp) {
      const retryAfter = Math.max(1, Math.ceil((had[0] + HOUR - t) / 1000))
      note('ip_limit')
      return reply(429, { error: 'ip_limit', limit: cfg.perIp, retryAfter }, allowed, { 'Retry-After': String(retryAfter) })
    }
    const tried = recent(tries, who, t)
    if (tried.length >= cfg.triesPerIp) {
      note('ip_limit')
      return reply(429, { error: 'ip_limit', limit: cfg.perIp, retryAfter: 600 }, allowed, { 'Retry-After': '600' })
    }
    const today = new Date(t).toISOString().slice(0, 10)
    if (day.key !== today) day = { key: today, count: 0 }
    if (day.count >= cfg.daily) {
      note('daily_cap')
      return reply(429, { error: 'daily_cap', limit: cfg.daily }, allowed)
    }
    tried.push(t)
    tries.set(who, tried)

    let state
    try {
      state = await sweep(t)
    } catch (e) {
      // without the room check there is no hard stop, so no token is given
      note('livekit_unreachable', { status: e.status || 0 })
      return reply(503, { error: 'line_down' }, allowed)
    }
    if (state.live >= cfg.maxLive) {
      note('busy', { live: state.live, deleted: state.deleted })
      return reply(429, { error: 'busy', retryAfter: 60 }, allowed, { 'Retry-After': '60' })
    }

    had.push(t)
    calls.set(who, had)
    day.count++
    const sec = Math.floor(t / 1000)
    const room = `${PREFIX}${sec}-${randomBytes(6).toString('hex')}`
    const identity = `caller-${randomBytes(5).toString('hex')}`
    const token = signJwt(
      {
        iss: cfg.apiKey,
        sub: identity,
        name: 'Caller',
        jti: identity,
        nbf: sec - 5,
        exp: sec + cfg.ttl,
        video: { roomJoin: true, room, canPublish: true, canPublishSources: ['microphone'], canSubscribe: true, canPublishData: false },
        // read by LiveKit when this token creates the room: the worker is dispatched with the business in its metadata
        roomConfig: { emptyTimeout: 60, departureTimeout: 10, maxParticipants: 3, agents: [{ agentName: cfg.agentName, metadata }] },
      },
      cfg.apiSecret,
    )
    note('ok', { live: state.live + 1, deleted: state.deleted, day: day.count })
    return reply(200, { url: cfg.url, token, room, maxSeconds: cfg.maxSeconds }, allowed)
  }
}

let service
/** Node (req, res) entry: used by the Vercel function (index.mjs) and by the local server (server.mjs). */
export default async function handler(req, res) {
  service ||= createService(process.env)
  const h = req.headers
  // Vercel sets x-real-ip and x-forwarded-for itself. Behind other proxies the first x-forwarded-for entry can be forged.
  const ip = String(h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0]).trim() || req.socket?.remoteAddress || 'unknown'
  let out
  try {
    out = await service({ method: req.method, origin: h.origin, ip, bodyBytes: Number(h['content-length'] || 0) })
  } catch {
    out = { status: 500, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: '{"error":"server_error"}' }
  }
  res.writeHead(out.status, out.headers)
  res.end(out.body)
}
