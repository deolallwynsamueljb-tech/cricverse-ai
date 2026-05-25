export interface User {
  id: string
  name: string
  email: string
  phone?: string
  password?: string
  level: number
  points: number
  streak: number
  predictions: number
  accuracy: number
  joinedAt: string
  avatar?: string
  isVip: boolean
  favTeam: string
}

export interface AgentResponse {
  agentId: string
  agentName: string
  role: string
  icon: string
  color: string
  response: string
  confidence: number
  loading: boolean
  done: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface Player {
  id: string
  name: string
  team: string
  role: 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper'
  price: number
  form: number
  points: number
  selected?: boolean
  isCaptain?: boolean
  isViceCaptain?: boolean
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correct: number
  explanation: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

export interface Notification {
  id: string
  title: string
  message: string
  timestamp: string
  read: boolean
  type: 'match' | 'achievement' | 'system'
}

export const ACCENT_COLORS = [
  { name: 'Cricket Green', value: '#00E5A0', bg: '#003D28' },
  { name: 'IPL Blue', value: '#3B82F6', bg: '#1E3A5F' },
  { name: 'CSK Gold', value: '#FFB800', bg: '#3D2C00' },
  { name: 'RCB Red', value: '#EF4444', bg: '#3D0000' },
  { name: 'KKR Purple', value: '#8B5CF6', bg: '#2D1B5E' },
  { name: 'MI Blue', value: '#06B6D4', bg: '#003D4D' },
  { name: 'SRH Orange', value: '#F97316', bg: '#3D1A00' },
  { name: 'GT Teal', value: '#14B8A6', bg: '#003D38' },
]

export const IPL_TEAMS = [
  'Mumbai Indians', 'Chennai Super Kings', 'Royal Challengers Bengaluru',
  'Kolkata Knight Riders', 'Delhi Capitals', 'Punjab Kings',
  'Rajasthan Royals', 'Sunrisers Hyderabad', 'Lucknow Super Giants', 'Gujarat Titans'
]

export const PLAYERS: Player[] = [
  { id: '1', name: 'Virat Kohli', team: 'RCB', role: 'Batsman', price: 17, form: 92, points: 478 },
  { id: '2', name: 'Rohit Sharma', team: 'MI', role: 'Batsman', price: 16, form: 85, points: 412 },
  { id: '3', name: 'Jasprit Bumrah', team: 'MI', role: 'Bowler', price: 14, form: 96, points: 521 },
  { id: '4', name: 'Hardik Pandya', team: 'MI', role: 'All-rounder', price: 15, form: 78, points: 389 },
  { id: '5', name: 'Suryakumar Yadav', team: 'MI', role: 'Batsman', price: 13, form: 88, points: 445 },
  { id: '6', name: 'Rashid Khan', team: 'GT', role: 'Bowler', price: 15, form: 91, points: 498 },
  { id: '7', name: 'KL Rahul', team: 'LSG', role: 'Wicket-keeper', price: 14, form: 80, points: 398 },
  { id: '8', name: 'Shubman Gill', team: 'GT', role: 'Batsman', price: 13, form: 87, points: 431 },
  { id: '9', name: 'Andre Russell', team: 'KKR', role: 'All-rounder', price: 12, form: 82, points: 402 },
  { id: '10', name: 'Travis Head', team: 'SRH', role: 'Batsman', price: 14, form: 93, points: 467 },
  { id: '11', name: 'Heinrich Klaasen', team: 'SRH', role: 'Wicket-keeper', price: 12, form: 89, points: 443 },
  { id: '12', name: 'Rinku Singh', team: 'KKR', role: 'Batsman', price: 9, form: 76, points: 356 },
  { id: '13', name: 'Pat Cummins', team: 'SRH', role: 'Bowler', price: 11, form: 83, points: 378 },
  { id: '14', name: 'Tilak Varma', team: 'MI', role: 'Batsman', price: 8, form: 84, points: 367 },
  { id: '15', name: 'Yashasvi Jaiswal', team: 'RR', role: 'Batsman', price: 13, form: 90, points: 452 },
  { id: '16', name: 'Sanju Samson', team: 'RR', role: 'Wicket-keeper', price: 11, form: 77, points: 361 },
  { id: '17', name: 'Axar Patel', team: 'DC', role: 'All-rounder', price: 10, form: 81, points: 372 },
  { id: '18', name: 'Kuldeep Yadav', team: 'DC', role: 'Bowler', price: 9, form: 86, points: 395 },
]
