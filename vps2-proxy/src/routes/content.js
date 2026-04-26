import { validateVps1Secret } from '../plugins/auth.js'
import { fetchContentMetadata, fetchCatalog, fetchHomepage, fetchCatalogPages, filterSearch, SUPPORTED_PLATFORMS } from '../services/dramabox.js'
import { config } from '../config.js'

const CACHE_KEY = (platform, dramaId) => `content:meta:${platform}:${dramaId}`
const CATALOG_KEY = (platform, page) => `content:catalog:${platform}:${page}`
const HOMEPAGE_KEY = 'content:homepage'
const SEARCH_INDEX_KEY = (platform) => `search:index:${platform}`
const SEARCH_INDEX_TTL = 3600

export async function contentRoutes(fastify) {

  // GET /api/content/:platform/:dramaId — detail drama + semua episode
  fastify.get('/content/:platform/:dramaId', {
    preHandler: [validateVps1Secret],
  }, async (request, reply) => {
    const { platform, dramaId } = request.params

    const cached = await fastify.redis.get(CACHE_KEY(platform, dramaId))
    if (cached) return { ...JSON.parse(cached), cached: true }

    const metadata = await fetchContentMetadata(platform, dramaId)
    await fastify.redis.set(CACHE_KEY(platform, dramaId), JSON.stringify(metadata), 'EX', config.cache.metadataTTL)
    return { ...metadata, cached: false }
  })

  // GET /api/catalog?platform=dramabox&page=1&limit=48 — konten terbaru per platform
  fastify.get('/catalog', {
    preHandler: [validateVps1Secret],
  }, async (request, reply) => {
    const platform = request.query.platform || 'dramabox'
    const page = parseInt(request.query.page || '1')
    const limit = Math.min(parseInt(request.query.limit || '48'), 100)

    if (!SUPPORTED_PLATFORMS.includes(platform)) {
      return reply.status(400).send({ error: 'INVALID_PLATFORM', supported: SUPPORTED_PLATFORMS })
    }

    const cacheKey = CATALOG_KEY(platform, page)
    const cached = await fastify.redis.get(cacheKey)
    if (cached) return { ...JSON.parse(cached), cached: true }

    const result = await fetchCatalog({ platform, page, limit })
    await fastify.redis.set(cacheKey, JSON.stringify(result), 'EX', config.cache.catalogTTL)
    return { ...result, cached: false }
  })

  // GET /api/homepage — semua platform sekaligus (untuk homepage web)
  // Response: { dramabox: {items:[...]}, netshort: {items:[...]}, ... }
  fastify.get('/homepage', {
    preHandler: [validateVps1Secret],
  }, async (request, reply) => {
    const limit = Math.min(parseInt(request.query.limit || '20'), 50)

    const cached = await fastify.redis.get(HOMEPAGE_KEY)
    if (cached) return { ...JSON.parse(cached), cached: true }

    const data = await fetchHomepage({ limit })
    await fastify.redis.set(HOMEPAGE_KEY, JSON.stringify(data), 'EX', config.cache.catalogTTL)
    return { ...data, cached: false }
  })

  // GET /api/search?q=keyword&platform=dramabox&page=1
  // Melakukan local search pada catalog cache — DramaBoss search API hanya mengindeks judul asli
  fastify.get('/search', {
    preHandler: [validateVps1Secret],
  }, async (request, reply) => {
    const keyword = request.query.q?.trim()
    if (!keyword) return { items: [], keyword: '', page: 1, total: 0 }

    const platform = request.query.platform || null
    const page = Math.max(1, parseInt(request.query.page || '1'))

    if (platform && !SUPPORTED_PLATFORMS.includes(platform)) {
      return reply.status(400).send({ error: 'INVALID_PLATFORM' })
    }

    const platforms = platform ? [platform] : SUPPORTED_PLATFORMS

    // Ambil search index per platform (cached 1 jam)
    const allItems = (await Promise.all(
      platforms.map(async p => {
        const cached = await fastify.redis.get(SEARCH_INDEX_KEY(p))
        if (cached) return JSON.parse(cached)
        const items = await fetchCatalogPages(p, 5).catch(() => [])
        await fastify.redis.set(SEARCH_INDEX_KEY(p), JSON.stringify(items), 'EX', SEARCH_INDEX_TTL)
        return items
      })
    )).flat()

    return filterSearch(allItems, keyword, page)
  })

  // GET /api/platforms — list platform yang didukung
  fastify.get('/platforms', {
    preHandler: [validateVps1Secret],
  }, async () => {
    return { platforms: SUPPORTED_PLATFORMS }
  })
}
