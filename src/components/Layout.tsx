import { Outlet } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import Header from './Header'
import Sidebar from './Sidebar'

export default function Layout() {
  const { isDark, customBg } = useAppStore()

  return (
    <div
      className="min-h-screen pitch-bg"
      style={{
        background: customBg
          ? `url(${customBg}) center/cover no-repeat fixed`
          : isDark ? 'linear-gradient(135deg, #020810 0%, #050A14 60%, #0A1628 100%)' : '#F0F4F8',
      }}
    >
      <Sidebar />
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
        <footer className="text-center py-4 text-xs text-gray-600 border-t border-white/5">
          <div className="flex flex-wrap justify-center gap-4 mb-1">
            {['About', 'Privacy Policy', 'Terms of Service', 'Contact Us', 'Help Center'].map(p => (
              <a key={p} href={`/${p.toLowerCase().replace(/ /g, '-').replace(/-of-|-/g, p === 'About' ? '' : '-')}`}
                className="hover:underline transition-colors"
                style={{ color: 'rgba(255,255,255,0.3)' }}
                target="_blank"
              >{p}</a>
            ))}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.2)' }}>CrowdMind AI © 2026 · GCP Build with AI: APL · Powered by Gemini 2.0 & Groq LLaMA 3.3</div>
        </footer>
      </div>
    </div>
  )
}
