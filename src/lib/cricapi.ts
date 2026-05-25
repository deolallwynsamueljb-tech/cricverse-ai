const BASE = 'https://api.cricapi.com/v1'

function key() {
  return import.meta.env.VITE_CRICAPI_KEY as string || ''
}

export async function getLiveMatches() {
  const r = await fetch(`${BASE}/currentMatches?apikey=${key()}&offset=0`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  if (d.status !== 'success') throw new Error(d.reason || 'CricAPI failed')
  return d.data as CricMatch[]
}

export async function getUpcomingMatches() {
  const r = await fetch(`${BASE}/matches?apikey=${key()}&offset=0`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  if (d.status !== 'success') throw new Error(d.reason || 'CricAPI failed')
  return (d.data as CricMatch[]).filter(m => m.matchStarted === false)
}

export async function getMatchById(id: string) {
  const r = await fetch(`${BASE}/match_info?apikey=${key()}&id=${id}`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  return d.data as CricMatchDetail
}

export async function searchPlayer(name: string) {
  const r = await fetch(`${BASE}/players?apikey=${key()}&offset=0&search=${encodeURIComponent(name)}`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  return d.data as CricPlayer[]
}

export async function getPlayerStats(id: string) {
  const r = await fetch(`${BASE}/players_info?apikey=${key()}&id=${id}`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  return d.data as CricPlayerStats
}

export async function getSeries() {
  const r = await fetch(`${BASE}/series?apikey=${key()}&offset=0`)
  if (!r.ok) throw new Error('CricAPI error')
  const d = await r.json()
  return d.data as CricSeries[]
}

export interface CricMatch {
  id: string
  name: string
  matchType: string
  status: string
  venue: string
  date: string
  dateTimeGMT: string
  teams: string[]
  teamInfo?: { name: string; shortname: string; img: string }[]
  score?: { r: number; w: number; o: number; inning: string }[]
  tossWinner?: string
  tossChoice?: string
  matchWinner?: string
  matchStarted: boolean
  matchEnded: boolean
}

export interface CricMatchDetail extends CricMatch {
  players?: Record<string, string[]>
  playerOne?: string
  playerTwo?: string
}

export interface CricPlayer {
  id: string
  name: string
  country: string
}

export interface CricPlayerStats {
  id: string
  name: string
  dateOfBirth: string
  role: string
  battingStyle: string
  bowlingStyle: string
  country: string
  playerImg: string
  stats?: { type: string; fn: string; batting: Record<string, string>; bowling: Record<string, string> }[]
}

export interface CricSeries {
  id: string
  name: string
  startDate: string
  endDate: string
  odi: number
  t20: number
  test: number
  matches: number
}
