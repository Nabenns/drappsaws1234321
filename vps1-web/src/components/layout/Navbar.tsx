'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { PLATFORMS, PLATFORM_LABELS } from '@/types'
import { getPlatformColor } from '@/lib/utils'
import { Search, Bell, Menu, X, LogOut, User } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useSession, signOut } from 'next-auth/react'

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const lastScrollY = useRef(0)

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = searchRef.current?.value.trim()
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  useEffect(() => {
    const handler = () => {
      const y = window.scrollY
      setScrolled(y > 10)
      // Hide when scrolling down past 80px, show when scrolling up
      if (y > 80) {
        setHidden(y > lastScrollY.current)
      } else {
        setHidden(false)
      }
      lastScrollY.current = y
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [pathname])

  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(10,10,15,0.92)' : 'rgba(10,10,15,0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
        transform: hidden && !mobileOpen ? 'translateY(-100%)' : 'translateY(0)',
      }}
    >
      <div className="max-w-screen-2xl mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center h-14 gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-1.5 mr-2">
            <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm leading-none">D</span>
            </div>
            <span className="text-white font-black text-lg tracking-tight">ramapps</span>
          </Link>

          {/* Search — desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xs">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30 pointer-events-none" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Cari drama..."
                className="w-full h-9 bg-white/6 hover:bg-white/9 focus:bg-white/10 border border-white/8 focus:border-white/20 text-white placeholder:text-white/30 text-sm rounded-full pl-9 pr-4 outline-none transition-all"
              />
            </div>
          </form>

          <div className="flex-1" />

          {/* Actions */}
          <div className="hidden md:flex items-center gap-1">
            <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/8 text-white/50 hover:text-white transition-all">
              <Bell className="h-4 w-4" />
            </button>
            {session ? (
              <UserMenu name={session.user?.name} email={session.user?.email} />
            ) : (
              <>
                <Link href="/login" className="h-9 px-4 flex items-center text-sm text-white/70 hover:text-white transition-colors">
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="h-9 px-5 flex items-center text-sm font-semibold text-white rounded-full transition-all hover:brightness-110"
                  style={{ background: 'var(--red)' }}
                >
                  Mulai Gratis
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/8 text-white/60 hover:text-white transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Platform tabs */}
        <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-none">
          <NavTab href="/" active={pathname === '/'}>Semua</NavTab>
          {PLATFORMS.map((platform) => (
            <NavTab
              key={platform}
              href={`/platform/${platform}`}
              active={pathname === `/platform/${platform}`}
              color={getPlatformColor(platform)}
            >
              {PLATFORM_LABELS[platform]}
            </NavTab>
          ))}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden border-t py-4 px-4 space-y-4"
          style={{ background: 'rgba(10,10,15,0.98)', borderColor: 'rgba(255,255,255,0.06)' }}
        >
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 pointer-events-none" />
            <input
              type="search"
              placeholder="Cari drama..."
              className="w-full h-10 bg-white/6 border border-white/10 text-white placeholder:text-white/30 text-sm rounded-full pl-10 pr-4 outline-none"
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const q = (e.target as HTMLInputElement).value.trim()
                  if (q) router.push(`/search?q=${encodeURIComponent(q)}`)
                }
              }}
            />
          </form>
          {session ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-sm font-semibold">{session.user?.name}</p>
                <p className="text-white/40 text-xs">{session.user?.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm transition-colors"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link href="/login" className="flex-1 h-10 flex items-center justify-center text-sm text-white/70 border border-white/10 rounded-full">
                Masuk
              </Link>
              <Link href="/register" className="flex-1 h-10 flex items-center justify-center text-sm font-semibold text-white rounded-full" style={{ background: 'var(--red)' }}>
                Mulai Gratis
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

function UserMenu({ name, email }: { name?: string | null; email?: string | null }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white transition-all hover:ring-2 hover:ring-white/20"
        style={{ background: 'var(--red)' }}
      >
        {initials}
      </button>

      {open && (
        <div
          className="absolute right-0 top-11 w-52 rounded-2xl overflow-hidden z-50"
          style={{ background: 'rgba(18,18,24,0.98)', border: '1px solid rgba(255,255,255,0.09)', boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}
        >
          <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <p className="text-white text-sm font-semibold truncate">{name}</p>
            <p className="text-white/40 text-xs truncate">{email}</p>
          </div>
          <div className="p-1.5">
            <button
              onClick={() => { setOpen(false); signOut({ callbackUrl: '/' }) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/6 transition-all text-left"
            >
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function NavTab({
  href, active, color, children,
}: {
  href: string
  active: boolean
  color?: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="relative shrink-0 flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
      style={{ color: active ? '#fff' : 'rgba(255,255,255,0.45)' }}
      onMouseOver={e => { if (!active) e.currentTarget.style.color = 'rgba(255,255,255,0.8)' }}
      onMouseOut={e => { if (!active) e.currentTarget.style.color = 'rgba(255,255,255,0.45)' }}
    >
      {color && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: active ? color : 'rgba(255,255,255,0.25)' }}
        />
      )}
      {children}
      {active && (
        <span
          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
          style={{ background: color ?? '#e5173f' }}
        />
      )}
    </Link>
  )
}
