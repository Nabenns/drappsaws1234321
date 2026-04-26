import { nanoid } from 'nanoid'
import { config } from '../config.js'

const TOKEN_PREFIX = 'stream:token:'

/**
 * Generate token proxy untuk satu URL video.
 * Token ini diberikan ke browser user — user tidak pernah tahu URL asli.
 *
 * @param {import('ioredis').Redis} redis
 * @param {string} sourceUrl - URL video asli dari DramaBoss CDN
 * @param {object} meta - info tambahan untuk logging
 * @returns {string} token
 */
export async function createStreamToken(redis, sourceUrl, meta = {}) {
  const token = nanoid(32)
  const payload = JSON.stringify({ sourceUrl, ...meta, createdAt: Date.now() })
  await redis.set(
    TOKEN_PREFIX + token,
    payload,
    'EX',
    config.cache.streamTokenTTL
  )
  return token
}

/**
 * Ambil source URL dari token.
 * Return null jika token tidak ada / expired.
 *
 * @param {import('ioredis').Redis} redis
 * @param {string} token
 * @returns {{ sourceUrl: string } | null}
 */
export async function resolveStreamToken(redis, token) {
  const raw = await redis.get(TOKEN_PREFIX + token)
  if (!raw) return null
  return JSON.parse(raw)
}
