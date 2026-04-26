'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

function getStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: '' }
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  const score = Math.min(s, 4)
  if (score <= 1) return { score, label: 'Lemah', color: '#ef4444' }
  if (score === 2) return { score, label: 'Cukup', color: '#f59e0b' }
  if (score === 3) return { score, label: 'Bagus', color: '#84cc16' }
  return { score, label: 'Kuat', color: '#22c55e' }
}

interface FieldState { value: string; focused: boolean }
function useField() {
  const [state, setState] = useState<FieldState>({ value: '', focused: false })
  return {
    value: state.value,
    focused: state.focused,
    floated: state.focused || state.value.length > 0,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setState(s => ({ ...s, value: e.target.value })),
    onFocus: () => setState(s => ({ ...s, focused: true })),
    onBlur: () => setState(s => ({ ...s, focused: false })),
  }
}

export default function RegisterPage() {
  const router = useRouter()
  const name = useField()
  const email = useField()
  const password = useField()
  const confirm = useField()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const strength = getStrength(password.value)
  const mismatch = confirm.value.length > 0 && password.value !== confirm.value

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (password.value !== confirm.value) {
      setError('Password tidak cocok')
      return
    }
    setError('')
    setLoading(true)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, email: email.value, password: password.value }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error || 'Pendaftaran gagal')
      setLoading(false)
      return
    }

    const login = await signIn('credentials', { email: email.value, password: password.value, redirect: false })
    setLoading(false)
    if (login?.error) {
      router.push('/login')
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <>
      <style>{`
        @keyframes gradientDrift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .auth-bg {
          background: linear-gradient(-45deg,
            rgba(10,10,15,1) 0%,
            rgba(229,23,63,0.09) 30%,
            rgba(10,10,15,1) 60%,
            rgba(80,0,140,0.07) 100%
          );
          background-size: 400% 400%;
          animation: gradientDrift 12s ease infinite;
        }
      `}</style>

      <div className="min-h-[80vh] flex items-center justify-center px-4 py-10 relative">
        <div className="fixed inset-0 auth-bg pointer-events-none -z-10" />
        <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] pointer-events-none -z-10 rounded-full"
          style={{ background: 'rgba(229,23,63,0.06)', filter: 'blur(120px)' }} />
        <div className="fixed bottom-1/4 right-1/4 w-96 h-96 pointer-events-none -z-10 rounded-full"
          style={{ background: 'rgba(80,0,160,0.05)', filter: 'blur(100px)' }} />

        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="flex items-center justify-center gap-1.5 mb-8">
            <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center"
              style={{ boxShadow: '0 0 28px rgba(229,23,63,0.45)' }}>
              <span className="text-white font-black text-base leading-none">D</span>
            </div>
            <span className="text-white font-black text-xl tracking-tight">ramapps</span>
          </div>

          {/* Card */}
          <div className="rounded-2xl p-8" style={{
            background: 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}>
            <h1 className="text-2xl font-black text-white mb-1">Daftar Gratis</h1>
            <p className="text-white/35 text-sm mb-8">Akses semua drama tanpa batas</p>

            {error && (
              <div className="flex items-center gap-2 mb-5 px-4 py-3 rounded-xl text-sm text-red-400"
                style={{ background: 'rgba(229,23,63,0.1)', border: '1px solid rgba(229,23,63,0.2)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <FloatingInput label="Nama" type="text" field={name} required />

              {/* Email */}
              <FloatingInput label="Email" type="email" field={email} required />

              {/* Password + strength */}
              <div>
                <FloatingInput
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  field={password}
                  required
                  minLength={8}
                  right={
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="text-white/30 hover:text-white/60 transition-colors">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
                {password.value.length > 0 && (
                  <div className="mt-2 px-0.5">
                    <div className="flex gap-1 mb-1.5">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{ background: i <= strength.score ? strength.color : 'rgba(255,255,255,0.08)' }} />
                      ))}
                    </div>
                    <p className="text-[11px] font-medium" style={{ color: strength.color }}>{strength.label}</p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <FloatingInput
                  label="Konfirmasi Password"
                  type={showConfirm ? 'text' : 'password'}
                  field={confirm}
                  required
                  error={mismatch}
                  right={
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="text-white/30 hover:text-white/60 transition-colors">
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
                {mismatch && (
                  <p className="text-[11px] text-red-400 mt-1.5 px-0.5">Password tidak cocok</p>
                )}
              </div>

              <p className="text-white/25 text-xs leading-relaxed pt-1">
                Dengan mendaftar, kamu menyetujui{' '}
                <Link href="#" className="text-white/45 hover:text-white/70 transition-colors">Syarat Layanan</Link>
                {' '}dan{' '}
                <Link href="#" className="text-white/45 hover:text-white/70 transition-colors">Kebijakan Privasi</Link>.
              </p>

              <button
                type="submit"
                disabled={loading || mismatch}
                className="w-full h-12 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: 'var(--red)', boxShadow: loading ? 'none' : '0 8px 24px rgba(229,23,63,0.3)' }}
              >
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</> : 'Buat Akun'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <span className="text-white/20 text-xs">atau</span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <p className="text-center text-white/35 text-sm">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-white/70 hover:text-white font-semibold transition-colors">
                Masuk
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

function FloatingInput({ label, type, field, required, minLength, error, right }: {
  label: string
  type: string
  field: ReturnType<typeof useField>
  required?: boolean
  minLength?: number
  error?: boolean
  right?: React.ReactNode
}) {
  return (
    <div className="relative">
      <input
        type={type}
        required={required}
        minLength={minLength}
        value={field.value}
        onChange={field.onChange}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        className="w-full h-14 pl-4 pr-4 pt-5 pb-1 rounded-xl text-sm text-white outline-none transition-all"
        style={{
          paddingRight: right ? '2.75rem' : '1rem',
          background: 'rgba(255,255,255,0.05)',
          border: `1px solid ${error ? 'rgba(229,23,63,0.5)' : field.focused ? 'rgba(229,23,63,0.5)' : 'rgba(255,255,255,0.08)'}`,
        }}
      />
      <label className="absolute left-4 pointer-events-none transition-all duration-200 origin-left" style={{
        top: field.floated ? '6px' : '50%',
        transform: field.floated ? 'translateY(0) scale(0.78)' : 'translateY(-50%) scale(1)',
        color: field.focused ? 'rgba(229,23,63,0.85)' : 'rgba(255,255,255,0.38)',
        fontSize: '14px',
      }}>{label}</label>
      {right && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>
      )}
    </div>
  )
}
