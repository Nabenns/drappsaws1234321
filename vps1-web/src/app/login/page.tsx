'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailFocused, setEmailFocused] = useState(false)
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError('Email atau password salah')
    } else {
      router.push(callbackUrl)
      router.refresh()
    }
  }

  const emailFloated = emailFocused || email.length > 0
  const passwordFloated = passwordFocused || password.length > 0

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

      <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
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
            <h1 className="text-2xl font-black text-white mb-1">Masuk</h1>
            <p className="text-white/35 text-sm mb-8">Selamat datang kembali</p>

            {error && (
              <div className="flex items-center gap-2 mb-5 px-4 py-3 rounded-xl text-sm text-red-400"
                style={{ background: 'rgba(229,23,63,0.1)', border: '1px solid rgba(229,23,63,0.2)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email — floating label */}
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  className="w-full h-14 px-4 pt-5 pb-1 rounded-xl text-sm text-white outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: `1px solid ${emailFocused ? 'rgba(229,23,63,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  }}
                />
                <label className="absolute left-4 pointer-events-none transition-all duration-200 origin-left" style={{
                  top: emailFloated ? '6px' : '50%',
                  transform: emailFloated ? 'translateY(0) scale(0.78)' : 'translateY(-50%) scale(1)',
                  color: emailFocused ? 'rgba(229,23,63,0.85)' : 'rgba(255,255,255,0.38)',
                  fontSize: '14px',
                }}>Email</label>
              </div>

              {/* Password — floating label */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  className="w-full h-14 pl-4 pr-11 pt-5 pb-1 rounded-xl text-sm text-white outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: `1px solid ${passwordFocused ? 'rgba(229,23,63,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  }}
                />
                <label className="absolute left-4 pointer-events-none transition-all duration-200 origin-left" style={{
                  top: passwordFloated ? '6px' : '50%',
                  transform: passwordFloated ? 'translateY(0) scale(0.78)' : 'translateY(-50%) scale(1)',
                  color: passwordFocused ? 'rgba(229,23,63,0.85)' : 'rgba(255,255,255,0.38)',
                  fontSize: '14px',
                }}>Password</label>
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Remember me */}
              <button
                type="button"
                onClick={() => setRemember(!remember)}
                className="flex items-center gap-2.5 group"
              >
                <div className="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all duration-200"
                  style={{
                    background: remember ? 'var(--red)' : 'transparent',
                    borderColor: remember ? 'var(--red)' : 'rgba(255,255,255,0.2)',
                    boxShadow: remember ? '0 0 8px rgba(229,23,63,0.3)' : 'none',
                  }}>
                  {remember && (
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 10 8">
                      <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-white/40 text-xs group-hover:text-white/60 transition-colors">Ingat saya</span>
              </button>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                style={{ background: 'var(--red)', boxShadow: loading ? 'none' : '0 8px 24px rgba(229,23,63,0.3)' }}
              >
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</> : 'Masuk'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <span className="text-white/20 text-xs">atau</span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <p className="text-center text-white/35 text-sm">
              Belum punya akun?{' '}
              <Link href="/register" className="text-white/70 hover:text-white font-semibold transition-colors">
                Daftar gratis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
