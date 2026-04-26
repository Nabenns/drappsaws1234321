import 'dotenv/config'

function required(key) {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

export const config = {
  port: parseInt(process.env.PORT || '4000'),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Secret shared dengan VPS 1
  vps1Secret: required('VPS1_SECRET'),
  // Secret terpisah untuk endpoint admin
  adminSecret: required('ADMIN_SECRET'),

  // Cookie DramaBoss — update via POST /api/admin/session jika expired
  dramaboxCookie: process.env.DRAMABOX_COOKIE || '',

  // Base URL API DramaBoss — sesuaikan dari network tab
  // Contoh: https://api.dramaboxd.com
  dramaboxApiBase: required('DRAMABOX_API_BASE'),

  // Platform ID yang dipakai DramaBoss di query params
  dramaboxPlatformId: process.env.DRAMABOX_PLATFORM_ID || 'dramabox',

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  cache: {
    // TTL cache metadata detail drama (detik)
    metadataTTL: parseInt(process.env.CACHE_METADATA_TTL || '3600'),
    // TTL cache catalog/homepage — lebih pendek supaya judul baru muncul cepat
    catalogTTL: parseInt(process.env.CACHE_CATALOG_TTL || '900'),
    // TTL cache video URL (detik) — pendek karena kemungkinan signed
    videoUrlTTL: parseInt(process.env.CACHE_VIDEO_URL_TTL || '300'),
    // TTL token stream proxy (detik)
    streamTokenTTL: parseInt(process.env.CACHE_STREAM_TOKEN_TTL || '21600'),
  },
}
