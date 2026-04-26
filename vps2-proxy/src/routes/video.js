import { fetch, Agent } from 'undici'
import { validateVps1Secret } from '../plugins/auth.js'
import { fetchVideoUrl } from '../services/dramabox.js'
import { createStreamToken, resolveStreamToken } from '../services/token.js'
import { config } from '../config.js'

const videoProxyAgent = new Agent({ connect: { rejectUnauthorized: false } })

const VIDEO_URL_CACHE_KEY = (platform, dramaId, episode) =>
  `video:url:${platform}:${dramaId}:${episode}`

export async function videoRoutes(fastify) {

  // GET /api/video-url/:platform/:dramaId/:episode
  fastify.get('/video-url/:platform/:dramaId/:episode', {
    preHandler: [validateVps1Secret],
  }, async (request, reply) => {
    const { platform, dramaId, episode } = request.params

    const cacheKey = VIDEO_URL_CACHE_KEY(platform, dramaId, episode)
    let sourceUrl = await fastify.redis.get(cacheKey)

    if (!sourceUrl) {
      sourceUrl = await fetchVideoUrl(platform, dramaId, episode)
      await fastify.redis.set(cacheKey, sourceUrl, 'EX', config.cache.videoUrlTTL)
    }

    fastify.log.info({ platform, dramaId, episode, sourceUrl }, '[video-url] resolved')

    const token = await createStreamToken(fastify.redis, sourceUrl, { platform, dramaId, episode })
    const streamUrl = `${process.env.VPS2_PUBLIC_URL}/api/stream/${token}`
    const expiresAt = new Date(Date.now() + config.cache.streamTokenTTL * 1000).toISOString()

    return { stream_url: streamUrl, expires_at: expiresAt }
  })

  // GET /api/stream/:token — diakses langsung oleh browser (no auth)
  fastify.get('/stream/:token', async (request, reply) => {
    const { token } = request.params

    const tokenData = await resolveStreamToken(fastify.redis, token)
    if (!tokenData) {
      return reply.status(404).send({ error: 'INVALID_TOKEN', message: 'Stream token not found or expired' })
    }

    fastify.log.info({ token: token.slice(0, 8), sourceUrl: tokenData.sourceUrl }, '[stream] token resolved')
    return proxyVideoStream(fastify, request, reply, tokenData.sourceUrl)
  })

  // GET /api/stream-seg?u=<base64url> — proxy individual HLS segments (no auth)
  fastify.get('/stream-seg', async (request, reply) => {
    const encoded = request.query.u
    if (!encoded) return reply.status(400).send({ error: 'MISSING_URL' })

    let segUrl
    try {
      segUrl = Buffer.from(encoded, 'base64url').toString('utf8')
      new URL(segUrl) // validate — throws if malformed
    } catch {
      return reply.status(400).send({ error: 'INVALID_SEGMENT_URL' })
    }

    return proxyVideoStream(fastify, request, reply, segUrl)
  })
}

// Rewrite m3u8 playlist: semua segment URL → proxied via VPS2
function rewriteM3u8(body, sourceUrl, publicBase) {
  let basePath = sourceUrl
  let baseOrigin = ''
  try {
    const u = new URL(sourceUrl)
    baseOrigin = u.origin
    const parts = u.pathname.split('/')
    parts.pop()
    basePath = `${u.origin}${parts.join('/')}/`
  } catch {}

  return body.split('\n').map(line => {
    const trimmed = line.trim()
    // Keep comments, tags, and empty lines as-is
    if (!trimmed || trimmed.startsWith('#')) return line

    let segUrl
    try {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        segUrl = trimmed
      } else if (trimmed.startsWith('/')) {
        segUrl = baseOrigin + trimmed
      } else {
        segUrl = basePath + trimmed
      }
      new URL(segUrl) // validate
    } catch {
      return line
    }

    const encoded = Buffer.from(segUrl).toString('base64url')
    return `${publicBase}/api/stream-seg?u=${encoded}`
  }).join('\n')
}

async function proxyVideoStream(fastify, request, reply, sourceUrl) {
  const rangeHeader = request.headers['range']

  let upstream
  try {
    upstream = await fetch(sourceUrl, {
      dispatcher: videoProxyAgent,
      headers: {
        ...(rangeHeader ? { Range: rangeHeader } : {}),
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': config.dramaboxApiBase + '/',
        'Origin': config.dramaboxApiBase,
        'Cookie': config.dramaboxCookie,
      },
    })
  } catch (err) {
    fastify.log.error({ sourceUrl, err: err.message }, '[stream] fetch threw')
    return reply.status(502).send({ error: 'FETCH_ERROR', message: err.message })
  }

  const contentType = upstream.headers.get('content-type') || ''
  fastify.log.info(
    { sourceUrl, status: upstream.status, contentType, range: rangeHeader },
    '[stream] upstream response'
  )

  if (!upstream.ok && upstream.status !== 206) {
    const preview = await upstream.text().catch(() => '')
    fastify.log.error({ sourceUrl, status: upstream.status, preview: preview.slice(0, 300) }, '[stream] upstream error')
    return reply.status(502).send({ error: 'UPSTREAM_ERROR', message: `CDN returned ${upstream.status}` })
  }

  const isM3u8 =
    contentType.includes('mpegurl') ||
    sourceUrl.split('?')[0].endsWith('.m3u8') ||
    sourceUrl.split('?')[0].endsWith('.m3u')

  // HLS playlist: rewrite segment URLs so they go through this proxy (solves CORS + CDN auth)
  if (isM3u8) {
    const body = await upstream.text()
    const rewritten = rewriteM3u8(body, sourceUrl, process.env.VPS2_PUBLIC_URL)
    fastify.log.info({ sourceUrl, lines: body.split('\n').length }, '[stream] m3u8 rewritten')
    reply.header('Content-Type', 'application/vnd.apple.mpegurl')
    reply.header('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*')
    reply.header('Cache-Control', 'no-store')
    return reply.send(rewritten)
  }

  // MP4 / TS segment: pipe through
  const headersToForward = ['content-type', 'content-length', 'accept-ranges', 'content-range']
  for (const header of headersToForward) {
    const value = upstream.headers.get(header)
    if (value) reply.header(header, value)
  }
  reply.header('Cache-Control', 'no-store')
  reply.header('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*')

  reply.raw.writeHead(upstream.status, reply.getHeaders())
  upstream.body.pipeTo(
    new WritableStream({
      write(chunk) { reply.raw.write(chunk) },
      close() { reply.raw.end() },
      abort(err) { reply.raw.destroy(err) },
    })
  )
  return reply
}
