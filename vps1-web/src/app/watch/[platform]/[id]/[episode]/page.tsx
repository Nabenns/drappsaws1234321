import { getDrama, getStreamUrl } from '@/lib/api'
import { notFound } from 'next/navigation'
import { PLATFORMS, PLATFORM_LABELS } from '@/types'
import type { Platform } from '@/types'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { VideoPlayer } from '@/components/content/VideoPlayer'
import { WatchHistorySaver } from '@/components/content/WatchHistorySaver'
import { EpisodeStrip } from '@/components/content/EpisodeStrip'

export const revalidate = 0

interface Props {
  params: Promise<{ platform: string; id: string; episode: string }>
}

export default async function WatchPage({ params }: Props) {
  const { platform, id, episode } = await params
  const ep = parseInt(episode)

  if (!PLATFORMS.includes(platform as Platform) || isNaN(ep)) notFound()

  const [drama, streamData] = await Promise.all([
    getDrama(platform as Platform, id).catch(() => null),
    getStreamUrl(platform as Platform, id, ep).catch(() => null),
  ])

  if (!drama) notFound()

  const currentEp = drama.episodes.find((e) => e.episode_number === ep)
  const prevEp = ep > 1 ? ep - 1 : null
  const nextEp = ep < drama.total_episodes ? ep + 1 : null

  return (
    <div className="max-w-screen-2xl mx-auto px-4 pb-10">
      <WatchHistorySaver
        platform={platform}
        dramaId={id}
        episode={ep}
        totalEpisodes={drama.total_episodes}
        title={drama.title}
        thumbnail={drama.thumbnail}
      />
      {/* Back */}
      <Link
        href={`/drama/${platform}/${id}`}
        className="inline-flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm mb-4 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        {drama.title}
      </Link>

      {/* Video — constrained width for comfortable viewing */}
      <div className="max-w-4xl mx-auto">
        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden mb-4 shadow-2xl ring-1 ring-white/5">
          {streamData?.stream_url ? (
            <VideoPlayer
              src={streamData.stream_url}
              title={drama.title}
              episode={ep}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <p className="text-white/40 text-sm">Video tidak tersedia</p>
              <p className="text-white/20 text-xs">Coba episode lain atau refresh halaman</p>
            </div>
          )}
        </div>

        {/* Episode info + prev/next */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-white/35 text-xs mb-1">
              {PLATFORM_LABELS[platform as Platform]} · Episode {ep} / {drama.total_episodes}
            </p>
            <h1 className="text-white font-bold text-base leading-snug">
              {currentEp?.title ?? drama.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-4">
            {prevEp && (
              <Link
                href={`/watch/${platform}/${id}/${prevEp}`}
                className="flex items-center gap-1 text-white/60 hover:text-white text-xs px-3 py-1.5 rounded-full transition-colors"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </Link>
            )}
            {nextEp && (
              <Link
                href={`/watch/${platform}/${id}/${nextEp}`}
                className="flex items-center gap-1 text-white font-semibold text-xs px-3 py-1.5 rounded-full transition-all hover:brightness-110"
                style={{ background: 'var(--red)' }}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Episode strip */}
        <EpisodeStrip
          platform={platform}
          dramaId={id}
          episodes={drama.episodes}
          currentEp={ep}
        />
      </div>
    </div>
  )
}
