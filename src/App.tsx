import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import LaunchAnimation from './components/LaunchAnimation'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import WarRoom from './pages/WarRoom'
import AIChat from './pages/AIChat'
import Settings from './pages/Settings'
import Legal from './pages/Legal'
import CrowdSafety from './pages/CrowdSafety'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAppStore(s => s.isLoggedIn)
  return isLoggedIn ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const [launching, setLaunching] = useState(true)
  const { isDark, accentColor, accentBg } = useAppStore()

  useEffect(() => {
    const timer = setTimeout(() => setLaunching(false), 3200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accentColor)
    document.documentElement.style.setProperty('--accent-bg', accentBg)
    document.documentElement.style.setProperty('--accent-glow', accentColor + '4D')
    if (!isDark) document.documentElement.classList.add('light')
    else document.documentElement.classList.remove('light')
  }, [isDark, accentColor, accentBg])

  if (launching) return <LaunchAnimation />

  return (
    <div className={isDark ? 'dark' : ''} style={{ minHeight: '100vh', background: isDark ? '#050A14' : '#F0F4F8' }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/terms" element={<Legal page="terms" />} />
          <Route path="/privacy" element={<Legal page="privacy" />} />
          <Route path="/about" element={<Legal page="about" />} />
          <Route path="/contact" element={<Legal page="contact" />} />
          <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="war-room" element={<WarRoom />} />
            <Route path="crowd-safety" element={<CrowdSafety />} />
            <Route path="chat" element={<AIChat />} />
            <Route path="fantasy" element={<Navigate to="/app/crowd-safety" replace />} />
            <Route path="quiz" element={<Navigate to="/app/crowd-safety" replace />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}
