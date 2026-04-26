import { validateAdminSecret } from '../plugins/auth.js'
import { session } from '../services/dramabox.js'
import { getHeartbeatStatus, parseSessionExpiry, persistCookie } from '../services/heartbeat.js'

export async function adminRoutes(fastify) {

  // POST /api/admin/session
  // Update cookie DramaBoss tanpa restart server — juga persist ke Redis
  fastify.post('/session', {
    preHandler: [validateAdminSecret],
    schema: {
      body: {
        type: 'object',
        required: ['cookie'],
        properties: {
          cookie: { type: 'string', minLength: 10 },
        },
      },
    },
  }, async (request, reply) => {
    const { cookie } = request.body
    session.update(cookie)
    await persistCookie(fastify.redis)
    const expiresAt = parseSessionExpiry(cookie)
    fastify.log.info('DramaBoss session cookie updated via admin endpoint')
    return {
      status: 'updated',
      message: 'Session cookie updated successfully',
      session_expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
    }
  })

  // GET /api/admin/session/status
  // Cek status session saat ini + heartbeat info
  fastify.get('/session/status', {
    preHandler: [validateAdminSecret],
  }, async (request, reply) => {
    const cookie = session.getCookie()
    const expiresAt = parseSessionExpiry(cookie)
    const hb = getHeartbeatStatus()
    const now = Date.now()
    const msUntilExpiry = expiresAt ? expiresAt - now : null

    return {
      status: session.getStatus(),
      last_error: session.getLastError(),
      session_expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      session_expires_in_days: msUntilExpiry != null ? Math.round(msUntilExpiry / 86400000) : null,
      heartbeat: {
        last_at: hb.last_at,
        ok: hb.ok,
      },
    }
  })

  // DELETE /api/admin/cache
  // Flush semua cache Redis (berguna setelah update konten di sumber)
  fastify.delete('/cache', {
    preHandler: [validateAdminSecret],
  }, async (request, reply) => {
    const pattern = request.query.pattern || '*'
    // Hanya izinkan flush pattern konten/catalog/video — hindari flush token stream aktif
    const allowedPatterns = ['content:*', 'catalog:*', 'video:url:*']
    const isAllowed = allowedPatterns.some(p => pattern === p || pattern.startsWith('content:') || pattern.startsWith('video:url:'))

    if (!isAllowed) {
      return reply.status(400).send({ error: 'INVALID_PATTERN', message: `Allowed patterns: ${allowedPatterns.join(', ')}` })
    }

    const keys = await fastify.redis.keys(pattern)
    if (keys.length > 0) {
      await fastify.redis.del(...keys)
    }

    return { deleted: keys.length, pattern }
  })
}
