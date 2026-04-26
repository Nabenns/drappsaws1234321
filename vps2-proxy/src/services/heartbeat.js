/**
 * Heartbeat service — keeps DramaBoss session alive by periodically
 * refreshing cf_clearance and nuxt-session cookies via GET /.
 * Also runs a lightweight API check to detect session expiry early.
 */
import { fetch } from 'undici'
import { config } from '../config.js'
import { session } from './dramabox.js'
import { decryptResponse } from './decrypt.js'

const HEARTBEAT_INTERVAL_MS = 4 * 60 * 60 * 1000 // every 4 hours
const REDIS_COOKIE_KEY = 'dramabox:cookie'

let lastHeartbeatAt = null
let lastHeartbeatOk = null

export function getHeartbeatStatus() {
  return { last_at: lastHeartbeatAt, ok: lastHeartbeatOk }
}

/**
 * On startup: load persisted cookie from Redis (overrides .env if set).
 * Call this after Redis plugin is ready.
 */
export async function loadPersistedCookie(redis) {
  const stored = await redis.get(REDIS_COOKIE_KEY)
  if (stored && stored !== session.getCookie()) {
    session.update(stored)
    return true
  }
  return false
}

/**
 * Persist current cookie to Redis so it survives server restarts.
 */
export async function persistCookie(redis) {
  const cookie = session.getCookie()
  if (cookie) await redis.set(REDIS_COOKIE_KEY, cookie)
}

/**
 * Parse expiry from nuxt-session iron token.
 * Iron format: Fe26.2*...*<expiry_ms>*...*...
 */
export function parseSessionExpiry(cookieStr) {
  if (!cookieStr) return null
  const match = cookieStr.match(/nuxt-session=[^;]*\*(\d{13})\*/)
  return match ? parseInt(match[1]) : null
}

/**
 * Merge new Set-Cookie values into existing cookie string.
 * Only updates name=value pairs — ignores Path, Expires, HttpOnly, etc.
 */
function mergeCookies(existing, setCookieHeaders) {
  const map = new Map()
  for (const part of existing.split(';')) {
    const trimmed = part.trim()
    const eq = trimmed.indexOf('=')
    if (eq > 0) map.set(trimmed.slice(0, eq).trim(), trimmed.slice(eq + 1).trim())
  }
  for (const header of setCookieHeaders) {
    const main = header.split(';')[0].trim()
    const eq = main.indexOf('=')
    if (eq > 0) map.set(main.slice(0, eq).trim(), main.slice(eq + 1).trim())
  }
  return [...map.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
}

async function runHeartbeat(fastify) {
  const cookie = session.getCookie()
  if (!cookie) {
    fastify.log.warn('[heartbeat] no cookie set — skipping')
    return
  }

  lastHeartbeatAt = new Date().toISOString()

  try {
    // Step 1: GET homepage → collect any new Set-Cookie (cf_clearance, nuxt-session refresh)
    const homeRes = await fetch(config.dramaboxApiBase + '/', {
      headers: {
        Cookie: cookie,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    })

    const setCookies = homeRes.headers.getSetCookie?.() ?? []
    if (setCookies.length > 0) {
      const merged = mergeCookies(session.getCookie(), setCookies)
      if (merged !== session.getCookie()) {
        session.update(merged)
        await persistCookie(fastify.redis)
        fastify.log.info({ count: setCookies.length }, '[heartbeat] cookies refreshed from homepage')
      }
    }

    // Step 2: Lightweight API call to verify session is still authenticated
    const csrf = session.getCookie().match(/__Host-csrf=([^;]+)/)?.[1] ?? ''
    const apiRes = await fetch(`${config.dramaboxApiBase}/api/dramabox/latest`, {
      method: 'POST',
      headers: {
        Cookie: session.getCookie(),
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0',
        'Origin': config.dramaboxApiBase,
        'Referer': config.dramaboxApiBase + '/',
        'X-CSRF-Token': csrf,
      },
      body: JSON.stringify({ page: 1, limit: 1 }),
    })

    if (apiRes.status === 401 || apiRes.status === 403) {
      session.markInvalid(`Heartbeat: HTTP ${apiRes.status} from /api/dramabox/latest`)
      lastHeartbeatOk = false
      fastify.log.warn('[heartbeat] session expired — manual cookie update required')
    } else {
      session.markValid()
      lastHeartbeatOk = true

      // Warn if nuxt-session expires within 7 days
      const expiry = parseSessionExpiry(session.getCookie())
      if (expiry) {
        const daysLeft = (expiry - Date.now()) / 86400000
        if (daysLeft < 7) {
          fastify.log.warn({ days_left: Math.round(daysLeft), expires_at: new Date(expiry).toISOString() },
            '[heartbeat] WARNING: nuxt-session expires soon — update cookie before it expires')
        }
      }

      fastify.log.info('[heartbeat] session OK')
    }
  } catch (err) {
    lastHeartbeatOk = false
    fastify.log.error({ err: err.message }, '[heartbeat] error')
  }
}

export function startHeartbeat(fastify) {
  // Run once shortly after startup, then on interval
  setTimeout(() => runHeartbeat(fastify), 5000)
  setInterval(() => runHeartbeat(fastify), HEARTBEAT_INTERVAL_MS)
  fastify.log.info({ interval_hours: HEARTBEAT_INTERVAL_MS / 3600000 }, '[heartbeat] started')
}
