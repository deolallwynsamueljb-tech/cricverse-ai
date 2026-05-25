import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Bell, Moon, Sun, Zap } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useState } from 'react'

const ROUTE_TITLES: Record<string, { title: string; emoji: string }> = {
  '/app/dashboard': { title: 'Stadium Overview', emoji: '🏟️' },
  '/app/crowd-safety': { title: 'CrowdMind AI', emoji: '🧠' },
  '/app/war-room': { title: 'Ops War Room', emoji: '⚔️' },
  '/app/chat': { title: 'Safety AI Chat', emoji: '💬' },
  '/app/settings': { title: 'Settings', emoji: '⚙️' },
}

export default function Header() {
  const { toggleSidebar, toggleDark, isDark, accentColor, user, notifications, markAllRead } = useAppStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [showNotifs, setShowNotifs] = useState(false)
  const routeInfo = ROUTE_TITLES[location.pathname] ?? { title: 'CrowdMind AI', emoji: '🛡️' }
  const unread = notifications.filter(n => !n.read).length

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-4 h-14"
      style={{
        background: isDark ? 'rgba(5,10,20,0.9)' : 'rgba(240,244,248,0.9)',
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${accentColor}22`,
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl hover:bg-white/10 transition-colors"
          style={{ border: `1px solid ${accentColor}22` }}
        >
          <Menu size={18} style={{ color: accentColor }} />
        </button>
        <div>
          <h1 className="font-bold text-sm leading-tight" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>
            {routeInfo.emoji} {routeInfo.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* VIP badge */}
        {user?.isVip && (
          <span className="hidden sm:flex items-center gap-1 text-xs px-2 py-1 rounded-full font-bold" style={{ background: `${accentColor}22`, color: accentColor }}>
            <Zap size={10} />VIP
          </span>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifs(v => !v); markAllRead() }}
            className="relative p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <Bell size={18} className="text-gray-400" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold text-white" style={{ background: accentColor, fontSize: '9px' }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden" style={{ background: isDark ? '#0D1B2A' : '#fff', border: `1px solid ${accentColor}22` }}>
              <div className="p-3 border-b text-sm font-semibold" style={{ borderColor: `${accentColor}22`, color: accentColor }}>Notifications</div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500">No notifications yet</div>
                ) : notifications.slice(0, 10).map(n => (
                  <div key={n.id} className="p-3 border-b hover:bg-white/5 cursor-pointer" style={{ borderColor: `${accentColor}11` }}>
                    <div className="text-xs font-semibold" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{n.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{n.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dark mode toggle */}
        <button onClick={toggleDark} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
          {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-gray-600" />}
        </button>

        {/* User avatar */}
        {user && (
          <button onClick={() => navigate('/app/settings')} className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ml-1" style={{ background: `linear-gradient(135deg, ${accentColor}44, ${accentColor}22)`, border: `2px solid ${accentColor}66`, color: accentColor }}>
            {user.name.charAt(0).toUpperCase()}
          </button>
        )}
      </div>
    </header>
  )
}
