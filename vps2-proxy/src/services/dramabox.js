import { fetch } from 'undici'
import { config } from '../config.js'
import { decryptResponse } from './decrypt.js'

let currentCookie = config.dramaboxCookie
let sessionStatus = currentCookie ? 'valid' : 'missing'
let lastError = null

export const session = {
  getCookie: () => currentCookie,
  getStatus: () => sessionStatus,
  getLastError: () => lastError,
  update: (newCookie) => {
    currentCookie = newCookie
    sessionStatus = 'valid'
    lastError = null
  },
  markValid: () => {
    if (sessionStatus !== 'valid') sessionStatus = 'valid'
    lastError = null
  },
  markInvalid: (error) => {
    sessionStatus = 'invalid'
    lastError = error
  },
}

function buildHeaders(extraHeaders = {}) {
  return {
    'Cookie': currentCookie,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Origin': config.dramaboxApiBase,
    'Referer': config.dramaboxApiBase + '/',
    // CSRF token diambil dari cookie __Host-csrf
    'X-CSRF-Token': parseCsrfFromCookie(currentCookie),
    ...extraHeaders,
  }
}

function parseCsrfFromCookie(cookieStr) {
  const match = cookieStr.match(/__Host-csrf=([^;]+)/)
  return match ? match[1] : ''
}

async function dramabossPost(path, body) {
  const url = `${config.dramaboxApiBase}${path}`
  const response = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  })

  if (response.status === 401 || response.status === 403) {
    session.markInvalid(`HTTP ${response.status} from ${path}`)
    const err = new Error('DramaBoss session expired or invalid')
    err.code = 'SESSION_EXPIRED'
    err.statusCode = 401
    throw err
  }

  if (!response.ok) {
    throw new Error(`DramaBoss API error ${response.status} at ${path}`)
  }

  const json = await response.json()

  // Dekripsi jika response terenkripsi (data adalah string, bukan object)
  if (json?.success && json?.data && typeof json.data !== 'object') {
    const encryptedKey = response.headers.get('encrypt-key')
    const iv = response.headers.get('iv')
    if (encryptedKey && iv) {
      json.data = decryptResponse(encryptedKey, iv, json.data)
    }
  }

  return json?.data ?? json
}

async function dramabossGet(path) {
  const url = `${config.dramaboxApiBase}${path}`
  const response = await fetch(url, {
    method: 'GET',
    headers: buildHeaders({ 'Content-Type': undefined }),
  })

  if (response.status === 401 || response.status === 403) {
    session.markInvalid(`HTTP ${response.status} from ${path}`)
    const err = new Error('DramaBoss session expired or invalid')
    err.code = 'SESSION_EXPIRED'
    err.statusCode = 401
    throw err
  }

  if (!response.ok) {
    throw new Error(`DramaBoss API error ${response.status} at ${path}`)
  }

  const json = await response.json()

  if (json?.success && json?.data && typeof json.data !== 'object') {
    const encryptedKey = response.headers.get('encrypt-key')
    const iv = response.headers.get('iv')
    if (encryptedKey && iv) {
      json.data = decryptResponse(encryptedKey, iv, json.data)
    }
  }

  return json?.data ?? json
}

/**
 * Ambil metadata konten via POST /api/{platform}/watch
 * Body: { dramaId } — 25 bytes sesuai Content-Length di network tab
 */
export async function fetchContentMetadata(platform, dramaId) {
  const raw = await dramabossPost(`/api/${platform}/watch`, { dramaId })

  if (!raw || raw.code === 404) {
    const err = new Error('Content not found')
    err.code = 'NOT_FOUND'
    err.statusCode = 404
    throw err
  }

  return normalizeMetadata(raw, dramaId, platform)
}

/**
 * Ambil URL video. Dua pola berbeda per platform:
 *
 * Pola A (NetShort, DramaWave, DotDrama, DramaDash):
 *   URL sudah ada di watch response: chapters[n].video[0].url
 *
 * Pola B (DramaBox, RadReel, FlickReels):
 *   chapters[n].video kosong — perlu call POST /api/{platform}/video
 *   Body: { dramaId, videoId: chapter.id, episode }
 */
