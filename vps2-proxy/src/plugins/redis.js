import fp from 'fastify-plugin'
import Redis from 'ioredis'
import { config } from '../config.js'

// Re-export fp untuk digunakan plugin lain
export { fp }

async function redisPlugin(fastify) {
  const redis = new Redis(config.redis.url, {
    maxRetriesPerRequest: 3,
    lazyConnect: false,
  })

  redis.on('error', (err) => {
    fastify.log.error({ err }, 'Redis connection error')
  })

  redis.on('connect', () => {
    fastify.log.info('Redis connected')
  })

  fastify.decorate('redis', redis)

  fastify.addHook('onClose', async () => {
    await redis.quit()
  })
}

export default fp(redisPlugin, { name: 'redis' })
export { redisPlugin }
