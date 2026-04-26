import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number | null): string {
  if (!seconds) return ''
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    dramabox: '#E63946',
    netshort: '#F4A261',
    radreel: '#E76F51',
    dramawave: '#9B5DE5',
    dotdrama: '#F15BB5',
    dramadash: '#FF6B35',
  }
  return colors[platform] ?? '#6B7280'
}
