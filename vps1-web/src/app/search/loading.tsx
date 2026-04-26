import { DramaCardSkeleton } from '@/components/content/Skeletons'

export default function Loading() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-8">
      <div className="mb-8 space-y-2">
        <div className="w-64 h-8 rounded skeleton" />
        <div className="w-32 h-4 rounded skeleton" />
      </div>
      <div className="flex gap-2 mb-6">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="w-24 h-7 rounded-full skeleton shrink-0" />
        ))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3">
        {Array.from({ length: 24 }).map((_, i) => (
          <DramaCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
