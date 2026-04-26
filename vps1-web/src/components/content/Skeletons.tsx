export function DramaCardSkeleton() {
  return (
    <div>
      <div className="aspect-[9/16] skeleton rounded-xl mb-2" />
      <div className="h-3 skeleton rounded w-4/5 mb-1" />
      <div className="h-2.5 skeleton rounded w-3/5" />
    </div>
  )
}

export function PlatformSectionSkeleton() {
  return (
    <div className="mb-10">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-1 h-5 rounded-full skeleton" />
        <div className="w-24 h-4 rounded skeleton" />
        <div className="w-6 h-3 rounded skeleton" />
      </div>
      <div className="flex gap-2 overflow-hidden -mx-4 px-4 pb-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shrink-0" style={{ width: 'clamp(110px, 13vw, 152px)' }}>
            <DramaCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  )
}

export function FeaturedHeroSkeleton() {
  return (
    <div className="rounded-3xl skeleton mb-10" style={{ minHeight: 340 }} />
  )
}

export function HomepageSkeleton() {
  return (
    <>
      <FeaturedHeroSkeleton />
      {Array.from({ length: 4 }).map((_, i) => (
        <PlatformSectionSkeleton key={i} />
      ))}
    </>
  )
}

export function DramaDetailSkeleton() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        <div className="shrink-0 w-40 md:w-52 mx-auto md:mx-0">
          <div className="aspect-[9/16] rounded-2xl skeleton" />
        </div>
        <div className="flex-1 space-y-3 py-4">
          <div className="w-20 h-5 rounded skeleton" />
          <div className="w-3/4 h-8 rounded skeleton" />
          <div className="w-1/2 h-8 rounded skeleton" />
          <div className="flex gap-2 pt-2">
            {[60, 80, 55].map((w, i) => (
              <div key={i} className="h-6 rounded-full skeleton" style={{ width: w }} />
            ))}
          </div>
          <div className="w-full h-16 rounded skeleton" />
          <div className="w-36 h-10 rounded-full skeleton" />
        </div>
      </div>
    </div>
  )
}

export function SearchSkeleton() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3">
      {Array.from({ length: 16 }).map((_, i) => (
        <DramaCardSkeleton key={i} />
      ))}
    </div>
  )
}
