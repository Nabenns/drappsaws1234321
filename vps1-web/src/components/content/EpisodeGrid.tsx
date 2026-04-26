'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getWatchHistory } from '@/lib/watchHistory'
import type { Episode } from '@/types'

interface Props {
  platform: string
  dramaId: string
  episodes: Episode[]
  color: string
}

export function EpisodeGrid({ platform, dramaId, episodes, color }: Props) {
  const [lastEp, setLastEp] = useState<number | null>(null)

  useEffect(() => {
    const history = getWatchHistory()
    const entry = history.find(h => h.platform === platform && h.dramaId === dramaId)
    if (entry) setLastEp(entry.episode)
  }, [platform, dramaId])

  const hasThumbnails = !!episodes[0]?.thumbnail

  if (hasThumbnails) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2">
        {episodes.map((ep) => {
          const isLast = ep.episode_number === lastEp
          return (
            <Link
              key={ep.episode_number}
              href={`/watch/${platform}/${dramaId}/${ep.episode_number}`}
              className="group relative rounded-xl overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: isLast ? `1.5px solid ${color}` : '1px solid rgba(255,255,255,0.07)',
                boxShadow: isLast ? `0 0 12px ${color}40` : undefined,
              }}
            >
              <div className="relative aspect-video">
                <Image
                  src={ep.thumbnail!}
                  alt={`Episode ${ep.episode_number}`}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  unoptimized
                />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                  <Play className="h-6 w-6 text-white fill-white" />
                </div>
              </div>
              <div className="px-2 py-1.5">
                <span className="text-white/70 text-xs font-semibold">Ep {ep.episode_number}</span>
                {isLast && (
                  <span
                    className="ml-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{ background: color + '30', color }}
                  >
                    Terakhir
                  </span>
                )}
                {ep.title && (
                  <p className="text-white/40 text-[10px] line-clamp-1 mt-0.5">{ep.title}</p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-16 gap-1.5">
      {episodes.map((ep) => {
        const isLast = ep.episode_number === lastEp
        return (
          <Link
            key={ep.episode_number}
            href={`/watch/${platform}/${dramaId}/${ep.episode_number}`}
            className="flex items-center justify-center h-10 rounded-lg text-xs font-bold transition-all hover:scale-105"
            style={
              isLast
                ? { background: color, color: '#fff', boxShadow: `0 0 10px ${color}60` }
                : {
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.55)',
                  }
            }
            onMouseOver={e => {
              if (!isLast) {
                e.currentTarget.style.background = color + '30'
                e.currentTarget.style.color = '#fff'
              }
            }}
            onMouseOut={e => {
              if (!isLast) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                e.currentTarget.style.color = 'rgba(255,255,255,0.55)'
              }
            }}
          >
            {ep.episode_number}
          </Link>
        )
      })}
    </div>
  )
}
