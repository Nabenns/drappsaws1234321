import { session } from '../services/dramabox.js'

export async function healthRoutes(fastify) {
  fastify.get('/health', async (request, reply) => {
    return {
      status: 'ok',
      session: session.getStatus(),
      last_error: session.getLastError(),
      uptime_seconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    }
  })
}
