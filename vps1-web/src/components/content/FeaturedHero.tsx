import Image from 'next/image'
import Link from 'next/link'
import { Play, Star, Info } from 'lucide-react'
import type { CatalogItem } from '@/types'
import { PLATFORM_LABELS } from '@/types'
import { getPlatformColor } from '@/lib/utils'

interface Props {
  item: CatalogItem
}

export function FeaturedHero({ item }: Props) {
  const color = getPlatformColor(item.platform)

  return (
    <div className="relative w-full overflow-hidden rounded-3xl mb-10" style={{ minHeight: 340 }}>
      {/* Background image */}
      {item.thumbnail && (
        <>
          <Image
            src={item.thumbnail}
            alt=""
            fill
            className="object-cover scale-105"
            style={{ filter: 'blur(2px)', opacity: 0.35 }}
            unoptimized
            priority
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(10,10,15,0.98) 0%, rgba(10,10,15,0.75) 50%, rgba(10,10,15,0.2) 100%)',
            }}
          />
        </>
      )}
      {!item.thumbnail && (
        <div className="absolute inset-0" style={{ background: 'var(--surface)' }} />
      )}

      {/* Content */}
      <div className="relative flex items-center gap-8 px-8 py-10 md:py-12">
        {/* Poster */}
        <div
          className="hidden sm:block shrink-0 w-32 md:w-40 relative aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl"
          style={{ boxShadow: `0 24px 48px -8px ${color}60` }}
        >
          {item.thumbnail ? (
            <Image src={item.thumbnail} alt={item.title} fill className="object-cover" unoptimized />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900" />
          )}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          {/* Badge row */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span
              className="text-[10px] font-bold text-white px-2 py-0.5 rounded-lg"
              style={{ backgroundColor: color }}
            >
              {PLATFORM_LABELS[item.platform]}
            </span>
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-lg"
              style={{ background: 'rgba(229,23,63,0.15)', color: 'var(--red)', border: '1px solid rgba(229,23,63,0.25)' }}
            >
              Pilihan Editor
            </span>
            {item.rating && (
              <span className="flex items-center gap-1 text-yellow-400 text-xs font-bold">
                <Star className="h-3 w-3 fill-current" />
                {item.rating.toFixed(1)}
              </span>
            )}
          </div>

          <h2 className="text-white font-black text-xl md:text-3xl leading-tight mb-3 line-clamp-2">
            {item.title}
          </h2>

          {item.genre.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {item.genre.slice(0, 3).map(g => (
                <span
                  key={g}
                  className="text-[10px] px-2 py-0.5 rounded-full text-white/50"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          {item.description && (
            <p className="text-white/45 text-xs md:text-sm leading-relaxed mb-5 max-w-md line-clamp-3">
              {item.description}
            </p>
          )}

          <div className="flex items-center gap-3">
            <Link
              href={`/watch/${item.platform}/${item.id}/1`}
              className="inline-flex items-center gap-2 text-white font-bold text-sm px-5 py-2.5 rounded-full transition-all hover:brightness-110 active:scale-95"
              style={{ background: 'var(--red)' }}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Tonton Sekarang
            </Link>
            <Link
              href={`/drama/${item.platform}/${item.id}`}
              className="inline-flex items-center gap-1.5 text-white/60 hover:text-white font-semibold text-sm px-4 py-2.5 rounded-full transition-all"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <Info className="h-3.5 w-3.5" />
              Detail
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
