import { getCatalog } from '@/lib/api'
import { DramaCard } from '@/components/content/DramaCard'
import { PLATFORMS, PLATFORM_LABELS } from '@/types'
import type { Platform } from '@/types'
import { notFound } from 'next/navigation'
import { getPlatformColor } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export const revalidate = 900 // 15 menit — sinkron dengan catalog cache VPS2

const ITEMS_PER_PAGE = 48

interface Props {
  params: Promise<{ platform: string }>
  searchParams: Promise<{ page?: string }>
}

export default async function PlatformPage({ params, searchParams }: Props) {
  const { platform } = await params
  const { page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? '1') || 1)

  if (!PLATFORMS.includes(platform as Platform)) notFound()

  const data = await getCatalog(platform as Platform, page, ITEMS_PER_PAGE).catch(() => null)
  const color = getPlatformColor(platform as Platform)
  const label = PLATFORM_LABELS[platform as Platform]

  const hasNextPage = data ? data.total >= ITEMS_PER_PAGE : false
  const hasPrevPage = page > 1

  return (
    <div>
      {/* Platform banner */}
      <div
        className="relative overflow-hidden mb-8"
        style={{
          background: `linear-gradient(135deg, ${color}22 0%, ${color}08 60%, transparent 100%)`,
          borderBottom: `1px solid ${color}20`,
        }}
      >
        <div
          className="absolute -top-10 -right-10 w-64 h-64 rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: `${color}18` }}
        />
        <div className="relative max-w-screen-2xl mx-auto px-4 py-10">
          <div className="flex items-end gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg"
              style={{ backgroundColor: color }}
            >
              <span className="text-white font-black text-xl">{label.charAt(0)}</span>
            </div>
            <div>
              <p className="text-white/35 text-xs font-semibold uppercase tracking-widest mb-1">Platform</p>
              <h1 className="text-3xl md:text-4xl font-black text-white leading-none">{label}</h1>
              {data && (
                <p className="text-white/35 text-sm mt-1.5">
                  Hal. {page} · {data.total} judul dimuat
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-screen-2xl mx-auto px-4 pb-10">
        {data?.items?.length ? (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3 mb-10">
              {data.items.map((item, i) => (
                <DramaCard key={`${item.platform}-${item.id}`} item={item} priority={i < 8} />
              ))}
            </div>

            {/* Pagination */}
            {(hasPrevPage || hasNextPage) && (
              <div className="flex items-center justify-center gap-3">
                {hasPrevPage ? (
                  <Link
                    href={`/platform/${platform}?page=${page - 1}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white px-4 py-2 rounded-full transition-colors"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <ChevronLeft className="h-4 w-4" /> Sebelumnya
                  </Link>
                ) : (
                  <div className="w-32" />
                )}

                <span className="text-white/30 text-sm">Halaman {page}</span>

                {hasNextPage ? (
                  <Link
                    href={`/platform/${platform}?page=${page + 1}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white px-4 py-2 rounded-full transition-colors"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    Berikutnya <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <div className="w-32" />
                )}
              </div>
            )}
          </>
        ) : (
          <p className="text-white/25 text-center py-20">Konten tidak tersedia</p>
        )}
      </div>
    </div>
  )
}
