import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import { config } from './config.js'
import { redisPlugin } from './plugins/redis.js'
import { healthRoutes } from './routes/health.js'
import { contentRoutes } from './routes/content.js'
import { videoRoutes } from './routes/video.js'
import { adminRoutes } from './routes/admin.js'
import { startHeartbeat, loadPersistedCookie } from './services/heartbeat.js'

const app = Fastify({
  logger: {
    level: config.nodeEnv === 'production' ? 'warn' : 'info',
    transport: config.nodeEnv !== 'production'
      ? { target: 'pino-pretty' }
      : undefined,
  },
})

// CORS — hanya izinkan dari VPS 1
await app.register(cors, {
  origin: process.env.ALLOWED_ORIGIN || false,
  methods: ['GET', 'POST'],
})

// Rate limiting global — lindungi DramaBoss dari terlalu banyak request
await app.register(rateLimit, {
  max: 200,
  timeWindow: '1 minute',
  errorResponseBuilder: () => ({
    error: 'RATE_LIMITED',
    message: 'Too many requests, slow down',
  }),
})

// Redis plugin
await app.register(redisPlugin)

// Routes
await app.register(healthRoutes, { prefix: '/' })
await app.register(contentRoutes, { prefix: '/api' })
await app.register(videoRoutes, { prefix: '/api' })
await app.register(adminRoutes, { prefix: '/api/admin' })

// Global error handler
app.setErrorHandler((error, request, reply) => {
  app.log.error(error)
  const statusCode = error.statusCode || 500
  reply.status(statusCode).send({
    error: error.code || 'INTERNAL_ERROR',
    message: statusCode === 500 ? 'Internal server error' : error.message,
  })
})

try {
  await app.listen({ port: config.port, host: '0.0.0.0' })
  console.log(`VPS2 proxy running on port ${config.port}`)

  // Load cookie persisted in Redis (overrides .env value if newer)
  const loaded = await loadPersistedCookie(app.redis)
  if (loaded) app.log.info('[startup] cookie loaded from Redis')

  // Start keep-alive heartbeat
  startHeartbeat(app)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
