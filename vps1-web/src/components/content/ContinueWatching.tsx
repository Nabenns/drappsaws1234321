'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Play, X } from 'lucide-react'
import { getWatchHistory, removeWatchEntry, type WatchEntry } from '@/lib/watchHistory'
import { getPlatformColor } from '@/lib/utils'
import { PLATFORM_LABELS } from '@/types'
import type { Platform } from '@/types'

export function ContinueWatching() {
  const [history, setHistory] = useState<WatchEntry[]>([])

  useEffect(() => {
    setHistory(getWatchHistory())
  }, [])

  if (history.length === 0) return null

  function remove(platform: string, dramaId: string) {
    removeWatchEntry(platform, dramaId)
    setHistory(getWatchHistory())
  }

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-white/30" />
          <h2 className="text-white font-bold text-sm md:text-base tracking-tight">
            Lanjutkan Menonton
          </h2>
        </div>
      </div>

      <div className="relative">
        <div className="flex gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
          {history.map(item => {
            const color = getPlatformColor(item.platform as Platform)
            const progress = Math.round((item.episode / item.totalEpisodes) * 100)

            return (
              <div
                key={`${item.platform}-${item.dramaId}`}
                className="group shrink-0 relative"
                style={{ width: 'clamp(140px, 16vw, 200px)' }}
              >
                <Link href={`/watch/${item.platform}/${item.dramaId}/${item.episode}`}>
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-900">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900" />
                    )}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                        <Play className="h-4 w-4 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${progress}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                </Link>

                <div className="mt-2 pr-5">
                  <p className="text-white/80 text-xs font-semibold line-clamp-1">{item.title}</p>
                  <p className="text-white/35 text-[10px] mt-0.5">
                    {PLATFORM_LABELS[item.platform as Platform]} · Ep {item.episode}/{item.totalEpisodes}
                  </p>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => remove(item.platform, item.dramaId)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                >
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            )
          })}
        </div>
        <div
          className="absolute top-0 right-0 bottom-1 w-12 pointer-events-none"
          style={{ background: 'linear-gradient(to right, transparent, var(--bg))' }}
        />
      </div>
    </section>
  )
}
