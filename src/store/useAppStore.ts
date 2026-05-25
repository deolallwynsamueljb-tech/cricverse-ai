import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, AgentResponse, ChatMessage, Player, Notification } from '../types'
import { AGENT_CONFIGS } from '../lib/gemini'

const defaultAgents = (): AgentResponse[] =>
  AGENT_CONFIGS.map(c => ({
    agentId: c.agentId,
    agentName: c.agentName,
    role: c.role,
    icon: c.icon,
    color: c.color,
    response: '',
    confidence: 0,
    loading: false,
    done: false,
  }))

interface AppState {
  user: User | null
  isLoggedIn: boolean
  isDark: boolean
  accentColor: string
  accentBg: string
  customBg: string | null
  sidebarOpen: boolean
  agents: AgentResponse[]
  warRoomRunning: boolean
  chatHistory: ChatMessage[]
  geminiHistory: { role: 'user' | 'model'; parts: { text: string }[] }[]
  fantasyTeam: Player[]
  notifications: Notification[]
  quizScore: number
  quizStreak: number
  login: (user: User) => void
  logout: () => void
  toggleDark: () => void
  setAccent: (color: string, bg: string) => void
  setCustomBg: (bg: string | null) => void
  toggleSidebar: () => void
  setAgents: (agents: AgentResponse[]) => void
  updateAgent: (index: number, update: Partial<AgentResponse>) => void
  setWarRoomRunning: (v: boolean) => void
  addChatMessage: (msg: ChatMessage) => void
  clearChat: () => void
  toggleFantasyPlayer: (player: Player) => void
  setCaptain: (playerId: string) => void
  setViceCaptain: (playerId: string) => void
  clearFantasy: () => void
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void
  markAllRead: () => void
  incrementQuizScore: () => void
  incrementStreak: () => void
  resetStreak: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      isLoggedIn: false,
      isDark: true,
      accentColor: '#00E5A0',
      accentBg: '#003D28',
      customBg: null,
      sidebarOpen: false,
      agents: defaultAgents(),
      warRoomRunning: false,
      chatHistory: [],
      geminiHistory: [],
      fantasyTeam: [],
      notifications: [],
      quizScore: 0,
      quizStreak: 0,

      login: (user) => set({ user, isLoggedIn: true }),
      logout: () => set({ user: null, isLoggedIn: false, chatHistory: [], geminiHistory: [], fantasyTeam: [] }),
      toggleDark: () => set(s => ({ isDark: !s.isDark })),
      setAccent: (color, bg) => set({ accentColor: color, accentBg: bg }),
      setCustomBg: (bg) => set({ customBg: bg }),
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      setAgents: (agents) => set({ agents }),
      updateAgent: (index, update) =>
        set(s => {
          const agents = [...s.agents]
          agents[index] = { ...agents[index], ...update }
          return { agents }
        }),
      setWarRoomRunning: (v) => set({ warRoomRunning: v }),
      addChatMessage: (msg) =>
        set(s => ({
          chatHistory: [...s.chatHistory, msg],
          geminiHistory:
            msg.role === 'user'
              ? [...s.geminiHistory, { role: 'user', parts: [{ text: msg.content }] }]
              : [...s.geminiHistory, { role: 'model', parts: [{ text: msg.content }] }],
        })),
      clearChat: () => set({ chatHistory: [], geminiHistory: [] }),
      toggleFantasyPlayer: (player) =>
        set(s => {
          const exists = s.fantasyTeam.find(p => p.id === player.id)
          if (exists) return { fantasyTeam: s.fantasyTeam.filter(p => p.id !== player.id) }
          if (s.fantasyTeam.length >= 11) return s
          return { fantasyTeam: [...s.fantasyTeam, player] }
        }),
      setCaptain: (id) =>
        set(s => ({ fantasyTeam: s.fantasyTeam.map(p => ({ ...p, isCaptain: p.id === id, isViceCaptain: p.isViceCaptain && p.id !== id })) })),
      setViceCaptain: (id) =>
        set(s => ({ fantasyTeam: s.fantasyTeam.map(p => ({ ...p, isViceCaptain: p.id === id, isCaptain: p.isCaptain && p.id !== id })) })),
      clearFantasy: () => set({ fantasyTeam: [] }),
      addNotification: (n) =>
        set(s => ({
          notifications: [
            { ...n, id: Date.now().toString(), timestamp: new Date().toISOString(), read: false },
            ...s.notifications,
          ].slice(0, 50),
        })),
      markAllRead: () => set(s => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),
      incrementQuizScore: () => set(s => ({ quizScore: s.quizScore + 10, user: s.user ? { ...s.user, points: s.user.points + 10 } : null })),
      incrementStreak: () => set(s => ({ quizStreak: s.quizStreak + 1 })),
      resetStreak: () => set({ quizStreak: 0 }),
    }),
    {
      name: 'cricverse-store',
      partialize: (s) => ({
        user: s.user,
        isLoggedIn: s.isLoggedIn,
        isDark: s.isDark,
        accentColor: s.accentColor,
        accentBg: s.accentBg,
        customBg: s.customBg,
        chatHistory: s.chatHistory,
        geminiHistory: s.geminiHistory,
        notifications: s.notifications,
        quizScore: s.quizScore,
      }),
    }
  )
)
