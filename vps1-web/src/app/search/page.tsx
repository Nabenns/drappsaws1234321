import { getSearch } from '@/lib/api'
import { DramaCard } from '@/components/content/DramaCard'
import { PLATFORMS, PLATFORM_LABELS } from '@/types'
import type { Platform, CatalogItem } from '@/types'
import { Search } from 'lucide-react'
import Link from 'next/link'
import { getPlatformColor } from '@/lib/utils'

export const revalidate = 0

interface Props {
  searchParams: Promise<{ q?: string; platform?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, platform, page: pageStr } = await searchParams
  const query = q?.trim() ?? ''
  const page = Math.max(1, parseInt(pageStr ?? '1') || 1)
  const activePlatform = PLATFORMS.includes(platform as Platform) ? (platform as Platform) : undefined

  const data = query
    ? await getSearch(query, activePlatform, page).catch(() => null)
    : null

  // Count per platform for the filter tabs
  const countByPlatform: Partial<Record<Platform, number>> = {}
  if (data?.items) {
    for (const item of data.items as CatalogItem[]) {
      countByPlatform[item.platform] = (countByPlatform[item.platform] ?? 0) + 1
    }
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white mb-1">
          {query ? (
            <>Hasil untuk <span style={{ color: 'var(--red)' }}>&ldquo;{query}&rdquo;</span></>
          ) : (
            'Cari Drama'
          )}
        </h1>
        {data && (
          <p className="text-white/35 text-sm">
            {data.total} judul ditemukan
            {activePlatform && <> di <span className="text-white/60">{PLATFORM_LABELS[activePlatform]}</span></>}
          </p>
        )}
      </div>

      {/* Platform filter tabs */}
      {query && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 mb-6">
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
            style={
              !activePlatform
                ? { background: 'var(--red)', color: '#fff' }
                : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }
            }
          >
            Semua
            {!activePlatform && data && <span className="ml-1.5 opacity-70">{data.total}</span>}
          </Link>
          {PLATFORMS.map(p => {
            const cnt = countByPlatform[p]
            const isActive = activePlatform === p
            return (
              <Link
                key={p}
                href={`/search?q=${encodeURIComponent(query)}&platform=${p}`}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={
                  isActive
                    ? { background: getPlatformColor(p), color: '#fff' }
                    : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }
                }
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isActive ? '#fff' : getPlatformColor(p) }}
                />
                {PLATFORM_LABELS[p]}
                {cnt !== undefined && (
                  <span className="opacity-60">{cnt}</span>
                )}
              </Link>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!query && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <Search className="h-7 w-7 text-white/20" />
          </div>
          <p className="text-white/30 text-base">Ketik judul drama di kolom pencarian</p>
        </div>
      )}

      {query && !data && (
        <div className="text-center py-24">
          <p className="text-white/30">Pencarian gagal — pastikan server berjalan</p>
        </div>
      )}

      {query && data?.items?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-2"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            <Search className="h-6 w-6 text-white/15" />
          </div>
          <p className="text-white/40 text-lg font-semibold">Tidak ada hasil</p>
          <p className="text-white/25 text-sm">Coba kata kunci lain atau pilih platform berbeda</p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3">
            {data.items.map((item, i) => (
              <DramaCard key={`${item.platform}-${item.id}`} item={item} priority={i < 8} />
            ))}
          </div>

          {/* Pagination */}
          {(data.total > data.items.length || page > 1) && (
            <div className="flex items-center justify-center gap-3 mt-10">
              {page > 1 && (
                <Link
                  href={`/search?q=${encodeURIComponent(query)}${activePlatform ? `&platform=${activePlatform}` : ''}&page=${page - 1}`}
                  className="px-5 py-2 rounded-full text-sm font-semibold text-white/60 hover:text-white transition-all"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Sebelumnya
                </Link>
              )}
              <span className="text-white/30 text-sm">Hal. {page}</span>
              {data.total > data.items.length && (
                <Link
                  href={`/search?q=${encodeURIComponent(query)}${activePlatform ? `&platform=${activePlatform}` : ''}&page=${page + 1}`}
                  className="px-5 py-2 rounded-full text-sm font-semibold text-white transition-all hover:brightness-110"
                  style={{ background: 'var(--red)' }}
                >
                  Berikutnya
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
