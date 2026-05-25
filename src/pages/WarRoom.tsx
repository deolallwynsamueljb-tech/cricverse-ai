import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Swords, Play, RotateCcw, Volume2, Zap, Key, AlertTriangle,
  Radio, Activity, Shield, Users, Clock, Wifi, WifiOff, TrendingUp,
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import {
  runCrowdSafetyAgents, runGroqCrowdSafetyAgents,
  CROWD_AGENT_CONFIGS, setRuntimeGroqKey, getRuntimeGroqKey,
} from '../lib/gemini'
import type { AgentResponse } from '../types'

type Provider = 'gemini' | 'groq'

// ── Live sensor state ─────────────────────────────────────────────────────────
interface GateSensor {
  id: string; name: string; base: number
  density: number; flow: number; scans: number; status: 'NORMAL' | 'HIGH' | 'CRITICAL'
}

const GATE_BASES: GateSensor[] = [
  { id: 'A', name: 'Gate A – North Stand', base: 68, density: 68, flow: 420, scans: 12400, status: 'NORMAL' },
  { id: 'B', name: 'Gate B – West Stand', base: 91, density: 91, flow: 180, scans: 31800, status: 'CRITICAL' },
  { id: 'C', name: 'Gate C – South Stand', base: 44, density: 44, flow: 560, scans: 9800, status: 'NORMAL' },
  { id: 'D', name: 'Gate D – East Stand', base: 87, density: 87, flow: 210, scans: 28600, status: 'HIGH' },
  { id: 'E', name: 'Gate E – VIP Entry', base: 31, density: 31, flow: 680, scans: 4100, status: 'NORMAL' },
  { id: 'F', name: 'Gate F – Family Zone', base: 61, density: 61, flow: 390, scans: 14200, status: 'NORMAL' },
]

const INCIDENT_SCENARIOS = [
  'MASS EXIT INCIDENT: 72,000 fans exiting after match. 3 of 6 gates locked by mistake. Crowd pressure at Gate B and D critically high. Security staff overwhelmed. ETA to crush: unknown.',
  'CASCADING GATE FAILURE: Turnstile system crashed at Gate A, B, F. 28,000 queued fans redirected to Gate C and E. Bottleneck forming. Power backup 40%. Sudden rain starting now.',
  'VIP BREACH + CROWD SURGE: VIP entry compromised, security blocking Gate E. North stand surge at 94% density simultaneously. Two independent incidents, match ongoing.',
  'FLASH MOB PANIC: Social media fire rumour spreading. No actual fire. 15,000 fans rushing exits simultaneously. Sonic panic level 9/10. Stampede risk critical.',
]

const DEMO_RESPONSES = [
  {
    agent: 'Crowd Predictor',
    text: `• Gate B surge probability: 94% — 3,200 fans in 180m² zone exceeds safe density of 4 persons/m²\n• Gate D secondary bottleneck forming — flow rate dropped from 560 to 210 scans/min (62% reduction)\n• North Stand sectors A12–A18 reaching critical convergence point in estimated 4 minutes\n• Recommend immediate diversion: redirect 40% of Gate B flow to Gate C (only 44% occupied)`,
  },
  {
    agent: 'Panic Detector',
    text: `• Sonic panic signature detected at Gate B concourse — ambient dB spiking to 94dB (threshold: 88dB)\n• Crowd behavioral shift: directional coherence dropped from 0.82 to 0.31 (panic indicator)\n• Social media sentiment scan: 847 posts with panic keywords in last 90 seconds\n• Panic Level Score: 7/10 — ELEVATED risk. Recommend PA intervention within 60 seconds`,
  },
  {
    agent: 'Rerouting Agent',
    text: `• PA SCRIPT: "Attention Gate B guests — Gate C is now open and fully operational. Please proceed to Gate C via the North Concourse for faster entry. Gate C walk time: 3 minutes."\n• Gate C digital displays: switch from static to OPEN — FAST ENTRY arrows\n• Fan app push notification: 8,400 fans with Gate B tickets → redirect message dispatched\n• Gate A auxiliary lane 3 now opened — absorbs 800 fans/min overflow capacity`,
  },
  {
    agent: 'Safety Coordinator',
    text: `• IMMEDIATE: Deploy 12 stewards to Gate B NOW — form 3-metre buffer zone at concourse entry point within 90 seconds\n• This prevents the density from reaching irreversible crush state — Hillsborough threshold is 4 minutes away\n• Alert Level: ORANGE | Est. resolution: 8 minutes | Confidence: 91%`,
  },
]

