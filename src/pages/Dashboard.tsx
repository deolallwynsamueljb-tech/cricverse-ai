import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldAlert, Swords, MessageSquare, MapPin,
  AlertTriangle, RefreshCw, Radio,
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { generateDailyInsight } from '../lib/gemini'
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'

const GATE_DATA = [
  { gate: 'Gate A', section: 'North Stand (A1–A20)', occupancy: 72, walk: '3 min', parking: 'Lot P1' },
  { gate: 'Gate B', section: 'West Stand (B1–B30)', occupancy: 91, walk: '5 min', parking: 'Lot P2' },
  { gate: 'Gate C', section: 'South Stand (C1–C25)', occupancy: 45, walk: '4 min', parking: 'Lot P3' },
  { gate: 'Gate D', section: 'East Stand (D1–D20)', occupancy: 88, walk: '7 min', parking: 'Lot P4' },
  { gate: 'Gate E', section: 'VIP Entry (E1–E10)', occupancy: 33, walk: '2 min', parking: 'VIP Lot' },
  { gate: 'Gate F', section: 'Family Zone (F1–F15)', occupancy: 62, walk: '6 min', parking: 'Lot P5' },
]

const OPS_SYSTEMS = [
  { label: 'Surge Predictor', status: 'ACTIVE', icon: '🔮', color: '#6366F1' },
  { label: 'Panic Detection', status: 'ARMED', icon: '🧠', color: '#8B5CF6' },
  { label: 'Gate Monitoring', status: 'ONLINE', icon: '🚧', color: '#10B981' },
  { label: 'Emergency Protocol', status: 'LOADED', icon: '🚨', color: '#10B981' },
  { label: 'Rerouting Engine', status: 'STANDBY', icon: '🗺️', color: '#F97316' },
  { label: 'AI Agents (4/4)', status: 'READY', icon: '🤖', color: '#3B82F6' },
]

const EMERGENCY_LEVELS = [
  { level: 'GREEN', desc: 'Normal ops — monitor passively', color: '#10B981', action: 'No action required' },
  { level: 'YELLOW', desc: 'Elevated density — pre-alert staff', color: '#FBBF24', action: 'Open auxiliary lanes' },
  { level: 'ORANGE', desc: 'Surge risk — reroute fans now', color: '#F97316', action: 'PA announcement + app push' },
  { level: 'RED', desc: 'Critical — full emergency protocol', color: '#EF4444', action: 'Evacuate + call emergency services' },
]

