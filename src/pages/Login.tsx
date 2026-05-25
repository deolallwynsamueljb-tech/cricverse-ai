import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Phone, Zap } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { IPL_TEAMS } from '../types'

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register' | 'otp'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', team: 'Chennai Super Kings' })
  const [showPass, setShowPass] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, accentColor, isDark } = useAppStore()
  const navigate = useNavigate()

  const f = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const handleLogin = () => {
    setError('')
    if (!form.email || !form.password) return setError('Please fill all fields')
    const stored = localStorage.getItem(`cv_user_${form.email}`)
    if (!stored) return setError('Account not found. Please register.')
    const user = JSON.parse(stored)
    if (user.password !== form.password) return setError('Wrong password')
    login({ ...user, password: undefined })
    navigate('/app/dashboard')
  }

  const handleRegister = () => {
    setError('')
    if (!form.name || !form.email || !form.password) return setError('Please fill all fields')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    const generated = Math.floor(100000 + Math.random() * 900000).toString()
    setOtp(generated)
    alert(`OTP sent to ${form.email}: ${generated}`)
    setMode('otp')
  }

  const handleOtp = () => {
    if (otpInput !== otp) return setError('Wrong OTP')
    const user = {
      id: Date.now().toString(),
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      level: 1,
      points: 100,
      streak: 0,
      predictions: 0,
      accuracy: 0,
      joinedAt: new Date().toISOString(),
      isVip: false,
      favTeam: form.team,
    }
    localStorage.setItem(`cv_user_${form.email}`, JSON.stringify(user))
    login({ ...user, password: undefined })
    navigate('/app/dashboard')
  }

  const handleGuest = () => {
    login({ id: 'guest', name: 'Demo Coordinator', email: 'demo@crowdmind.ai', level: 1, points: 0, streak: 0, predictions: 0, accuracy: 0, joinedAt: new Date().toISOString(), isVip: false, favTeam: '' })
    navigate('/app/dashboard')
  }

  const dark = isDark

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pitch-bg"
      style={{ background: dark ? 'linear-gradient(135deg, #020810, #050A14, #0A1628)' : '#F0F4F8' }}>
      <div className="w-full max-w-md animate-bounce-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3"
            style={{ background: `${accentColor}22`, border: `2px solid ${accentColor}44`, boxShadow: `0 0 30px ${accentColor}33` }}>
            🛡️
          </div>
          <h1 className="text-2xl font-black" style={{ color: accentColor }}>CrowdMind AI</h1>
          <p className="text-gray-500 text-sm mt-1">Stadium Crowd Safety Platform</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6 glass" style={{ border: `1px solid ${accentColor}22` }}>
          {/* Tabs */}
          <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: `${accentColor}11` }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError('') }}
                className="flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
                style={mode === m ? { background: accentColor, color: '#050A14' } : { color: dark ? '#9CA3AF' : '#6B7280' }}>
                {m}
              </button>
            ))}
          </div>

          {mode === 'otp' ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-400 text-center">Enter the 6-digit OTP sent to<br/><span style={{ color: accentColor }}>{form.email}</span></p>
              <div className="flex justify-center gap-2">
                {Array(6).fill(0).map((_, i) => (
                  <input key={i} maxLength={1} className="w-10 h-12 text-center text-lg font-bold rounded-xl border-2 transition-all"
                    style={{ background: `${accentColor}11`, border: `2px solid ${accentColor}44`, color: dark ? '#E8F4F8' : '#1A202C' }}
                    value={otpInput[i] || ''} onChange={e => {
                      const v = e.target.value.replace(/\D/, '')
                      const arr = otpInput.split('')
                      arr[i] = v
                      setOtpInput(arr.join('').slice(0, 6))
                      if (v && i < 5) document.querySelectorAll<HTMLInputElement>('.otp-input')[i + 1]?.focus()
                    }} />
                ))}
              </div>
              {error && <p className="text-red-400 text-sm text-center">{error}</p>}
              <button onClick={handleOtp} className="w-full py-3 rounded-xl font-bold text-sm transition-all btn-press"
                style={{ background: `linear-gradient(135deg, ${accentColor}, #3B82F6)`, color: '#050A14' }}>
                Verify & Create Account
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {mode === 'register' && (
                <>
                  <InputField icon={<User size={16}/>} placeholder="Full Name" value={form.name} onChange={v => f('name', v)} dark={dark} accent={accentColor} />
                  <InputField icon={<Phone size={16}/>} placeholder="Phone (optional)" value={form.phone} onChange={v => f('phone', v)} dark={dark} accent={accentColor} />
                  <div className="relative">
                    <select value={form.team} onChange={e => f('team', e.target.value)}
                      className="w-full pl-4 pr-4 py-3 rounded-xl text-sm font-medium appearance-none"
                      style={{ background: `${accentColor}11`, border: `1px solid ${accentColor}33`, color: dark ? '#E8F4F8' : '#1A202C' }}>
                      {IPL_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </>
              )}
              <InputField icon={<Mail size={16}/>} placeholder="Email address" type="email" value={form.email} onChange={v => f('email', v)} dark={dark} accent={accentColor} />
              <div className="relative">
                <InputField icon={<Lock size={16}/>} placeholder="Password" type={showPass ? 'text' : 'password'} value={form.password} onChange={v => f('password', v)} dark={dark} accent={accentColor} />
                <button onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button onClick={mode === 'login' ? handleLogin : handleRegister}
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all btn-press"
                style={{ background: `linear-gradient(135deg, ${accentColor}, #3B82F6)`, color: '#050A14' }}>
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </div>
          )}

          {mode !== 'otp' && (
            <button onClick={handleGuest} className="w-full mt-3 py-2.5 rounded-xl text-sm font-medium transition-all border hover:bg-white/5"
              style={{ borderColor: `${accentColor}33`, color: dark ? '#9CA3AF' : '#6B7280' }}>
              <Zap size={14} className="inline mr-1" />Continue as Guest
            </button>
          )}
        </div>

        {/* Footer links */}
        <div className="flex justify-center gap-4 mt-4 text-xs text-gray-600">
          <Link to="/about" className="hover:underline">About</Link>
          <Link to="/privacy" className="hover:underline">Privacy</Link>
          <Link to="/terms" className="hover:underline">Terms</Link>
          <Link to="/contact" className="hover:underline">Contact</Link>
        </div>
      </div>
    </div>
  )
}

function InputField({ icon, placeholder, type = 'text', value, onChange, dark, accent }: {
  icon: React.ReactNode; placeholder: string; type?: string; value: string; onChange: (v: string) => void; dark: boolean; accent: string
}) {
  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>
      <input type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all"
        style={{ background: `${accent}11`, border: `1px solid ${accent}33`, color: dark ? '#E8F4F8' : '#1A202C' }} />
    </div>
  )
}
