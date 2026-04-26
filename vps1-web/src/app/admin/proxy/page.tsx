'use client'

import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, CheckCircle2, XCircle, AlertTriangle, Clock, Loader2, Trash2, KeyRound } from 'lucide-react'

interface SessionStatus {
  status: 'active' | 'expiring_soon' | 'expired' | 'unknown'
  session_expires_at?: number
  session_expires_in_days?: number
  last_error?: string | null
  heartbeat?: {
    running: boolean
    last_check?: string
    last_success?: string
    consecutive_failures: number
  }
}

const CACHE_PATTERNS = [
  { key: 'content', label: 'Content', desc: 'Metadata drama & episode' },
  { key: 'catalog', label: 'Catalog', desc: 'Daftar katalog homepage' },
  { key: 'video', label: 'Video URLs', desc: 'Cache stream URL (5 menit)' },
]

export default function ProxyPage() {
  const [status, setStatus] = useState<SessionStatus | null>(null)
  const [loadingStatus, setLoadingStatus] = useState(true)
  const [cookie, setCookie] = useState('')
  const [submittingCookie, setSubmittingCookie] = useState(false)
  const [cookieMsg, setCookieMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [flushing, setFlushing] = useState<string | null>(null)
  const [flushMsg, setFlushMsg] = useState<{ pattern: string; text: string } | null>(null)

  const fetchStatus = useCallback(async () => {
    setLoadingStatus(true)
    try {
      const res = await fetch('/api/admin/session')
      const data = await res.json()
      setStatus(data)
    } catch {
      setStatus({ status: 'unknown' })
    } finally {
      setLoadingStatus(false)
    }
  }, [])

  useEffect(() => { fetchStatus() }, [fetchStatus])

  async function handleCookieSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!cookie.trim()) return
    setSubmittingCookie(true)
    setCookieMsg(null)
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cookie: cookie.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        setCookieMsg({ ok: true, text: 'Cookie berhasil diperbarui' })
        setCookie('')
        fetchStatus()
      } else {
        setCookieMsg({ ok: false, text: data.error || 'Gagal memperbarui cookie' })
      }
    } catch {
      setCookieMsg({ ok: false, text: 'Koneksi ke VPS2 gagal' })
    } finally {
      setSubmittingCookie(false)
    }
  }

  async function handleFlush(pattern: string) {
    setFlushing(pattern)
    setFlushMsg(null)
    try {
      const res = await fetch(`/api/admin/cache?pattern=${pattern}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        setFlushMsg({ pattern, text: `${data.deleted ?? 0} key dihapus` })
      } else {
        setFlushMsg({ pattern, text: data.error || 'Flush gagal' })
      }
    } catch {
      setFlushMsg({ pattern, text: 'Koneksi ke VPS2 gagal' })
    } finally {
      setFlushing(null)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Proxy Management</h1>
          <p className="text-white/35 text-sm mt-0.5">Status & kontrol VPS2 proxy service</p>
        </div>
        <button
          onClick={fetchStatus}
          disabled={loadingStatus}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-white/50 hover:text-white border border-white/8 hover:border-white/15 transition-all disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Session Status Card */}
      <Card title="Status Sesi DramaBoss">
        {loadingStatus ? (
          <div className="flex items-center gap-2 text-white/30 text-sm py-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Mengambil status...
          </div>
        ) : status ? (
          <div className="space-y-4">
            {/* Status badges row */}
            <div className="flex flex-wrap gap-3">
              <StatusBadge status={status.status} />
              <HeartbeatBadge heartbeat={status.heartbeat} />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              <Detail
                label="Expires"
                value={
                  status.session_expires_in_days != null
                    ? <ExpiryText days={status.session_expires_in_days} />
                    : '—'
                }
              />
              <Detail
                label="Heartbeat terakhir"
                value={status.heartbeat?.last_check
                  ? timeAgo(status.heartbeat.last_check)
                  : '—'}
              />
              <Detail
                label="Berhasil terakhir"
                value={status.heartbeat?.last_success
                  ? timeAgo(status.heartbeat.last_success)
                  : '—'}
              />
              <Detail
                label="Gagal berturut"
                value={String(status.heartbeat?.consecutive_failures ?? 0)}
              />
            </div>

            {status.last_error && (
              <div className="px-3 py-2 rounded-xl text-xs text-red-400 font-mono break-all"
                style={{ background: 'rgba(229,23,63,0.08)', border: '1px solid rgba(229,23,63,0.15)' }}>
                {status.last_error}
              </div>
            )}
          </div>
        ) : (
          <p className="text-white/30 text-sm">Tidak dapat terhubung ke VPS2</p>
        )}
      </Card>

      {/* Update Cookie */}
      <Card title="Update Cookie DramaBoss" icon={<KeyRound className="h-4 w-4 text-white/40" />}>
        <p className="text-white/35 text-xs mb-4">
          Buka DevTools di <span className="text-white/55">dramaboss.online</span> → Application → Cookies, copy semua nilai lalu paste di sini.
        </p>
        <form onSubmit={handleCookieSubmit} className="space-y-3">
          <textarea
            value={cookie}
            onChange={e => setCookie(e.target.value)}
            rows={4}
            placeholder="cf_clearance=...; nuxt-session=..."
            className="w-full px-3 py-2.5 rounded-xl text-xs text-white font-mono placeholder:text-white/20 outline-none resize-none transition-all"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            onFocus={e => (e.currentTarget.style.borderColor = 'rgba(229,23,63,0.4)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          />
          {cookieMsg && (
            <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl ${cookieMsg.ok ? 'text-green-400' : 'text-red-400'}`}
              style={{ background: cookieMsg.ok ? 'rgba(34,197,94,0.08)' : 'rgba(229,23,63,0.08)', border: `1px solid ${cookieMsg.ok ? 'rgba(34,197,94,0.2)' : 'rgba(229,23,63,0.2)'}` }}>
              {cookieMsg.ok ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <XCircle className="h-3.5 w-3.5 shrink-0" />}
              {cookieMsg.text}
            </div>
          )}
          <button
            type="submit"
            disabled={submittingCookie || !cookie.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-40"
            style={{ background: 'var(--red)' }}
          >
            {submittingCookie ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Menyimpan...</> : 'Simpan Cookie'}
          </button>
        </form>
      </Card>

      {/* Cache Flush */}
      <Card title="Flush Cache Redis" icon={<Trash2 className="h-4 w-4 text-white/40" />}>
        <p className="text-white/35 text-xs mb-4">Hapus cache tertentu agar data di-refetch dari sumber.</p>
        <div className="space-y-2">
          {CACHE_PATTERNS.map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between px-3 py-2.5 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <p className="text-white/80 text-sm font-medium">{label}</p>
                <p className="text-white/30 text-xs">{desc}</p>
              </div>
              <div className="flex items-center gap-2">
                {flushMsg?.pattern === key && (
                  <span className="text-xs text-white/40">{flushMsg.text}</span>
                )}
                <button
                  onClick={() => handleFlush(key)}
                  disabled={flushing === key}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/50 hover:text-red-400 border border-white/8 hover:border-red-400/30 transition-all disabled:opacity-40"
                >
                  {flushing === key
                    ? <Loader2 className="h-3 w-3 animate-spin" />
                    : <Trash2 className="h-3 w-3" />}
                  Flush
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function Card({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-sm font-bold text-white/80">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
      <p className="text-white/30 text-[11px] mb-0.5">{label}</p>
      <p className="text-white/70 text-sm font-medium">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: SessionStatus['status'] }) {
  const map = {
    active: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)', label: 'Aktif', Icon: CheckCircle2 },
    expiring_soon: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', label: 'Akan Expire', Icon: AlertTriangle },
    expired: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', label: 'Expired', Icon: XCircle },
    unknown: { color: 'rgba(255,255,255,0.4)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', label: 'Unknown', Icon: Clock },
  }
  const { color, bg, border, label, Icon } = map[status] ?? map.unknown
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ color, background: bg, border: `1px solid ${border}` }}>
      <Icon className="h-3.5 w-3.5" /> Sesi: {label}
    </div>
  )
}

function HeartbeatBadge({ heartbeat }: { heartbeat?: SessionStatus['heartbeat'] }) {
  const ok = heartbeat?.running && (heartbeat.consecutive_failures ?? 0) === 0
  const color = ok ? '#22c55e' : '#f59e0b'
  const bg = ok ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)'
  const border = ok ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)'
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ color, background: bg, border: `1px solid ${border}` }}>
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />
      Heartbeat: {ok ? 'OK' : 'Masalah'}
    </div>
  )
}

function ExpiryText({ days }: { days: number }) {
  if (days <= 0) return <span className="text-red-400">Sudah expired</span>
  if (days <= 7) return <span className="text-amber-400">{days} hari lagi</span>
  return <span className="text-white/70">{days} hari lagi</span>
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'baru saja'
  if (m < 60) return `${m} menit lalu`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} jam lalu`
  return `${Math.floor(h / 24)} hari lalu`
}
