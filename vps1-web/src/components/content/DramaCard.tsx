import Link from 'next/link'
import Image from 'next/image'
import { Play, Star } from 'lucide-react'
import type { CatalogItem } from '@/types'
import { PLATFORM_LABELS } from '@/types'
import { getPlatformColor } from '@/lib/utils'

interface DramaCardProps {
  item: CatalogItem
  priority?: boolean
}

export function DramaCard({ item, priority = false }: DramaCardProps) {
  const color = getPlatformColor(item.platform)

  return (
    <Link
      href={`/drama/${item.platform}/${item.id}`}
      className="group block cursor-pointer"
    >
      {/* Poster */}
      <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-zinc-900 mb-2">
        {item.thumbnail ? (
          <Image
            src={item.thumbnail}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 13vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority={priority}
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900" />
        )}

        {/* Subtle gradient at bottom for badges readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Platform badge */}
        <div
          className="absolute top-2 left-2 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md z-10"
          style={{ backgroundColor: color + 'dd' }}
        >
          {PLATFORM_LABELS[item.platform]}
        </div>

        {/* Rating */}
        {item.rating && (
          <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/55 backdrop-blur-sm rounded-md px-1.5 py-0.5 z-10">
            <Star className="h-2.5 w-2.5 text-yellow-400 fill-yellow-400" />
            <span className="text-white text-[9px] font-bold">{item.rating.toFixed(1)}</span>
          </div>
        )}

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.18)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '1.5px solid rgba(255,255,255,0.3)',
            }}
          >
            <Play className="h-5 w-5 text-white fill-white ml-0.5" />
          </div>
        </div>
      </div>

      {/* Info below poster */}
      <div className="px-0.5">
        <h3 className="text-white/85 text-xs font-semibold line-clamp-2 leading-snug group-hover:text-white transition-colors">
          {item.title}
        </h3>
        {item.genre.length > 0 && (
          <p className="text-white/35 text-[10px] mt-0.5 line-clamp-1">
            {item.genre.slice(0, 2).join(' · ')}
          </p>
        )}
      </div>
    </Link>
  )
}
