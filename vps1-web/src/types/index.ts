export type Platform =
  | 'dramabox'
  | 'netshort'
  | 'radreel'
  | 'dramawave'
  | 'dotdrama'
  | 'dramadash'

export const PLATFORM_LABELS: Record<Platform, string> = {
  dramabox: 'DramaBox',
  netshort: 'NetShort',
  radreel: 'RadReel',
  dramawave: 'DramaWave',
  dotdrama: 'DotDrama',
  dramadash: 'DramaDash',
}

export const PLATFORMS: Platform[] = [
  'dramabox', 'netshort', 'radreel', 'dramawave', 'dotdrama', 'dramadash',
]

export interface CatalogItem {
  id: string
  platform: Platform
  title: string
  description: string
  thumbnail: string
  genre: string[]
  rating: number | null
}

export interface Episode {
  episode_number: number
  title: string
  duration_seconds: number | null
  thumbnail: string
}

export interface DramaDetail extends CatalogItem {
  total_episodes: number
  release_year: number | null
  episodes: Episode[]
  cached?: boolean
}

export type HomepageData = {
  [platform in Platform]?: {
    items: CatalogItem[]
    error?: string
  }
} & { cached?: boolean }

export interface StreamUrlResponse {
  stream_url: string | null
  expires_at?: string
  video_type?: string
}
