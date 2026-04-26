import type { CatalogItem, DramaDetail, HomepageData, Platform, StreamUrlResponse } from '@/types'

const VPS2_URL = process.env.VPS2_URL || 'http://localhost:4000'
const VPS2_SECRET = process.env.VPS2_SECRET || ''

async function vps2<T>(path: string): Promise<T> {
  const res = await fetch(`${VPS2_URL}${path}`, {
    headers: { 'X-Internal-Secret': VPS2_SECRET },
    next: { revalidate: 0 },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as any).message || `VPS2 error ${res.status} at ${path}`)
  }

  return res.json()
}

export async function getHomepage(limit = 20): Promise<HomepageData> {
  return vps2<HomepageData>(`/api/homepage?limit=${limit}`)
}

export async function getCatalog(platform: Platform, page = 1, limit = 20): Promise<{
  items: CatalogItem[]
  platform: string
  page: number
  limit: number
  total: number
}> {
  return vps2(`/api/catalog?platform=${platform}&page=${page}&limit=${limit}`)
}

export async function getDrama(platform: Platform, dramaId: string): Promise<DramaDetail> {
  return vps2<DramaDetail>(`/api/content/${platform}/${dramaId}`)
}

export async function getSearch(
  query: string,
  platform?: Platform,
  page = 1
): Promise<{ items: CatalogItem[]; keyword: string; page: number; total: number }> {
  const params = new URLSearchParams({ q: query, page: String(page) })
  if (platform) params.set('platform', platform)
  return vps2(`/api/search?${params}`)
}

export async function getStreamUrl(
  platform: Platform,
  dramaId: string,
  episode: number
): Promise<StreamUrlResponse> {
  return vps2<StreamUrlResponse>(`/api/video-url/${platform}/${dramaId}/${episode}`)
}
