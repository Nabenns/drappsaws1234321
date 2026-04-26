export interface WatchEntry {
  platform: string
  dramaId: string
  episode: number
  totalEpisodes: number
  title: string
  thumbnail: string
  updatedAt: number
}

const KEY = 'dramapps_watch_history'
const MAX = 20

export function saveWatchEntry(entry: Omit<WatchEntry, 'updatedAt'>) {
  if (typeof window === 'undefined') return
  const history = getWatchHistory()
  const idx = history.findIndex(h => h.platform === entry.platform && h.dramaId === entry.dramaId)
  if (idx !== -1) history.splice(idx, 1)
  history.unshift({ ...entry, updatedAt: Date.now() })
  localStorage.setItem(KEY, JSON.stringify(history.slice(0, MAX)))
}

export function getWatchHistory(): WatchEntry[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function removeWatchEntry(platform: string, dramaId: string) {
  if (typeof window === 'undefined') return
  const history = getWatchHistory().filter(h => !(h.platform === platform && h.dramaId === dramaId))
  localStorage.setItem(KEY, JSON.stringify(history))
}
