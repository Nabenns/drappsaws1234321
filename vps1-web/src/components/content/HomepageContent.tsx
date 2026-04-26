import { getHomepage } from '@/lib/api'
import { PlatformSection } from './PlatformSection'
import { FeaturedHero } from './FeaturedHero'
import { PLATFORMS } from '@/types'
import type { Platform, CatalogItem } from '@/types'

export async function HomepageContent() {
  const homepage = await getHomepage(20).catch(() => null)

  // Pick featured: highest-rated item from the first platform that has items
  let featured: CatalogItem | null = null
  if (homepage) {
    for (const platform of PLATFORMS) {
      const items = homepage[platform]?.items ?? []
      if (items.length > 0) {
        const sorted = [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        featured = sorted[0]
        break
      }
    }
  }

  if (!homepage) {
    return (
      <div className="text-center py-24">
        <p className="text-white/30 text-lg font-medium">Konten tidak tersedia</p>
        <p className="text-white/20 text-sm mt-2">Pastikan server VPS2 berjalan</p>
      </div>
    )
  }

  return (
    <>
      {featured && <FeaturedHero item={featured} />}

      {PLATFORMS.map((platform) => {
        const data = homepage[platform as Platform]
        if (!data || data.error || !data.items?.length) return null
        return (
          <PlatformSection
            key={platform}
            platform={platform as Platform}
            items={data.items}
          />
        )
      })}
    </>
  )
}
