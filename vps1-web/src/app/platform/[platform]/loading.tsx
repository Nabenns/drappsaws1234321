import { DramaCardSkeleton } from '@/components/content/Skeletons'

export default function Loading() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-6">
      {/* Banner skeleton */}
      <div className="relative rounded-2xl overflow-hidden mb-8 h-36 skeleton" />
      {/* Grid skeleton */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2 md:gap-3">
        {Array.from({ length: 48 }).map((_, i) => (
          <DramaCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
