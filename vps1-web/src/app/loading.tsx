import { HomepageSkeleton } from '@/components/content/Skeletons'

export default function Loading() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 pb-10 pt-6">
      <HomepageSkeleton />
    </div>
  )
}
