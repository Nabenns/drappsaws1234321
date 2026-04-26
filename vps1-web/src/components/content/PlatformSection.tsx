import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { CatalogItem, Platform } from '@/types'
import { PLATFORM_LABELS } from '@/types'
import { getPlatformColor } from '@/lib/utils'
import { DramaCard } from './DramaCard'

interface PlatformSectionProps {
  platform: Platform
  items: CatalogItem[]
}

export function PlatformSection({ platform, items }: PlatformSectionProps) {
  if (!items || items.length === 0) return null

  const color = getPlatformColor(platform)

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full" style={{ backgroundColor: color }} />
          <h2 className="text-white font-bold text-sm md:text-base tracking-tight">
            {PLATFORM_LABELS[platform]}
          </h2>
          <span className="text-white/25 text-xs">{items.length}</span>
        </div>
        <Link
          href={`/platform/${platform}`}
          className="flex items-center gap-0.5 text-white/35 hover:text-white/70 text-xs font-medium transition-colors"
        >
          Semua <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Horizontal scroll row — extends to screen edge on mobile */}
      <div className="relative">
        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
          {items.slice(0, 20).map((item, i) => (
            <div
              key={`${item.platform}-${item.id}`}
              className="shrink-0"
              style={{ width: 'clamp(110px, 13vw, 152px)' }}
            >
              <DramaCard item={item} priority={i < 6} />
            </div>
          ))}
        </div>
        {/* Fade hint — more content to the right */}
        <div
          className="absolute top-0 right-0 bottom-1 w-16 pointer-events-none"
          style={{
            background: 'linear-gradient(to right, transparent, var(--bg))',
          }}
        />
      </div>
    </section>
  )
}
