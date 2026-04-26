import Link from 'next/link'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Radio, Users, ChevronRight } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session || session.user?.role !== 'ADMIN') redirect('/')

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside
        className="w-56 shrink-0 flex flex-col border-r"
        style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)' }}
      >
        {/* Logo */}
        <div className="h-14 flex items-center px-4 gap-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-6 h-6 bg-red-600 rounded-md flex items-center justify-center">
            <span className="text-white font-black text-xs leading-none">D</span>
          </div>
          <span className="text-white font-black text-sm tracking-tight">ramapps</span>
          <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: 'rgba(229,23,63,0.15)', color: 'rgba(229,23,63,0.9)' }}>
            ADMIN
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5">
          <SidebarLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Dashboard" />
          <SidebarLink href="/admin/proxy" icon={<Radio className="h-4 w-4" />} label="Proxy" />
          <SidebarLink href="/admin/users" icon={<Users className="h-4 w-4" />} label="Users" />
        </nav>

        {/* Footer */}
        <div className="p-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <Link href="/" className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-white/30 hover:text-white/60 transition-colors">
            <ChevronRight className="h-3 w-3 rotate-180" />
            Kembali ke web
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="h-14 flex items-center px-6 border-b shrink-0" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-white/30 text-xs">
            Masuk sebagai <span className="text-white/60 font-medium">{session.user?.email}</span>
          </p>
        </div>
        <div className="flex-1 p-6 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

function SidebarLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all"
    >
      {icon}
      {label}
    </Link>
  )
}
