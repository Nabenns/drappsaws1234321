'use client'

import { useEffect } from 'react'
import { saveWatchEntry } from '@/lib/watchHistory'

interface Props {
  platform: string
  dramaId: string
  episode: number
  totalEpisodes: number
  title: string
  thumbnail: string
}

export function WatchHistorySaver({ platform, dramaId, episode, totalEpisodes, title, thumbnail }: Props) {
  useEffect(() => {
    saveWatchEntry({ platform, dramaId, episode, totalEpisodes, title, thumbnail })
  }, [platform, dramaId, episode, totalEpisodes, title, thumbnail])

  return null
}
