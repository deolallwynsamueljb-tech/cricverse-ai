import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Moon, Sun, Image, Star, LogOut, Bell, Shield, Info } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { ACCENT_COLORS, IPL_TEAMS } from '../types'

export default function Settings() {
  const { user, isDark, toggleDark, accentColor, accentBg, setAccent, setCustomBg, customBg, logout, addNotification } = useAppStore()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [saved, setSaved] = useState(false)
  const [notifEnabled, setNotifEnabled] = useState(Notification.permission === 'granted')

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setCustomBg(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleLogout = () => { logout(); navigate('/login') }

  const requestNotifs = async () => {
    const perm = await Notification.requestPermission()
    setNotifEnabled(perm === 'granted')
    if (perm === 'granted') {
      addNotification({ title: '🔔 Notifications Enabled', message: 'You will receive match alerts and updates.', type: 'system' })
      new Notification('CrowdMind AI', { body: 'Notifications are now enabled! 🛡️', icon: '/favicon.ico' })
    }
  }

  const handleSave = () => {
    setSaved(true)
    addNotification({ title: '✅ Settings Saved', message: 'Your preferences have been updated.', type: 'system' })
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-2xl mx-auto">
      {/* Profile */}
      <div className="glass rounded-2xl p-5" style={{ border: `1px solid ${accentColor}22` }}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black"
            style={{ background: `linear-gradient(135deg, ${accentColor}44, ${accentColor}22)`, border: `2px solid ${accentColor}66`, color: accentColor }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-base" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{user?.name}</div>
            <div className="text-sm text-gray-400">{user?.email}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${accentColor}22`, color: accentColor }}>Level {user?.level}</span>
              {user?.isVip && <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: '#FFB80022', color: '#FFB800' }}>⭐ VIP</span>}
              <span className="text-xs text-gray-500">{user?.favTeam}</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: `${accentColor}22`, color: accentColor }}>
            Safety Coordinator
          </span>
          <span className="text-xs text-gray-500">CrowdMind AI Platform</span>
        </div>
      </div>

      {/* Appearance */}
      <div className="glass rounded-2xl p-5" style={{ border: `1px solid ${accentColor}22` }}>
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: accentColor }}>
          🎨 Appearance
        </h3>

        {/* Dark/Light mode */}
        <div className="flex items-center justify-between mb-4 p-3 rounded-xl" style={{ background: `${accentColor}08` }}>
          <div className="flex items-center gap-3">
            {isDark ? <Moon size={18} style={{ color: accentColor }} /> : <Sun size={18} style={{ color: '#FFB800' }} />}
            <div>
              <div className="text-sm font-medium" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{isDark ? 'Dark Mode' : 'Light Mode'}</div>
              <div className="text-xs text-gray-500">Change display theme</div>
            </div>
          </div>
          <button onClick={toggleDark} className="relative w-12 h-6 rounded-full transition-all"
            style={{ background: isDark ? accentColor : '#D1D5DB' }}>
            <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all"
              style={{ left: isDark ? 'calc(100% - 1.4rem)' : '0.125rem' }} />
          </button>
        </div>

        {/* Accent colors */}
        <div className="mb-4">
          <div className="text-xs text-gray-500 mb-2">Accent Color (8 themes)</div>
          <div className="grid grid-cols-4 gap-2">
            {ACCENT_COLORS.map(c => (
              <button key={c.value} onClick={() => setAccent(c.value, c.bg)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all btn-press"
                style={{ background: c.value + '22', border: accentColor === c.value ? `2px solid ${c.value}` : '2px solid transparent' }}>
                <div className="w-6 h-6 rounded-full" style={{ background: c.value }} />
                <span className="text-xs" style={{ color: isDark ? '#9CA3AF' : '#6B7280', fontSize: '10px' }}>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom background */}
        <div className="p-3 rounded-xl" style={{ background: `${accentColor}08` }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image size={16} style={{ color: accentColor }} />
              <div>
                <div className="text-sm font-medium" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>Custom Background</div>
                <div className="text-xs text-gray-500">Upload your own photo (PNG, JPG)</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => fileRef.current?.click()}
                className="text-xs px-3 py-1.5 rounded-lg font-medium btn-press"
                style={{ background: `${accentColor}22`, color: accentColor }}>
                Upload
              </button>
              {customBg && (
                <button onClick={() => setCustomBg(null)} className="text-xs px-3 py-1.5 rounded-lg font-medium text-red-400 hover:bg-red-400/10">
                  Remove
                </button>
              )}
            </div>
          </div>
          {customBg && (
            <div className="mt-2 h-16 rounded-lg overflow-hidden">
              <img src={customBg} alt="bg" className="w-full h-full object-cover" />
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
        </div>
      </div>

      {/* Notifications */}
      <div className="glass rounded-2xl p-5" style={{ border: `1px solid ${accentColor}22` }}>
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: accentColor }}>
          <Bell size={16} />Notifications
        </h3>
        <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: `${accentColor}08` }}>
          <div>
            <div className="text-sm font-medium" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>Push Notifications</div>
            <div className="text-xs text-gray-500">Match alerts, predictions, achievements</div>
          </div>
          <button onClick={notifEnabled ? undefined : requestNotifs}
            className="text-xs px-3 py-1.5 rounded-lg font-medium"
            style={{ background: notifEnabled ? '#10B98122' : `${accentColor}22`, color: notifEnabled ? '#10B981' : accentColor }}>
            {notifEnabled ? '✅ Enabled' : 'Enable'}
          </button>
        </div>
      </div>

      {/* Account */}
      <div className="glass rounded-2xl p-5" style={{ border: `1px solid ${accentColor}22` }}>
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: accentColor }}>
          <Shield size={16} />Account
        </h3>
        <div className="space-y-2">
          {[
            { label: 'About CrowdMind AI', icon: Info, href: '/about' },
            { label: 'Privacy Policy', icon: Shield, href: '/privacy' },
            { label: 'Terms of Service', icon: Shield, href: '/terms' },
          ].map(({ label, icon: Icon, href }) => (
            <a key={href} href={href} target="_blank"
              className="flex items-center justify-between p-3 rounded-xl transition-all hover:bg-white/5"
              style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}>
              <div className="flex items-center gap-2 text-sm"><Icon size={15} />{label}</div>
              <span className="text-xs">→</span>
            </a>
          ))}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 p-3 rounded-xl text-sm text-red-400 hover:bg-red-400/10 transition-all mt-2">
            <LogOut size={15} />Sign Out
          </button>
        </div>
      </div>

      {/* Rate app */}
      <div className="glass rounded-2xl p-4 text-center" style={{ border: `1px solid ${accentColor}22` }}>
        <div className="text-2xl mb-2">⭐</div>
        <div className="text-sm font-semibold mb-1" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>Rate CrowdMind AI</div>
        <div className="flex justify-center gap-2 mb-3">
          {[1,2,3,4,5].map(s => (
            <button key={s} onClick={() => { addNotification({ title: '⭐ Thanks for rating!', message: `You rated us ${s}/5 stars.`, type: 'system' }); alert('Thank you for your feedback!') }}
              className="text-2xl transition-all hover:scale-125">⭐</button>
          ))}
        </div>
        <p className="text-xs text-gray-500">App v1.0.0 · Built with Gemini AI & CricAPI</p>
      </div>

      <button onClick={handleSave}
        className="w-full py-3 rounded-2xl font-bold text-sm btn-press"
        style={{ background: saved ? '#10B981' : `linear-gradient(135deg, ${accentColor}, #3B82F6)`, color: '#050A14' }}>
        {saved ? '✅ Saved!' : 'Save Settings'}
      </button>
    </div>
  )
}