export async function fetchVideoUrl(platform, dramaId, episode) {
  const ep = parseInt(episode)

  // Selalu ambil watch data dulu untuk cek apakah URL video sudah ada
  const watchRaw = await dramabossPost(`/api/${platform}/watch`, { dramaId })
  const chapters = watchRaw?.chapters ?? []
  const chapter = chapters.find(c => c.episode === ep) ?? chapters[ep - 1]

  if (!chapter) {
    const err = new Error(`Episode ${ep} not found`)
    err.code = 'NOT_FOUND'
    err.statusCode = 404
    throw err
  }

  // Pola A: URL video sudah ada di watch response
  const directUrl = chapter.video?.[0]?.url
  if (directUrl) return directUrl

  // Pola B: call /video endpoint
  const raw = await dramabossPost(`/api/${platform}/video`, {
    dramaId,
    videoId: chapter.id,
    episode: ep,
  })

  const proxyPath = raw?.url
  if (!proxyPath) {
    throw new Error(`Video URL not found. Keys: ${Object.keys(raw || {}).join(', ')}`)
  }

  // DramaBox wraps URL via /api/dramabox/video-proxy?url=<encoded>
  // DramaBoss decrypts nav2.encrypt.mp4 server-side in this proxy endpoint.
  // We use the full proxy URL (not the raw CDN URL) so decryption happens on their side.
  // RadReel/FlickReels: URL langsung tanpa proxy
  return proxyPath.includes('?url=')
    ? config.dramaboxApiBase + proxyPath
    : proxyPath
}

// Platform yang aktif di DramaBoss (mololo tidak punya /latest endpoint)
export const SUPPORTED_PLATFORMS = ['dramabox', 'netshort', 'radreel', 'dramawave', 'dotdrama', 'dramadash']

/**
 * Ambil N halaman katalog dari satu platform (untuk search index lokal)
 * DramaBoss search API hanya mengindeks judul asli (Chinese/English), bukan Indonesia.
 * Solusi: fetch katalog lokal dan filter by keyword di sisi kita.
 */
export async function fetchCatalogPages(platform, pagesCount = 5) {
  const rawPages = await Promise.all(
    Array.from({ length: pagesCount }, (_, i) =>
      dramabossPost(`/api/${platform}/latest`, { page: i + 1, limit: DRAMABOX_PAGE_SIZE })
        .catch(() => null)
    )
  )
  return rawPages.flatMap(raw => {
    if (!raw) return []
    const rawItems = Array.isArray(raw) ? raw : Object.values(raw)
    return rawItems
      .map(item => {
        if (!item || typeof item !== 'object') return null
        try { return normalizeCatalogItem(item, platform) } catch { return null }
      })
      .filter(item => item !== null && item.id && item.title)
  })
}

const SEARCH_PAGE_SIZE = 24

export function filterSearch(allItems, keyword, page = 1) {
  const kw = keyword.trim().toLowerCase()
  const seen = new Set()
  const matched = allItems.filter(item => {
    const key = `${item.platform}:${item.id}`
    if (seen.has(key)) return false
    seen.add(key)
    return item.title?.toLowerCase().includes(kw) || item.description?.toLowerCase().includes(kw)
  })
  const start = (page - 1) * SEARCH_PAGE_SIZE
  return {
    items: matched.slice(start, start + SEARCH_PAGE_SIZE),
    keyword,
    page,
    total: matched.length,
  }
}

export async function fetchLastWatch(platform, dramaId) {
  const timestamp = Date.now()
  return dramabossGet(`/api/lastwatch/get?platformId=${platform}&dramaId=${dramaId}&timestamp=${timestamp}`)
}

/**
 * Ambil konten terbaru per platform via POST /api/{platform}/latest
 * Response: array of {id, title, description, cover, tags, rating}
 */
// DramaBoss mengembalikan ~20 item per page dan mengabaikan parameter limit.
// Untuk mendapatkan `limit` item, kita fetch beberapa page DramaBoss secara paralel.
const DRAMABOX_PAGE_SIZE = 20

