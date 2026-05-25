import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { getFantasyAdvice } from '../lib/gemini'
import { searchPlayer, type CricPlayer } from '../lib/cricapi'
import { Trophy, Search, X, Crown, Star, Loader } from 'lucide-react'
import { PLAYERS } from '../types'
import type { Player } from '../types'

export default function Fantasy() {
  const { fantasyTeam, toggleFantasyPlayer, setCaptain, setViceCaptain, clearFantasy, accentColor, isDark, addNotification } = useAppStore()
  const [aiAdvice, setAiAdvice] = useState('')
  const [loadingAdvice, setLoadingAdvice] = useState(false)
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<CricPlayer[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [filter, setFilter] = useState<'All' | 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper'>('All')

  const BUDGET = 100
  const spent = fantasyTeam.reduce((s, p) => s + p.price, 0)
  const remaining = BUDGET - spent

  const filtered = PLAYERS.filter(p =>
    (filter === 'All' || p.role === filter) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const getAdvice = async () => {
    if (fantasyTeam.length === 0) return alert('Add players to your team first!')
    setLoadingAdvice(true)
    try {
      const advice = await getFantasyAdvice(fantasyTeam.map(p => `${p.name}(${p.team})`), remaining)
      setAiAdvice(advice)
    } catch (e) {
      setAiAdvice('❌ ' + (e instanceof Error ? e.message : 'API error'))
    } finally {
      setLoadingAdvice(false)
    }
  }

  const handleSearchAPI = async () => {
    if (!search.trim()) return
    setSearchLoading(true)
    try {
      const results = await searchPlayer(search)
      setSearchResults(results.slice(0, 5))
    } catch {
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  const isSelected = (id: string) => fantasyTeam.some(p => p.id === id)
  const captain = fantasyTeam.find(p => p.isCaptain)
  const viceCaptain = fantasyTeam.find(p => p.isViceCaptain)

  const roleColors: Record<string, string> = {
    'Batsman': '#3B82F6', 'Bowler': '#EF4444', 'All-rounder': '#F97316', 'Wicket-keeper': '#8B5CF6'
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}0A)`, border: `1px solid ${accentColor}33` }}>
        <div className="absolute -right-2 -top-2 text-6xl opacity-10 select-none">🏆</div>
        <h2 className="text-lg font-black" style={{ color: accentColor }}>Fantasy XI Builder</h2>
        <p className="text-gray-400 text-xs mt-1">Pick 11 players · Budget ₹{BUDGET}Cr · Gemini AI advice</p>
        <div className="flex gap-3 mt-3">
          <div className="text-center px-3 py-1.5 rounded-xl" style={{ background: `${accentColor}22` }}>
            <div className="text-sm font-bold" style={{ color: accentColor }}>{fantasyTeam.length}/11</div>
            <div className="text-xs text-gray-500">Players</div>
          </div>
          <div className="text-center px-3 py-1.5 rounded-xl" style={{ background: remaining < 10 ? '#EF444422' : `${accentColor}22` }}>
            <div className="text-sm font-bold" style={{ color: remaining < 10 ? '#EF4444' : accentColor }}>₹{remaining}Cr</div>
            <div className="text-xs text-gray-500">Remaining</div>
          </div>
        </div>
      </div>

      {/* Selected team strip */}
      {fantasyTeam.length > 0 && (
        <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold" style={{ color: accentColor }}>Your XI</h3>
            <button onClick={clearFantasy} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
              <X size={12} />Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {fantasyTeam.map(p => (
              <div key={p.id} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs"
                style={{ background: `${roleColors[p.role]}22`, border: `1px solid ${roleColors[p.role]}44` }}>
                {p.isCaptain && <Crown size={10} style={{ color: '#FFB800' }} />}
                {p.isViceCaptain && <Star size={10} style={{ color: '#9CA3AF' }} />}
                <span style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{p.name}</span>
                <span style={{ color: roleColors[p.role] }}>₹{p.price}Cr</span>
                <button onClick={() => toggleFantasyPlayer(p)}><X size={10} className="text-gray-400" /></button>
              </div>
            ))}
          </div>

          {/* Captain / VC selection */}
          {fantasyTeam.length >= 2 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <div className="text-xs text-gray-500 mb-1.5 flex items-center gap-1"><Crown size={10} style={{ color: '#FFB800' }} />Captain (2x pts)</div>
                <select value={captain?.id ?? ''} onChange={e => setCaptain(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl appearance-none"
                  style={{ background: '#FFB80022', border: '1px solid #FFB80044', color: isDark ? '#E8F4F8' : '#1A202C' }}>
                  <option value="">Select Captain</option>
                  {fantasyTeam.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1.5 flex items-center gap-1"><Star size={10} style={{ color: '#9CA3AF' }} />Vice-Captain (1.5x)</div>
                <select value={viceCaptain?.id ?? ''} onChange={e => setViceCaptain(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl appearance-none"
                  style={{ background: `${accentColor}11`, border: `1px solid ${accentColor}33`, color: isDark ? '#E8F4F8' : '#1A202C' }}>
                  <option value="">Select Vice-Captain</option>
                  {fantasyTeam.filter(p => !p.isCaptain).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* AI Advice */}
          <button onClick={getAdvice} disabled={loadingAdvice}
            className="w-full mt-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 btn-press disabled:opacity-50"
            style={{ background: `linear-gradient(135deg, ${accentColor}, #3B82F6)`, color: '#050A14' }}>
            {loadingAdvice ? <><Loader size={14} className="animate-spin" />Analyzing your team...</> : '🤖 Get Gemini AI Advice'}
          </button>

          {aiAdvice && (
            <div className="mt-3 p-3 rounded-xl text-xs whitespace-pre-wrap leading-relaxed" style={{ background: `${accentColor}0D`, color: isDark ? '#D1E8F0' : '#2D3748', border: `1px solid ${accentColor}22` }}>
              {aiAdvice}
            </div>
          )}
        </div>
      )}

      {/* Search & Filter */}
      <div className="glass rounded-2xl p-4" style={{ border: `1px solid ${accentColor}22` }}>
        <div className="flex gap-2 mb-3">
          <div className="flex-1 flex items-center gap-2 px-3 rounded-xl" style={{ background: `${accentColor}0D`, border: `1px solid ${accentColor}22` }}>
            <Search size={14} style={{ color: accentColor }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search players..."
              className="flex-1 py-2.5 bg-transparent text-sm outline-none"
              style={{ color: isDark ? '#E8F4F8' : '#1A202C' }} />
          </div>
          <button onClick={handleSearchAPI} disabled={searchLoading}
            className="px-3 rounded-xl text-xs font-semibold btn-press"
            style={{ background: `${accentColor}22`, color: accentColor }}>
            {searchLoading ? <Loader size={14} className="animate-spin" /> : 'Live'}
          </button>
        </div>

        {/* Live search results from CricAPI */}
        {searchResults.length > 0 && (
          <div className="mb-3 p-2 rounded-xl" style={{ background: `${accentColor}08`, border: `1px solid ${accentColor}11` }}>
            <div className="text-xs text-gray-500 mb-2">Live results from CricAPI:</div>
            {searchResults.map(r => (
              <div key={r.id} className="text-xs py-1 px-2 rounded flex justify-between">
                <span style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{r.name}</span>
                <span className="text-gray-500">{r.country}</span>
              </div>
            ))}
          </div>
        )}

        {/* Role filter */}
        <div className="flex gap-2 flex-wrap mb-3">
          {(['All', 'Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'] as const).map(role => (
            <button key={role} onClick={() => setFilter(role)}
              className="text-xs px-3 py-1.5 rounded-full font-medium transition-all"
              style={filter === role ? { background: accentColor, color: '#050A14' } : { background: `${accentColor}11`, color: isDark ? '#9CA3AF' : '#6B7280' }}>
              {role}
            </button>
          ))}
        </div>

        {/* Player list */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filtered.map(p => {
            const selected = isSelected(p.id)
            const canAdd = !selected && fantasyTeam.length < 11 && remaining >= p.price
            return (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl transition-all"
                style={{ background: selected ? `${accentColor}1A` : `${accentColor}08`, border: `1px solid ${selected ? accentColor + '44' : accentColor + '11'}` }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold"
                    style={{ background: `${roleColors[p.role]}22`, color: roleColors[p.role] }}>
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold" style={{ color: isDark ? '#E8F4F8' : '#1A202C' }}>{p.name}</div>
                    <div className="text-xs text-gray-500">{p.team} · {p.role}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-bold" style={{ color: accentColor }}>₹{p.price}Cr</div>
                    <div className="text-xs text-gray-500">Form: {p.form}%</div>
                  </div>
                  <button onClick={() => toggleFantasyPlayer(p)} disabled={!canAdd && !selected}
                    className="w-7 h-7 rounded-xl flex items-center justify-center font-bold text-sm transition-all btn-press disabled:opacity-30"
                    style={{ background: selected ? '#EF444433' : `${accentColor}33`, color: selected ? '#EF4444' : accentColor }}>
                    {selected ? '−' : '+'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