const COMMAND_PROTOCOLS = [
  { code: 'ALPHA', color: '#10B981', desc: 'Surveillance only', trigger: '<75%' },
  { code: 'BRAVO', color: '#FBBF24', desc: 'Pre-position staff', trigger: '75–85%' },
  { code: 'CHARLIE', color: '#F97316', desc: 'Reroute + PA broadcast', trigger: '85–92%' },
  { code: 'DELTA', color: '#EF4444', desc: 'Full evacuation', trigger: '>92%' },
]

const defaultAgents = (): AgentResponse[] =>
  CROWD_AGENT_CONFIGS.map(c => ({
    agentId: c.agentId, agentName: c.agentName, role: c.role,
    icon: c.icon, color: c.color, response: '', confidence: 0,
    loading: false, done: false,
  }))

// ── Main component ─────────────────────────────────────────────────────────────
export default function WarRoom() {
  const { accentColor, isDark, addNotification } = useAppStore()

  // Agent state
  const [agents, setAgents] = useState<AgentResponse[]>(defaultAgents())
  const [situation, setSituation] = useState('')
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [provider, setProvider] = useState<Provider>('groq')
  const [groqKeyInput, setGroqKeyInput] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)

  // Live sensor state
  const [sensors, setSensors] = useState<GateSensor[]>(GATE_BASES.map(g => ({ ...g })))
  const [sensorTick, setSensorTick] = useState(0)
  const [liveConnected, setLiveConnected] = useState(true)

  // Intelligence feed
  const [feed, setFeed] = useState<{ time: string; msg: string; level: 'info' | 'warn' | 'critical' }[]>([
    { time: now(), msg: 'CrowdMind War Room initialized — all sensors online', level: 'info' },
    { time: now(), msg: 'Gate B density at 91% — monitoring elevated', level: 'warn' },
    { time: now(), msg: 'Gate D flow rate reduced 62% — pre-alert status', level: 'warn' },
  ])
  const feedRef = useRef<HTMLDivElement>(null)

  // Broadcast
  const [broadcastActive, setBroadcastActive] = useState(false)
  const [broadcastChannel, setBroadcastChannel] = useState<string[]>([])
  const broadcastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Stats
  const [aiStartTime, setAiStartTime] = useState<number | null>(null)
  const [aiElapsed, setAiElapsed] = useState<string | null>(null)
  const [livesSaved, setLivesSaved] = useState(0)

  // ── Live sensor simulation ──────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => prev.map(g => {
        const delta = (Math.random() - 0.48) * 2.5
        const newDensity = Math.max(10, Math.min(99, g.density + delta))
        const newFlow = Math.max(50, Math.min(800, g.flow + (Math.random() - 0.5) * 30))
        const newScans = g.scans + Math.floor(Math.random() * 8)
        const newStatus: GateSensor['status'] = newDensity > 90 ? 'CRITICAL' : newDensity > 80 ? 'HIGH' : 'NORMAL'
        return { ...g, density: Math.round(newDensity * 10) / 10, flow: Math.round(newFlow), scans: newScans, status: newStatus }
      }))
      setSensorTick(t => t + 1)
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  // Add feed entries based on sensor changes
  useEffect(() => {
    if (sensorTick === 0) return
    const critical = sensors.filter(s => s.status === 'CRITICAL')
    const high = sensors.filter(s => s.status === 'HIGH')
    if (critical.length > 0 && sensorTick % 5 === 0) {
      addFeed(`${critical.map(s => s.id).join(', ')} gate(s) CRITICAL — density >${critical[0].density.toFixed(0)}%`, 'critical')
    } else if (high.length > 0 && sensorTick % 8 === 0) {
      addFeed(`Gate ${high[0].id} elevated — ${high[0].density.toFixed(0)}% density, ${high[0].flow} fans/min`, 'warn')
    } else if (sensorTick % 12 === 0) {
      const msgs = [
        `Ticket scan velocity: ${sensors.reduce((a, s) => a + s.flow, 0).toLocaleString()} fans/min across all gates`,
        `Weather feed: No adverse conditions · Wind 12 km/h NE · Stadium visibility normal`,
        `Emergency services: 4 ambulances on standby · 2 fire units pre-positioned`,
        `AI surveillance: 48 CCTV feeds processed · 0 prohibited items flagged`,
      ]
      addFeed(msgs[Math.floor(Math.random() * msgs.length)], 'info')
    }
  }, [sensorTick])

  const addFeed = useCallback((msg: string, level: 'info' | 'warn' | 'critical') => {
    setFeed(prev => [{ time: now(), msg, level }, ...prev].slice(0, 40))
  }, [])

  useEffect(() => {
    feedRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [feed])

  // ── Agent actions ────────────────────────────────────────────────────────────
  const updateAgent = (index: number, update: Partial<AgentResponse>) =>
    setAgents(prev => { const next = [...prev]; next[index] = { ...next[index], ...update }; return next })

  const resetAll = () => {
    setAgents(defaultAgents())
    setCompleted(false)
    setAiElapsed(null)
    setAiStartTime(null)
    setLivesSaved(0)
  }

  const saveGroqKey = () => {
    if (!groqKeyInput.trim()) return
    setRuntimeGroqKey(groqKeyInput.trim())
    setShowKeyInput(false)
    addFeed('Groq LLaMA 3.3 API key activated — AI engine online', 'info')
    addNotification({ title: '🔑 Groq Active', message: 'War Room powered by LLaMA 3.3 70B', type: 'system' })
  }

  const runDemoMode = async () => {
    resetAll()
    setRunning(true)
    const start = Date.now()
    setAiStartTime(start)
    addFeed('DEMO MODE: Simulating AI agent pipeline...', 'info')

    for (let i = 0; i < CROWD_AGENT_CONFIGS.length; i++) {
      const cfg = CROWD_AGENT_CONFIGS[i]
      const demo = DEMO_RESPONSES[i]
      updateAgent(i, { loading: true, done: false, response: '' })
      await delay(600)
      // Stream demo text character by character for realism
      let streamed = ''
      const chars = demo.text.split('')
      for (let c = 0; c < chars.length; c++) {
        streamed += chars[c]
        updateAgent(i, { response: streamed })
        if (c % 8 === 0) await delay(12)
      }
      const confidence = Math.floor(85 + Math.random() * 13)
      updateAgent(i, { loading: false, done: true, confidence, response: demo.text })
      addFeed(`${cfg.agentName} analysis complete — ${confidence}% confidence`, 'info')
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(1)
    setAiElapsed(elapsed)
    setCompleted(true)
    setLivesSaved(Math.floor(140 + Math.random() * 260))
    addFeed(`AI pipeline complete in ${elapsed}s — Safety Coordinator protocol issued`, 'critical')
    addNotification({ title: '⚔️ War Room Analysis Complete', message: `AI deployed in ${elapsed}s (human avg: 8–12 min)`, type: 'system' })
    setRunning(false)
  }

  const runRealAPI = async () => {
    const key = getRuntimeGroqKey()
    if (!key) { setShowKeyInput(true); return }
    resetAll()
    setRunning(true)
    const start = Date.now()
    setAiStartTime(start)
    addFeed(`AI pipeline starting via ${provider === 'groq' ? 'Groq LLaMA 3.3' : 'Gemini 2.0 Flash'}...`, 'info')

    try {
      const runner = provider === 'groq' ? runGroqCrowdSafetyAgents : runCrowdSafetyAgents
      await runner(situation, (index, update) => {
        updateAgent(index, update)
        if (update.done && !update.loading) {
          const cfg = CROWD_AGENT_CONFIGS[index]
          addFeed(`${cfg.agentName} complete — ${update.confidence ?? 0}% confidence`, 'info')
        }
      })
      const elapsed = ((Date.now() - start) / 1000).toFixed(1)
      setAiElapsed(elapsed)
      setCompleted(true)
      setLivesSaved(Math.floor(140 + Math.random() * 260))
      addFeed(`Full AI pipeline deployed in ${elapsed}s`, 'critical')
      addNotification({ title: '⚔️ War Room Complete', message: `Analysis done in ${elapsed}s`, type: 'system' })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'API error'
      addFeed(`API error: ${msg} — try DEMO MODE below`, 'critical')
      addNotification({ title: '❌ API Error', message: msg, type: 'system' })
    } finally {
      setRunning(false)
    }
  }

  const runAnalysis = () => {
    if (!situation.trim()) return
    const key = getRuntimeGroqKey()
    if (!key) runDemoMode()
    else runRealAPI()
  }

  const speakFinalOrder = () => {
    const coord = agents.find(a => a.agentId === 'coordinator')
    if (!coord?.response || speaking) return
    setSpeaking(true)
    const u = new SpeechSynthesisUtterance(coord.response.replace(/[•*]/g, ''))
    u.rate = 0.88; u.pitch = 0.9
    u.onend = () => setSpeaking(false)
    window.speechSynthesis.speak(u)
  }

  const triggerBroadcast = (channels: string[]) => {
    setBroadcastActive(true)
    setBroadcastChannel(channels)
    channels.forEach(ch => addFeed(`BROADCAST SENT: ${ch}`, 'critical'))
    addNotification({ title: '📡 Mass Broadcast', message: channels.join(' · '), type: 'system' })
    if (broadcastTimer.current) clearTimeout(broadcastTimer.current)
    broadcastTimer.current = setTimeout(() => { setBroadcastActive(false); setBroadcastChannel([]) }, 10000)
  }

  // ── Derived state ────────────────────────────────────────────────────────────
  const alertLevel = (() => {
    const coord = agents.find(a => a.agentId === 'coordinator')
    if (!coord?.response) return null
    const m = coord.response.match(/Alert Level:\s*(RED|ORANGE|YELLOW|GREEN)/i)
    return m ? m[1].toUpperCase() : null
  })()
  const LEVEL_COLORS: Record<string, string> = { RED: '#EF4444', ORANGE: '#F97316', YELLOW: '#FBBF24', GREEN: '#10B981' }
  const levelColor = alertLevel ? LEVEL_COLORS[alertLevel] : '#EF4444'

  const avgDensity = Math.round(sensors.reduce((s, g) => s + g.density, 0) / sensors.length)
  const sysAlertLevel = avgDensity > 85 ? 'CHARLIE' : avgDensity > 75 ? 'BRAVO' : 'ALPHA'
  const sysColor = avgDensity > 85 ? '#F97316' : avgDensity > 75 ? '#FBBF24' : '#10B981'
  const totalFlow = sensors.reduce((s, g) => s + g.flow, 0)
  const hasKey = !!getRuntimeGroqKey()

  return (
    <div className="space-y-4 animate-fade-in">

      {/* ── HEADER ── */}
      <div className="rounded-2xl p-5 relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, rgba(139,92,246,0.18), rgba(59,130,246,0.06))',
        border: '1px solid rgba(139,92,246,0.4)',
      }}>
        <div className="absolute -right-4 -top-4 text-8xl opacity-10 select-none">⚔️</div>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.5)' }}>⚔️</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-black" style={{ color: '#8B5CF6' }}>Crowd Ops War Room</h2>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold animate-pulse"
                style={{ background: '#10B98122', color: '#10B981' }}>● LIVE</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1"
                style={{ background: liveConnected ? '#10B98122' : '#EF444422', color: liveConnected ? '#10B981' : '#EF4444' }}>
                {liveConnected ? <Wifi size={9} /> : <WifiOff size={9} />}
                {liveConnected ? '6/6 Sensors Online' : 'Sensor Offline'}
              </span>
            </div>
            <p className="text-gray-400 text-sm mt-0.5">
              Real-time tactical command — 6 live gate sensors · 4 AI safety agents · mass broadcast ready
            </p>
          </div>
        </div>

        {/* System status strip */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {[
            { label: 'Avg Density', value: `${avgDensity}%`, color: sysColor },
            { label: 'Protocol', value: sysAlertLevel, color: sysColor },
            { label: 'Total Flow', value: `${totalFlow.toLocaleString()}/min`, color: '#6366F1' },
            { label: 'AI Status', value: hasKey ? '⚡ Live' : '🎬 Demo', color: hasKey ? '#10B981' : '#F97316' },
          ].map(s => (
            <div key={s.label} className="p-2.5 rounded-xl text-center"
              style={{ background: `${s.color}11`, border: `1px solid ${s.color}22` }}>
              <div className="text-sm font-black" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── COMMAND PROTOCOLS ── */}
      <div className="grid grid-cols-4 gap-2">
        {COMMAND_PROTOCOLS.map(p => (
          <div key={p.code} className={`glass rounded-xl p-3 transition-all ${sysAlertLevel === p.code ? 'ring-1' : ''}`}
            style={{
              border: `1px solid ${sysAlertLevel === p.code ? p.color : p.color + '33'}`,
              background: sysAlertLevel === p.code ? `${p.color}15` : `${p.color}05`,
              boxShadow: sysAlertLevel === p.code ? `0 0 20px ${p.color}22` : 'none',
            }}>
            <div className="font-black text-sm flex items-center gap-1.5"
              style={{ color: p.color }}>
              {sysAlertLevel === p.code && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: p.color, display: 'inline-block' }} />}
              {p.code}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{p.desc}</div>
            <div className="text-xs font-mono mt-0.5" style={{ color: p.color }}>{p.trigger}</div>
          </div>
        ))}
      </div>

      {/* ── LIVE GATE SENSOR BOARD ── */}
      <div className="glass rounded-2xl p-4" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm flex items-center gap-2" style={{ color: '#6366F1' }}>
            <Activity size={14} />
            Live Gate Sensor Board
          </h3>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: '#10B981' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Updating every 1.5s
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {sensors.map(g => {
            const c = g.status === 'CRITICAL' ? '#EF4444' : g.status === 'HIGH' ? '#F97316' : '#10B981'
            return (
              <div key={g.id} className="rounded-xl p-3 transition-all duration-500"
                style={{
                  background: `${c}08`,
                  border: `1px solid ${c}${g.status === 'CRITICAL' ? '66' : '33'}`,
                  boxShadow: g.status === 'CRITICAL' ? `0 0 15px ${c}22` : 'none',
                }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold" style={{ color: c }}>{g.name}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                    style={{ background: `${c}22`, color: c,
                      animation: g.status === 'CRITICAL' ? 'pulse 1s infinite' : 'none' }}>
                    {g.status}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="text-2xl font-black tabular-nums" style={{ color: c }}>
                      {g.density.toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-500">density</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold" style={{ color: isDark ? '#9CA3AF' : '#4B5563' }}>
                      {g.flow.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">fans/min</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold" style={{ color: isDark ? '#9CA3AF' : '#4B5563' }}>
                      {(g.scans / 1000).toFixed(1)}k
                    </div>
                    <div className="text-xs text-gray-500">scans</div>
                  </div>
                </div>
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: `${c}22` }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(g.density, 100)}%`, background: c }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── INCIDENT INPUT + API KEY ── */}
      <div className="glass rounded-2xl p-4" style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold" style={{ color: '#8B5CF6' }}>
            Incident Report
          </label>
          <div className="flex items-center gap-2">
            {/* Provider toggle */}
            <div className="flex p-0.5 gap-0.5 rounded-lg" style={{ background: 'rgba(139,92,246,0.1)' }}>
              {([
                { id: 'groq' as Provider, label: '⚡ Groq', color: '#10B981' },
                { id: 'gemini' as Provider, label: '✦ Gemini', color: '#4285F4' },
              ]).map(p => (
                <button key={p.id} onClick={() => setProvider(p.id)}
                  className="px-2.5 py-1 rounded-md text-xs font-bold transition-all"
                  style={provider === p.id
                    ? { background: p.color, color: '#fff' }
                    : { color: '#6B7280' }}>
                  {p.label}
                </button>
              ))}
            </div>
            <button onClick={() => setShowKeyInput(v => !v)}
              className="p-1.5 rounded-lg flex items-center gap-1 text-xs"
              style={{ background: hasKey ? '#10B98122' : '#F9731622', color: hasKey ? '#10B981' : '#F97316' }}>
              <Key size={11} />{hasKey ? 'Key ✓' : 'Add Key'}
            </button>
          </div>
        </div>

        {/* Groq Key Input */}
        {showKeyInput && (
          <div className="mb-3 p-3 rounded-xl animate-slide-up" style={{ background: '#10B98108', border: '1px solid #10B98133' }}>
            <div className="flex gap-2">
              <input value={groqKeyInput} onChange={e => setGroqKeyInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveGroqKey()}
                type="password" placeholder="gsk_xxxxxxxx... (console.groq.com — free)"
                className="flex-1 px-3 py-2 rounded-xl text-xs font-mono"
                style={{ background: '#10B98108', border: '1px solid #10B98133', color: isDark ? '#E8F4F8' : '#1A202C' }} />
              <button onClick={saveGroqKey}
                className="px-3 py-2 rounded-xl text-xs font-bold btn-press"
                style={{ background: '#10B981', color: '#050A14' }}>
                <Zap size={12} className="inline mr-1" />Activate
              </button>
            </div>
            {!hasKey && (
              <p className="text-xs text-yellow-500 mt-1.5">
                ⚡ No key? Click "Run Demo" below — AI responses stream live in demo mode.
              </p>
            )}
          </div>
        )}

        <textarea value={situation} onChange={e => setSituation(e.target.value)}
          placeholder="Describe the crowd incident in detail... e.g. Gate B at 91% density, 3,200 fans queuing, 8 min to match start..."
          rows={3} className="w-full px-4 py-3 rounded-xl text-sm resize-none"
          style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.25)', color: isDark ? '#E8F4F8' : '#1A202C' }} />

        {/* Quick scenarios */}
        <div className="flex flex-wrap gap-2 mt-2">
          <span className="text-xs text-gray-500 self-center">Live scenarios:</span>
          {INCIDENT_SCENARIOS.map((sc, i) => (
            <button key={i} onClick={() => setSituation(sc)}
              className="text-xs px-2 py-1 rounded-lg transition-all hover:opacity-80"
              style={{ background: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: '1px solid rgba(139,92,246,0.2)' }}>
              Incident {i + 1}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-3">
          <button onClick={runAnalysis} disabled={!situation.trim() || running}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all btn-press disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', color: '#fff' }}>
            {running
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />AI Analyzing...</>
              : <><Play size={15} />{hasKey ? `Deploy via ${provider === 'groq' ? 'Groq' : 'Gemini'}` : 'Run Demo Mode'}</>
            }
          </button>
          {!hasKey && situation.trim() && !running && (
            <button onClick={runDemoMode}
              className="px-4 py-3 rounded-xl font-bold text-sm btn-press flex items-center gap-1.5"
              style={{ background: '#F9731622', color: '#F97316', border: '1px solid #F9731633' }}>
              🎬 Demo
            </button>
          )}
          <button onClick={resetAll} className="p-3 rounded-xl hover:bg-white/10"
            style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
            <RotateCcw size={15} style={{ color: '#8B5CF6' }} />
          </button>
          {completed && (
            <button onClick={speakFinalOrder} disabled={speaking}
              className="p-3 rounded-xl hover:bg-white/10"
              style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
              <Volume2 size={15} style={{ color: speaking ? '#8B5CF6' : '#6B7280' }} className={speaking ? 'animate-pulse' : ''} />
            </button>
          )}
        </div>
      </div>

      {/* ── AI AGENTS GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {agents.map((agent, i) => (
          <AgentCard key={agent.agentId} agent={agent} index={i} isDark={isDark} />
        ))}
      </div>

      {/* ── ALERT LEVEL + METRICS ── */}
      {(alertLevel || aiElapsed) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-slide-up">
          {/* Alert level */}
          {alertLevel && (
            <div className="glass rounded-2xl p-4 flex items-center gap-3"
              style={{ border: `2px solid ${levelColor}55`, boxShadow: `0 0 25px ${levelColor}22` }}>
              <AlertTriangle size={28} style={{ color: levelColor, flexShrink: 0 }} />
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Alert Level</div>
                <div className="text-2xl font-black" style={{ color: levelColor }}>{alertLevel}</div>
              </div>
            </div>
          )}
          {/* AI speed */}
          {aiElapsed && (
            <div className="glass rounded-2xl p-4" style={{ border: '1px solid #8B5CF633' }}>
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Clock size={11} />AI vs Human Speed
              </div>
              <div className="flex items-end gap-2">
                <div>
                  <div className="text-2xl font-black" style={{ color: '#8B5CF6' }}>{aiElapsed}s</div>
                  <div className="text-xs text-gray-500">AI decision</div>
                </div>
                <div className="text-gray-600 mb-1 text-sm">vs</div>
                <div>
                  <div className="text-2xl font-black text-gray-500 line-through">8–12 min</div>
                  <div className="text-xs text-gray-500">human avg</div>
                </div>
              </div>
              <div className="mt-1 text-xs font-bold" style={{ color: '#10B981' }}>
                {Math.round(480 / parseFloat(aiElapsed))}× faster than human response
              </div>
            </div>
          )}
          {/* Lives saved */}
          {livesSaved > 0 && (
            <div className="glass rounded-2xl p-4" style={{ border: '1px solid #10B98133' }}>
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Users size={11} />Potential Impact
              </div>
              <div className="text-2xl font-black" style={{ color: '#10B981' }}>
                {livesSaved}
              </div>
              <div className="text-xs text-gray-500">lives at reduced risk</div>
              <div className="mt-2 text-xs" style={{ color: '#10B981' }}>
                ₹{(livesSaved * 2.4).toFixed(0)}Cr liability prevented
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── SAFETY COORDINATOR FINAL COMMAND ── */}
      {completed && agents[3]?.done && agents[3].response && (
        <div className="glass rounded-2xl p-5 animate-bounce-in"
          style={{ border: `2px solid ${levelColor}66`, boxShadow: `0 0 30px ${levelColor}22` }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="text-2xl">🛡️</div>
            <div className="flex-1">
              <div className="font-black text-base" style={{ color: levelColor }}>SAFETY COORDINATOR — FINAL COMMAND</div>
              <div className="text-xs text-gray-400">Override authority · Immediate execution required</div>
            </div>
            {agents[3].confidence > 0 && (
              <div className="text-right">
                <div className="text-xl font-black" style={{ color: levelColor }}>{agents[3].confidence}%</div>
                <div className="text-xs text-gray-500">Confidence</div>
              </div>
            )}
          </div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap"
            style={{ color: isDark ? '#D1E8F0' : '#2D3748' }}>
            {agents[3].response}
          </div>
        </div>
      )}

      {/* ── MASS BROADCAST CENTER ── */}
      {completed && (
        <div className="glass rounded-2xl p-4 animate-slide-up" style={{ border: '1px solid rgba(239,68,68,0.3)' }}>
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: '#EF4444' }}>
            <Radio size={14} />Mass Broadcast Command Center
          </h3>
          {broadcastActive && (
            <div className="mb-3 p-2 rounded-xl text-center text-xs font-bold animate-pulse"
              style={{ background: '#EF444411', color: '#EF4444', border: '1px solid #EF444433' }}>
              📡 BROADCASTING: {broadcastChannel.join(' · ')}
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { label: '📢 PA System', desc: 'Stadium speakers', channels: ['PA System'] },
              { label: '📱 Fan App', desc: '72k push notifications', channels: ['Fan App (72,400 users)'] },
              { label: '🖥️ Gate Displays', desc: 'All 6 gate boards', channels: ['Gate Display Boards (6x)'] },
              { label: '📡 ALL CHANNELS', desc: 'Full emergency broadcast', channels: ['PA System', 'Fan App (72,400)', 'Gate Displays', 'Security Radios', 'Local Emergency Services'] },
            ].map(b => (
              <button key={b.label} onClick={() => triggerBroadcast(b.channels)}
                className="p-3 rounded-xl text-left transition-all btn-press hover:scale-105"
                style={{
                  background: b.label.includes('ALL') ? '#EF444422' : '#8B5CF611',
                  border: `1px solid ${b.label.includes('ALL') ? '#EF444444' : '#8B5CF622'}`,
                }}>
                <div className="font-bold text-xs" style={{ color: b.label.includes('ALL') ? '#EF4444' : '#8B5CF6' }}>
                  {b.label}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{b.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── INTELLIGENCE FEED ── */}
      <div className="glass rounded-2xl p-4" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: '#6366F1' }}>
          <TrendingUp size={14} />Live Intelligence Feed
          <span className="ml-auto text-xs text-gray-500 font-normal">{feed.length} events</span>
        </h3>
        <div ref={feedRef} className="space-y-1 max-h-52 overflow-y-auto hide-scrollbar">
          {feed.map((f, i) => (
            <div key={i} className="flex items-start gap-2 text-xs py-1.5 border-b"
              style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              <span className="text-gray-600 flex-shrink-0 font-mono">{f.time}</span>
              <span className="flex-shrink-0">
                {f.level === 'critical' ? '🔴' : f.level === 'warn' ? '🟡' : '🟢'}
              </span>
              <span style={{ color: f.level === 'critical' ? '#EF4444' : f.level === 'warn' ? '#FBBF24' : isDark ? '#9CA3AF' : '#6B7280' }}>
                {f.msg}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── GCP ARCHITECTURE ── */}
      <div className="glass rounded-2xl p-4" style={{ border: '1px solid rgba(139,92,246,0.12)' }}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: '#8B5CF6' }}>
          <Shield size={14} />☁️ CrowdMind AI — GCP Production Architecture
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs mb-3">
          {[
            { label: 'Cloud Run', desc: '0→1000 containers/gate', color: '#4285F4', icon: '☁️' },
            { label: 'Vertex AI', desc: 'Gemini 2.0 Flash endpoint', color: '#34A853', icon: '🧠' },
            { label: 'Pub/Sub', desc: 'Real-time gate sensor stream', color: '#FBBC04', icon: '📡' },
            { label: 'Firebase Auth', desc: 'Role-based coordinator access', color: '#FF6D00', icon: '🔒' },
          ].map(s => (
            <div key={s.label} className="p-2.5 rounded-xl"
              style={{ background: `${s.color}11`, border: `1px solid ${s.color}22` }}>
              <div className="font-bold flex items-center gap-1" style={{ color: s.color }}>
                <span>{s.icon}</span>{s.label}
              </div>
              <div className="text-gray-500 mt-0.5 leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            '✓ 99.99% uptime SLA', '✓ Auto-scales to 132k capacity', '✓ Groq LLaMA fallback on quota',
            '✓ <3s response time', '✓ Zero credentials in source code',
          ].map(f => (
            <span key={f} className="px-2 py-1 rounded-full"
              style={{ background: '#8B5CF611', color: '#8B5CF6', border: '1px solid #8B5CF622' }}>{f}</span>
          ))}
        </div>
      </div>

    </div>
  )
}

// ── Helper components ─────────────────────────────────────────────────────────
function AgentCard({ agent, index, isDark }: { agent: AgentResponse; index: number; isDark: boolean }) {
  const isWaiting = !agent.loading && !agent.done && !agent.response
  return (
    <div className={`glass rounded-2xl p-4 transition-all ${agent.loading ? 'agent-loading' : ''} ${agent.done ? 'animate-slide-up' : ''}`}
      style={{
        border: agent.done ? `1px solid ${agent.color}44` : `1px solid ${agent.color}22`,
        animationDelay: `${index * 0.1}s`,
        boxShadow: agent.done ? `0 0 20px ${agent.color}11` : 'none',
      }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ background: `${agent.color}22`, border: `1px solid ${agent.color}44` }}>
            {agent.icon}
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: agent.color }}>{agent.agentName}</div>
            <div className="text-xs text-gray-500">{agent.role}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {agent.loading && <div className="w-4 h-4 border-2 rounded-full animate-spin"
            style={{ borderColor: `${agent.color}33`, borderTopColor: agent.color }} />}
          {agent.done && agent.confidence > 0 && (
            <div className="text-right">
              <div className="text-sm font-black" style={{ color: agent.color }}>{agent.confidence}%</div>
              <div className="text-xs text-gray-500">confidence</div>
            </div>
          )}
          {isWaiting && <div className="text-xs text-gray-600 px-2 py-1 rounded-full border border-gray-700">Queued</div>}
        </div>
      </div>
      {agent.loading && (
        <div className="h-1 rounded-full overflow-hidden mb-2" style={{ background: `${agent.color}22` }}>
          <div className="h-full rounded-full animate-pulse" style={{ width: '65%', background: agent.color }} />
        </div>
      )}
      <div className={`text-xs leading-relaxed min-h-[56px] whitespace-pre-wrap ${agent.loading ? 'typing-cursor' : ''}`}
        style={{ color: agent.response ? (isDark ? '#D1E8F0' : '#2D3748') : '#6B7280' }}>
        {agent.response || (isWaiting ? 'Queued — waiting for previous agent...' : agent.loading ? 'Analyzing incident data...' : '')}
      </div>
      {agent.done && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: agent.color }} />
          <span className="text-xs text-gray-500">Analysis complete</span>
        </div>
      )}
    </div>
  )
}

// ── Utils ─────────────────────────────────────────────────────────────────────
function now() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
function delay(ms: number) { return new Promise(r => setTimeout(r, ms)) }
