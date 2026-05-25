import { NavLink, useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import {
  Activity, Swords, MessageSquare,
  Settings, LogOut, X, ShieldAlert
} from 'lucide-react'

const navItems = [
  { to: '/app/dashboard', icon: Activity, label: 'Stadium Overview', badge: '' },
  { to: '/app/crowd-safety', icon: ShieldAlert, label: 'CrowdMind AI', badge: '🧠' },
  { to: '/app/war-room', icon: Swords, label: 'Ops War Room', badge: 'AI' },
  { to: '/app/chat', icon: MessageSquare, label: 'Safety AI Chat' },
]

export default function Sidebar() {
  const { user, sidebarOpen, toggleSidebar, logout, accentColor, isDark } = useAppStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
    toggleSidebar()
  }

  return (
    <>
      {/* Backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={toggleSidebar} />
      )}

      {/* Sidebar panel */}
      <aside
        className="fixed left-0 top-0 h-full z-50 w-72 flex flex-col transition-transform duration-300"
        style={{
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          background: isDark ? 'rgba(5,10,20,0.97)' : 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(20px)',
          borderRight: `1px solid ${accentColor}22`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: `${accentColor}22` }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl" style={{ background: `${accentColor}22` }}>
              🛡️
            </div>
            <div>
              <div className="font-bold text-sm" style={{ color: accentColor }}>CrowdMind AI</div>
              <div className="text-xs text-gray-500">Crowd Safety Intelligence</div>
            </div>
          </div>
          <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        {/* User profile */}
        {user && (
          <div className="p-4 border-b" style={{ borderColor: `${accentColor}22` }}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold" style={{ background: `linear-gradient(135deg, ${accentColor}44, ${accentColor}22)`, border: `2px solid ${accentColor}66` }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>
                  {user.name}
                  {user.isVip && <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${accentColor}33`, color: accentColor }}>VIP</span>}
                </div>
                <div className="text-xs text-gray-500 truncate">{user.email}</div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-3 overflow-y-auto">
          <div className="text-xs text-gray-500 px-3 mb-2 uppercase tracking-wider">Navigation</div>
          {navItems.map(({ to, icon: Icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={toggleSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all text-sm font-medium group ${
                  isActive ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive ? { background: `linear-gradient(135deg, ${accentColor}33, ${accentColor}11)`, color: accentColor, borderLeft: `3px solid ${accentColor}` } : {}}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {badge && <span className="text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${accentColor}33`, color: accentColor }}>{badge}</span>}
            </NavLink>
          ))}

          <div className="text-xs text-gray-500 px-3 mb-2 mt-4 uppercase tracking-wider">More</div>
          <NavLink to="/app/settings" onClick={toggleSidebar}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all ${isActive ? '' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            style={({ isActive }) => isActive ? { background: `${accentColor}22`, color: accentColor } : {}}
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* Legal footer */}
        <div className="p-4 border-t" style={{ borderColor: `${accentColor}22` }}>
          <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-3">
            {['About', 'Privacy', 'Terms', 'Contact'].map(p => (
              <a key={p} href={`/${p.toLowerCase()}`} target="_blank" className="hover:underline" style={{ color: `${accentColor}99` }}>{p}</a>
            ))}
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors w-full px-2 py-1.5 rounded-lg hover:bg-red-500/10">
            <LogOut size={16} />
            Sign Out
          </button>
          <div className="text-xs text-gray-600 mt-2">CrowdMind AI © 2026 · GCP APL</div>
        </div>
      </aside>
    </>
  )
}