export default function Dashboard() {
  const { user, accentColor, isDark } = useAppStore()
  const navigate = useNavigate()

  const [insight, setInsight] = useState('')
  const [insightLoading, setInsightLoading] = useState(false)
  const [densityData, setDensityData] = useState<{ time: string; density: number }[]>([])
  const [selectedSection, setSelectedSection] = useState('')
  const [gateRec, setGateRec] = useState<typeof GATE_DATA[0] | null>(null)

  useEffect(() => {
    buildChart()
    fetchInsight()
  }, [])

  const buildChart = () => {
    const times = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', 'Now']
    setDensityData(times.map((time, i) => ({
      time,
      density: Math.min(95, 28 + i * 10 + Math.floor(Math.random() * 12)),
    })))
  }

  const fetchInsight = async () => {
    setInsightLoading(true)
    try {
      setInsight(await generateDailyInsight())
    } catch {
      setInsight('Pre-position staff at Gate B 90 min before match start — surge velocity peaks at entry.')
    } finally {
      setInsightLoading(false)
    }
  }

  const findGate = () => {
    if (!selectedSection) return
    const match = GATE_DATA.find(g =>
      g.gate.toLowerCase().includes(selectedSection.toLowerCase()) ||
      g.section.toLowerCase().includes(selectedSection.toLowerCase())
    )
    if (match && match.occupancy < 80) {
      setGateRec(match)
    } else {
      setGateRec([...GATE_DATA].sort((a, b) => a.occupancy - b.occupancy)[0])
    }
  }

  const overallOcc = Math.round(GATE_DATA.reduce((s, g) => s + g.occupancy, 0) / GATE_DATA.length)
  const alertLevel = overallOcc > 85 ? 'ORANGE' : overallOcc > 70 ? 'YELLOW' : 'GREEN'
  const alertColor = alertLevel === 'ORANGE' ? '#F97316' : alertLevel === 'YELLOW' ? '#FBBF24' : '#10B981'

  const quickActions = [
    { label: 'CrowdMind AI', desc: '4-agent surge prediction', icon: ShieldAlert, path: '/app/crowd-safety', color: '#EF4444' },
    { label: 'Ops War Room', desc: 'AI tactical match ops', icon: Swords, path: '/app/war-room', color: '#8B5CF6' },
    { label: 'Safety AI Chat', desc: 'Stadium ops intelligence', icon: MessageSquare, path: '/app/chat', color: '#3B82F6' },
    { label: 'Gate Navigator', desc: 'Find safest entry gate', icon: MapPin, path: '#nav', color: '#10B981' },
  ]

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Alert Banner */}
      <div className="rounded-2xl p-5 relative overflow-hidden" style={{
        background: `linear-gradient(135deg, ${alertColor}22, ${alertColor}08)`,
        border: `1px solid ${alertColor}44`,
      }}>
        <div className="absolute -right-4 -top-4 text-8xl opacity-10 select-none">🛡️</div>
        <div className="flex items-start gap-3">
          <AlertTriangle size={26} style={{ color: alertColor, flexShrink: 0, marginTop: 2 }} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-black" style={{ color: alertColor }}>
                Stadium Safety: {alertLevel}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold animate-pulse"
                style={{ background: `${alertColor}33`, color: alertColor }}>
                LIVE
              </span>
            </div>
            <p className="text-gray-400 text-sm mt-0.5">
              Avg occupancy <strong style={{ color: alertColor }}>{overallOcc}%</strong> · Coordinator: <strong style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{user?.name?.split(' ')[0] ?? 'Guest'}</strong> · 6 gates monitored
            </p>
            <div className="mt-3 p-3 rounded-xl flex items-start gap-2 text-sm"
              style={{ background: `${alertColor}11`, color: isDark ? '#D1E8F0' : '#2D3748' }}>
              <span style={{ color: alertColor, fontWeight: 700, flexShrink: 0 }}>🤖 AI:</span>
              <span className="flex-1">
                {insightLoading ? 'Generating safety insight...' : insight}
              </span>
              <button onClick={fetchInsight} className="opacity-60 hover:opacity-100 flex-shrink-0 mt-0.5">
                <RefreshCw size={12} className={insightLoading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map(({ label, desc, icon: Icon, path, color }) => (
          <button key={label}
            onClick={() => path === '#nav'
              ? document.getElementById('gate-nav')?.scrollIntoView({ behavior: 'smooth' })
              : navigate(path)}
            className="p-4 rounded-2xl text-left transition-all hover:scale-105 btn-press relative"
            style={{ background: `${color}11`, border: `1px solid ${color}22` }}>
            <span className="absolute top-2 right-2 text-xs px-1.5 py-0.5 rounded-full font-bold"
              style={{ background: color, color: '#fff', fontSize: '9px' }}>AI</span>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}22` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div className="font-semibold text-sm" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{label}</div>
            <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Gate Occupancy */}
        <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2" style={{ color: accentColor }}>
            🚧 Live Gate Occupancy
          </h3>
          <div className="space-y-2.5">
            {GATE_DATA.map(g => {
              const c = g.occupancy > 85 ? '#EF4444' : g.occupancy > 70 ? '#F97316' : '#10B981'
              return (
                <div key={g.gate} className="flex items-center gap-3">
                  <div className="text-xs font-bold w-14 flex-shrink-0" style={{ color: isDark ? '#9CA3AF' : '#4A5568' }}>
                    {g.gate}
                  </div>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: `${c}22` }}>
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${g.occupancy}%`, background: c }} />
                  </div>
                  <div className="text-xs font-bold w-9 text-right" style={{ color: c }}>{g.occupancy}%</div>
                </div>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="p-2 rounded-xl text-center" style={{ background: `${alertColor}11` }}>
              <div className="text-sm font-bold" style={{ color: alertColor }}>{alertLevel}</div>
              <div className="text-xs text-gray-500">Alert Level</div>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: `${accentColor}11` }}>
              <div className="text-sm font-bold" style={{ color: accentColor }}>{overallOcc}%</div>
              <div className="text-xs text-gray-500">Avg Occupancy</div>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: '#10B98111' }}>
              <div className="text-sm font-bold text-green-400">4 / 4</div>
              <div className="text-xs text-gray-500">Agents Ready</div>
            </div>
          </div>
        </div>

        {/* Density Trend */}
        <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
          <h3 className="font-semibold text-sm mb-3" style={{ color: accentColor }}>
            📈 Crowd Density Trend (Today)
          </h3>
          {densityData.length > 0 && (
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={densityData}>
                <defs>
                  <linearGradient id="densGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="density" stroke="#EF4444"
                  fill="url(#densGrad)" strokeWidth={2} dot={false} />
                <Tooltip
                  contentStyle={{ background: '#0D1B2A', border: '1px solid #EF444444', borderRadius: 8, fontSize: 11 }}
                  formatter={(v: number) => [`${v}%`, 'Density']} />
              </AreaChart>
            </ResponsiveContainer>
          )}
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            {densityData.map(d => <span key={d.time}>{d.time}</span>)}
          </div>
          <div className="mt-3 p-2 rounded-xl text-xs" style={{ background: '#EF444411', color: '#EF4444' }}>
            ⚠️ Peak predicted 18:00–19:30 (match start). Run CrowdMind AI before entry opens.
          </div>
        </div>
      </div>

      {/* Gate Navigator */}
      <div id="gate-nav" className="glass rounded-2xl p-4" style={{ border: '1px solid #10B98133' }}>
        <h3 className="font-semibold text-sm mb-1 flex items-center gap-2" style={{ color: '#10B981' }}>
          <MapPin size={15} /> Stadium Gate Navigator
        </h3>
        <p className="text-xs text-gray-500 mb-3">
          Enter your seat section — AI finds the least-congested gate with parking & walking time.
        </p>
        <div className="flex gap-2">
          <input
            value={selectedSection}
            onChange={e => { setSelectedSection(e.target.value); setGateRec(null) }}
            onKeyDown={e => e.key === 'Enter' && findGate()}
            placeholder="e.g. North Stand, VIP, Gate B, Section A12..."
            className="flex-1 px-3 py-2.5 rounded-xl text-sm"
            style={{ background: '#10B98111', border: '1px solid #10B98133', color: isDark ? '#E8F4F8' : '#1A202C' }}
          />
          <button onClick={findGate} className="px-4 py-2.5 rounded-xl text-sm font-bold btn-press"
            style={{ background: '#10B981', color: '#050A14' }}>
            Find Gate
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {['North Stand', 'VIP', 'West Stand', 'South Stand', 'Family Zone'].map(s => (
            <button key={s}
              onClick={() => { setSelectedSection(s); setGateRec(null) }}
              className="text-xs px-2 py-1 rounded-lg transition-all hover:opacity-80"
              style={{ background: '#10B98111', color: '#10B981', border: '1px solid #10B98122' }}>
              {s}
            </button>
          ))}
        </div>
        {gateRec && (
          <div className="mt-3 p-4 rounded-xl animate-slide-up" style={{
            background: gateRec.occupancy > 80 ? '#F9731611' : '#10B98111',
            border: `1px solid ${gateRec.occupancy > 80 ? '#F97316' : '#10B981'}44`,
          }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">🚧</div>
              <div>
                <div className="font-black text-sm" style={{ color: gateRec.occupancy > 80 ? '#F97316' : '#10B981' }}>
                  Use {gateRec.gate}
                  {gateRec.occupancy > 80 && ' — Alt recommended (primary gate busy)'}
                </div>
                <div className="text-xs text-gray-400">{gateRec.section}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Walk Time', value: gateRec.walk },
                { label: 'Occupancy', value: `${gateRec.occupancy}%` },
                { label: 'Parking', value: gateRec.parking },
              ].map(s => (
                <div key={s.label} className="text-center p-2 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div className="text-sm font-bold" style={{ color: '#10B981' }}>{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Emergency Protocol Reference */}
      <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2" style={{ color: accentColor }}>
          <Radio size={15} /> Emergency Protocol Quick Reference
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {EMERGENCY_LEVELS.map(l => (
            <div key={l.level} className="p-3 rounded-xl"
              style={{ background: `${l.color}11`, border: `1px solid ${l.color}33` }}>
              <div className="text-xs font-black mb-1" style={{ color: l.color }}>● {l.level}</div>
              <div className="text-xs text-gray-400 mb-1.5 leading-relaxed">{l.desc}</div>
              <div className="text-xs font-semibold leading-relaxed" style={{ color: l.color }}>→ {l.action}</div>
            </div>
          ))}
        </div>
      </div>

      {/* System Status */}
      <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
        <h3 className="font-semibold text-sm mb-3" style={{ color: accentColor }}>
          ⚡ CrowdMind System Status
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {OPS_SYSTEMS.map(op => (
            <div key={op.label} className="p-3 rounded-xl flex items-center gap-3"
              style={{ background: `${op.color}08`, border: `1px solid ${op.color}22` }}>
              <div className="text-xl">{op.icon}</div>
              <div>
                <div className="text-xs font-semibold" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>
                  {op.label}
                </div>
                <div className="text-xs font-bold flex items-center gap-1" style={{ color: op.color }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse inline-block"
                    style={{ background: op.color }} />
                  {op.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
