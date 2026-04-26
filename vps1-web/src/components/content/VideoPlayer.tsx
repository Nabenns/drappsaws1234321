'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, AlertCircle, Loader2, RefreshCw } from 'lucide-react'

interface VideoPlayerProps {
  src: string
  title: string
  episode: number
}

export function VideoPlayer({ src, title, episode }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [showOverlay, setShowOverlay] = useState(true)

  // Reset when src changes
  useEffect(() => {
    setState('idle')
    setShowOverlay(true)
    setErrorMsg('')
    if (videoRef.current) {
      videoRef.current.load()
    }
  }, [src])

  const isHls = src.includes('.m3u8')

  // HLS setup
  useEffect(() => {
    if (!isHls || !videoRef.current) return

    if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) return

    import('hls.js').then(({ default: Hls }) => {
      if (!Hls.isSupported() || !videoRef.current) return
      const hls = new Hls({ enableWorker: false })
      hls.loadSource(src)
      hls.attachMedia(videoRef.current)
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setErrorMsg(`HLS error: ${data.details}`)
          setState('error')
        }
      })
      return () => hls.destroy()
    }).catch((e) => {
      setErrorMsg('Gagal memuat hls.js: ' + e.message)
      setState('error')
    })
  }, [src, isHls])

  function handlePlay() {
    if (!videoRef.current) return
    setState('loading')
    setShowOverlay(false)
    videoRef.current.play().catch((e) => {
      setErrorMsg('Tidak dapat memutar video: ' + e.message)
      setState('error')
      setShowOverlay(true)
    })
  }

  function handleVideoPlay() {
    setState('playing')
    setShowOverlay(false)
  }

  function handleVideoError() {
    const video = videoRef.current
    const code = video?.error?.code
    const msgs: Record<number, string> = {
      1: 'Pemutaran dibatalkan',
      2: 'Error jaringan — periksa koneksi',
      3: 'Format video tidak didukung',
      4: 'URL video tidak valid atau expired',
    }
    setErrorMsg(msgs[code ?? 0] ?? 'Video tidak dapat dimuat')
    setState('error')
    setShowOverlay(true)
  }

  return (
    <div className="relative w-full h-full bg-black group">
      <video
        ref={videoRef}
        className="w-full h-full"
        controls
        playsInline
        preload="metadata"
        title={`${title} — Episode ${episode}`}
        src={isHls ? undefined : src}
        onPlay={handleVideoPlay}
        onPlaying={() => setState('playing')}
        onWaiting={() => setState('loading')}
        onError={handleVideoError}
        onClick={() => {
          if (videoRef.current?.paused) setShowOverlay(false)
        }}
      >
        {!isHls && <source src={src} />}
      </video>

      {/* Overlay — idle (before first play) */}
      {showOverlay && state !== 'error' && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={handlePlay}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-3 transition-transform hover:scale-110"
            style={{ background: 'rgba(229,23,63,0.9)', backdropFilter: 'blur(8px)' }}
          >
            <Play className="h-7 w-7 text-white fill-white ml-1" />
          </div>
          <p className="text-white/60 text-xs">Klik untuk mulai</p>
        </div>
      )}

      {/* Loading spinner */}
      {state === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Loader2 className="h-10 w-10 text-white/60 animate-spin" />
        </div>
      )}

      {/* Error state */}
      {state === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-white/80 text-sm font-medium">{errorMsg || 'Video tidak dapat dimuat'}</p>
          <button
            className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white px-4 py-2 rounded-full transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
            onClick={() => {
              setState('idle')
              setErrorMsg('')
              setShowOverlay(true)
              videoRef.current?.load()
            }}
          >
            <RefreshCw className="h-3 w-3" /> Coba Lagi
          </button>
        </div>
      )}
    </div>
  )
}
