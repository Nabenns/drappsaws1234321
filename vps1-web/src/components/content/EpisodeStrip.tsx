'use client'

import Link from 'next/link'
import { useState } from 'react'
import { List } from 'lucide-react'
import type { Episode } from '@/types'

const GROUP = 50

interface Props {
  platform: string
  dramaId: string
  episodes: Episode[]
  currentEp: number
}

export function EpisodeStrip({ platform, dramaId, episodes, currentEp }: Props) {
  const totalGroups = Math.ceil(episodes.length / GROUP)
  const activeGroup = Math.floor((currentEp - 1) / GROUP)
  const [group, setGroup] = useState(activeGroup)

  const slice = episodes.slice(group * GROUP, (group + 1) * GROUP)

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <List className="h-3.5 w-3.5 text-white/30" />
          <span className="text-white/40 text-xs font-semibold uppercase tracking-wider">
            Episode
          </span>
          <span className="text-white/25 text-xs">
            {group * GROUP + 1}–{Math.min((group + 1) * GROUP, episodes.length)}
          </span>
        </div>

        {/* Group selector — only shown when >50 episodes */}
        {totalGroups > 1 && (
          <div className="flex items-center gap-1">
            {Array.from({ length: totalGroups }, (_, i) => (
              <button
                key={i}
                onClick={() => setGroup(i)}
                className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all"
                style={
                  group === i
                    ? { background: 'var(--red)', color: '#fff' }
                    : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)' }
                }
              >
                {i * GROUP + 1}–{Math.min((i + 1) * GROUP, episodes.length)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {slice.map((e) => {
          const isActive = e.episode_number === currentEp
          return (
            <Link
              key={e.episode_number}
              href={`/watch/${platform}/${dramaId}/${e.episode_number}`}
              className="min-w-[2.5rem] h-9 flex items-center justify-center rounded-lg text-xs font-bold transition-all hover:scale-105"
              style={
                isActive
                  ? { background: 'var(--red)', color: '#fff', boxShadow: '0 0 10px rgba(229,23,63,0.5)' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }
              }
            >
              {e.episode_number}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
