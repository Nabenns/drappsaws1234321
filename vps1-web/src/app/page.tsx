import { Suspense } from 'react'
import { HomepageContent } from '@/components/content/HomepageContent'
import { ContinueWatching } from '@/components/content/ContinueWatching'
import { HomepageSkeleton } from '@/components/content/Skeletons'

export const revalidate = 900

export default function HomePage() {
  return (
    <>
      {/* Cinematic ambient glow */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none -z-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(229,23,63,0.12) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 pb-10 pt-6">
        <ContinueWatching />
        <Suspense fallback={<HomepageSkeleton />}>
          <HomepageContent />
        </Suspense>
      </div>
    </>
  )
}