export async function fetchCatalog({ platform = 'dramabox', page = 1, limit = 48 } = {}) {
  // Hitung berapa page DramaBoss yang dibutuhkan (+ buffer 50% untuk item yang di-filter)
  const pagesNeeded = Math.ceil((limit * 1.5) / DRAMABOX_PAGE_SIZE)

  // Halaman kita page N → mulai dari DramaBoss page (N-1)*pagesNeeded + 1
  const startPage = (page - 1) * pagesNeeded + 1

  // Fetch semua page DramaBoss yang dibutuhkan secara paralel
  const rawPages = await Promise.all(
    Array.from({ length: pagesNeeded }, (_, i) =>
      dramabossPost(`/api/${platform}/latest`, { page: startPage + i, limit: DRAMABOX_PAGE_SIZE })
        .catch(() => null)
    )
  )

  // Gabungkan semua item dari semua page
  const allRawItems = rawPages.flatMap(raw => {
    if (!raw) return []
    return Array.isArray(raw) ? raw : Object.values(raw)
  })

  const seen = new Set()
  const items = allRawItems
    .map(item => {
      if (!item || typeof item !== 'object') return null
      try {
        return normalizeCatalogItem(item, platform)
      } catch {
        return null
      }
    })
    .filter(item => {
      if (!item || !item.id || !item.title) return false
      const key = `${item.platform}:${item.id}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, limit)

  return {
    items,
    platform,
    page,
    limit,
    total: items.length,
  }
}

/**
 * Ambil konten dari semua platform sekaligus (untuk homepage)
 * Mengembalikan map { platform → items[] }
 */
export async function fetchHomepage({ limit = 20 } = {}) {
  // Homepage cukup 1 page DramaBoss per platform (preview saja)
  const results = await Promise.allSettled(
    SUPPORTED_PLATFORMS.map(p =>
      dramabossPost(`/api/${p}/latest`, { page: 1, limit: DRAMABOX_PAGE_SIZE })
        .then(raw => {
          const rawItems = Array.isArray(raw) ? raw : Object.values(raw ?? {})
          const seen = new Set()
          const items = rawItems
            .map(item => {
              if (!item || typeof item !== 'object') return null
              try { return normalizeCatalogItem(item, p) } catch { return null }
            })
            .filter(item => {
              if (!item || !item.id || !item.title) return false
              if (seen.has(item.id)) return false
              seen.add(item.id)
              return true
            })
            .slice(0, limit)
          return { items, platform: p, page: 1, limit, total: items.length }
        })
    )
  )

  const homepage = {}
  for (let i = 0; i < SUPPORTED_PLATFORMS.length; i++) {
    const platform = SUPPORTED_PLATFORMS[i]
    const result = results[i]
    homepage[platform] = result.status === 'fulfilled' ? result.value : { items: [], error: result.reason?.message }
  }
  return homepage
}

function normalizeCatalogItem(raw, platform) {
  return {
    id: String(raw.id ?? ''),
    platform,
    title: raw.title ?? '',
    description: raw.description ?? '',
    thumbnail: raw.cover ?? '',
    genre: Array.isArray(raw.tags) ? raw.tags : [],
    rating: raw.rating ? parseFloat(raw.rating) : null,
  }
}

function normalizeMetadata(raw, dramaId, platform) {
  return {
    id: String(raw.id ?? dramaId),
    platform,
    title: raw.title ?? '',
    description: raw.description ?? '',
    thumbnail: raw.cover ?? '',
    genre: Array.isArray(raw.tags) ? raw.tags : [],
    rating: raw.rating ? parseFloat(raw.rating) : null,
    release_year: raw.releaseYear ?? null,
    total_episodes: (raw.chapters ?? []).length,
    episodes: (raw.chapters ?? []).map(ep => ({
      episode_number: ep.episode ?? ep.id,
      title: ep.title ?? `Episode ${ep.episode ?? ep.id}`,
      duration_seconds: ep.duration ?? null,
      thumbnail: ep.cover ?? '',
    })),
  }
}
