import { config } from '../config.js'

/**
 * Hook untuk validasi X-Internal-Secret dari VPS 1.
 * Pasang di route options: { preHandler: [validateVps1Secret] }
 */
export async function validateVps1Secret(request, reply) {
  const secret = request.headers['x-internal-secret']
  if (!secret || secret !== config.vps1Secret) {
    reply.status(401).send({ error: 'UNAUTHORIZED', message: 'Invalid or missing secret' })
  }
}

/**
 * Hook untuk validasi X-Admin-Secret.
 * Pasang di route admin: { preHandler: [validateAdminSecret] }
 */
export async function validateAdminSecret(request, reply) {
  const secret = request.headers['x-admin-secret']
  if (!secret || secret !== config.adminSecret) {
    reply.status(401).send({ error: 'UNAUTHORIZED', message: 'Invalid admin secret' })
  }
}
