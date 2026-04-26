import { getDrama } from '@/lib/api'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Star, Play, ChevronLeft } from 'lucide-react'
import { PLATFORM_LABELS, PLATFORMS } from '@/types'
import type { Platform } from '@/types'
import { getPlatformColor } from '@/lib/utils'
import { EpisodeGrid } from '@/components/content/EpisodeGrid'

export const revalidate = 3600

interface Props {
  params: Promise<{ platform: string; id: string }>
}

export default async function DramaPage({ params }: Props) {
  const { platform, id } = await params

  if (!PLATFORMS.includes(platform as Platform)) notFound()

  const drama = await getDrama(platform as Platform, id).catch(() => null)
  if (!drama) notFound()

  const color = getPlatformColor(platform)

  return (
    <div>
      {/* Cinematic blurred backdrop */}
      {drama.thumbnail && (
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <Image
            src={drama.thumbnail}
            alt=""
            fill
            className="object-cover scale-110 blur-3xl"
            style={{ opacity: 0.07 }}
            unoptimized
            priority
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, var(--bg) 0%, rgba(10,10,15,0.5) 40%, var(--bg) 85%)',
            }}
          />
        </div>
      )}

      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        {/* Back */}
        <Link
          href={`/platform/${platform}`}
          className="inline-flex items-center gap-1.5 text-white/40 hover:text-white/80 text-sm mb-8 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          {PLATFORM_LABELS[platform as Platform]}
        </Link>

        {/* Hero */}
        <div className="flex flex-col md:flex-row gap-8 mb-12">
          {/* Poster */}
          <div className="shrink-0 w-40 md:w-52 mx-auto md:mx-0">
            <div
              className="relative aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl"
              style={{ boxShadow: `0 32px 64px -12px ${color}40` }}
            >
              {drama.thumbnail ? (
                <Image
                  src={drama.thumbnail}
                  alt={drama.title}
                  fill
                  className="object-cover"
                  unoptimized
                  priority
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900" />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="text-xs font-bold text-white px-2 py-0.5 rounded-lg"
                style={{ backgroundColor: color }}
              >
                {PLATFORM_LABELS[platform as Platform]}
              </span>
              {drama.rating && (
                <span className="flex items-center gap-1 text-yellow-400 text-sm font-bold">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {drama.rating.toFixed(1)}
                </span>
              )}
              {drama.release_year && (
                <span className="text-white/30 text-sm">{drama.release_year}</span>
              )}
              <span className="text-white/25 text-sm">{drama.total_episodes} ep</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-white mb-4 leading-tight">
              {drama.title}
            </h1>

            {drama.genre.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {drama.genre.map((g) => (
                  <span
                    key={g}
                    className="text-xs px-2.5 py-1 rounded-full text-white/55"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.09)',
                    }}
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            <p className="text-white/50 text-sm leading-relaxed mb-6 max-w-lg">
              {drama.description}
            </p>

            <Link
              href={`/watch/${platform}/${id}/1`}
              className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-2.5 rounded-full transition-all hover:brightness-110 active:scale-95 self-start"
              style={{ background: 'var(--red)' }}
            >
              <Play className="h-4 w-4 fill-current" />
              Tonton Episode 1
            </Link>
          </div>
        </div>

        {/* Episode grid */}
        <div>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-4">
            Daftar Episode · {drama.total_episodes}
          </h2>
          <EpisodeGrid
            platform={platform}
            dramaId={id}
            episodes={drama.episodes}
            color={color}
          />
        </div>
      </div>
    </div>
  )
}
