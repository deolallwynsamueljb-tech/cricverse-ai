import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function LaunchAnimation() {
  const [phase, setPhase] = useState(0)
  const accentColor = useAppStore(s => s.accentColor)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400)
    const t2 = setTimeout(() => setPhase(2), 1200)
    const t3 = setTimeout(() => setPhase(3), 2200)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50 pitch-bg"
      style={{ background: 'linear-gradient(135deg, #020810 0%, #050A14 50%, #0A1628 100%)' }}
    >
      {/* Outer ring */}
      <div
        className="absolute w-96 h-96 rounded-full border opacity-20"
        style={{
          borderColor: accentColor,
          animation: 'spin 4s linear infinite',
          borderStyle: 'dashed',
        }}
      />
      <div
        className="absolute w-64 h-64 rounded-full border opacity-10"
        style={{ borderColor: accentColor, animation: 'spin 2s linear infinite reverse' }}
      />

      {/* Logo */}
      <div
        className="relative flex flex-col items-center gap-4"
        style={{ opacity: phase >= 1 ? 1 : 0, transition: 'opacity 0.6s ease, transform 0.6s ease', transform: phase >= 1 ? 'scale(1)' : 'scale(0.8)' }}
      >
        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}44)`, border: `2px solid ${accentColor}66`, boxShadow: `0 0 40px ${accentColor}44` }}
        >
          🛡️
        </div>

        <div className="text-center">
          <h1
            className="text-4xl font-black tracking-tight"
            style={{ color: accentColor, opacity: phase >= 2 ? 1 : 0, transition: 'opacity 0.5s ease 0.2s', textShadow: `0 0 30px ${accentColor}88` }}
          >
            CrowdMind AI
          </h1>
          <p
            className="text-gray-400 text-sm mt-1 tracking-widest uppercase"
            style={{ opacity: phase >= 2 ? 1 : 0, transition: 'opacity 0.5s ease 0.4s' }}
          >
            Crowd Safety Intelligence
          </p>
        </div>
      </div>

      {/* Loading bar */}
      <div
        className="absolute bottom-16 w-48 h-1 rounded-full overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.1)', opacity: phase >= 2 ? 1 : 0, transition: 'opacity 0.3s' }}
      >
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: phase >= 3 ? '100%' : '60%', background: `linear-gradient(90deg, ${accentColor}, #3B82F6)` }}
        />
      </div>

      <p
        className="absolute bottom-10 text-xs text-gray-500"
        style={{ opacity: phase >= 3 ? 1 : 0, transition: 'opacity 0.3s' }}
      >
        Powered by Gemini AI
      </p>
    </div>
  )
}
