import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Providers } from '@/components/providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Dramapps — Streaming Drama Asia',
    template: '%s · Dramapps',
  },
  description: 'Nonton drama pendek Asia terlengkap. DramaBox, NetShort, RadReel, DramaWave, DotDrama, DramaDash — semua dalam satu platform.',
  keywords: ['drama', 'streaming', 'asia', 'dramabox', 'netshort', 'indonesia'],
  themeColor: '#0a0a0f',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen" style={{ background: 'var(--bg)' }}>
        <Providers>
          <Navbar />
          {children}
          <footer className="mt-20" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="max-w-screen-2xl mx-auto px-4 pt-12 pb-8">
            {/* Top row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
              {/* Brand */}
              <div className="col-span-2 md:col-span-1">
                <div className="flex items-center gap-1.5 mb-3">
                  <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-black text-sm leading-none">D</span>
                  </div>
                  <span className="text-white font-black text-lg tracking-tight">ramapps</span>
                </div>
                <p className="text-white/30 text-xs leading-relaxed">
                  Platform streaming drama Asia pendek terlengkap. Nonton kapan saja, di mana saja.
                </p>
              </div>

              {/* Platform */}
              <div>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Platform</p>
                <ul className="space-y-2">
                  {[
                    { label: 'DramaBox', slug: 'dramabox' },
                    { label: 'NetShort', slug: 'netshort' },
                    { label: 'RadReel', slug: 'radreel' },
                    { label: 'DramaWave', slug: 'dramawave' },
                    { label: 'DotDrama', slug: 'dotdrama' },
                    { label: 'DramaDash', slug: 'dramadash' },
                  ].map(({ label, slug }) => (
                    <li key={slug}>
                      <a href={`/platform/${slug}`} className="text-white/30 hover:text-white/60 text-xs transition-colors">{label}</a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Perusahaan */}
              <div>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Perusahaan</p>
                <ul className="space-y-2">
                  {['Tentang Kami', 'Blog', 'Karir', 'Kontak'].map((l) => (
                    <li key={l}>
                      <a href="#" className="text-white/30 hover:text-white/60 text-xs transition-colors">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bantuan */}
              <div>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Bantuan</p>
                <ul className="space-y-2">
                  {['Pusat Bantuan', 'Syarat Layanan', 'Kebijakan Privasi', 'Cookie'].map((l) => (
                    <li key={l}>
                      <a href="#" className="text-white/30 hover:text-white/60 text-xs transition-colors">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom row */}
            <div
              className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 text-xs text-white/20"
              style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
            >
              <p>© 2026 Dramapps. Hak cipta dilindungi undang-undang.</p>
              <p>Dibuat dengan ❤ untuk pecinta drama Asia</p>
            </div>
          </div>
        </footer>
        </Providers>
      </body>
    </html>
  )
}
