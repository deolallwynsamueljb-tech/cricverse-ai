import { useState, useRef, useEffect } from 'react'
import { Send, Mic, RotateCcw, Volume2, Bot, User, Zap, Key, Activity } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { chatWithGemini, chatWithGroq, setRuntimeGroqKey, getRuntimeGroqKey } from '../lib/gemini'
import type { ChatMessage } from '../types'

const SUGGESTIONS = [
  'How do I handle a crowd surge at Gate B with 90% density?',
  'What is the safest evacuation sequence for 50,000 fans?',
  'When should I activate the emergency gate during IPL?',
  'Explain the difference between crowd surge and stampede',
  'How does sonic panic detection work in a stadium?',
  'What PA protocol works best during a crowd emergency?',
  'Gate C is at 88% — what actions do I take now?',
  'How to coordinate 4 gates closing simultaneously?',
]

export default function AIChat() {
  const { chatHistory, geminiHistory, addChatMessage, clearChat, accentColor, isDark } = useAppStore()
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [currentStream, setCurrentStream] = useState('')
  const [listening, setListening] = useState(false)
  const [groqKeyInput, setGroqKeyInput] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [activeProvider, setActiveProvider] = useState<'gemini' | 'groq' | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, currentStream])

  const saveKey = () => {
    if (!groqKeyInput.trim()) return
    setRuntimeGroqKey(groqKeyInput.trim())
    setShowKeyInput(false)
    addChatMessage({
      id: Date.now().toString(), role: 'assistant',
      content: '🔑 Groq API key activated! I\'m now powered by LLaMA 3.3 70B — ask me anything about crowd safety.',
      timestamp: new Date().toISOString(),
    })
  }

  const send = async (text?: string) => {
    const msg = (text ?? input).trim()
    if (!msg || streaming) return
    setInput('')
    setCurrentStream('')

    const userMsg: ChatMessage = {
      id: Date.now().toString(), role: 'user',
      content: msg, timestamp: new Date().toISOString(),
    }
    addChatMessage(userMsg)
    setStreaming(true)

    try {
      const groqKey = getRuntimeGroqKey()
      let stream: ReadableStream<string>
      let provider: 'gemini' | 'groq' = groqKey ? 'groq' : 'gemini'

      try {
        stream = groqKey
          ? await chatWithGroq(geminiHistory, msg)
          : await chatWithGemini(geminiHistory, msg)
        setActiveProvider(provider)
      } catch (primaryErr) {
        const errMsg = primaryErr instanceof Error ? primaryErr.message : ''
        if ((errMsg.includes('429') || errMsg.includes('quota')) && !groqKey) {
          addChatMessage({
            id: (Date.now() + 1).toString(), role: 'assistant',
            content: '⚠️ Gemini quota exceeded. Add your Groq API key above to continue — get a free key at console.groq.com',
            timestamp: new Date().toISOString(),
          })
          setStreaming(false)
          setShowKeyInput(true)
          return
        }
        if (errMsg.includes('429') && groqKey) {
          stream = await chatWithGroq(geminiHistory, msg)
          setActiveProvider('groq')
        } else {
          throw primaryErr
        }
      }

      const reader = stream.getReader()
      let full = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += value
        setCurrentStream(full)
      }
      addChatMessage({
        id: (Date.now() + 1).toString(), role: 'assistant',
        content: full, timestamp: new Date().toISOString(),
      })
      setCurrentStream('')
    } catch (e) {
      const err = e instanceof Error ? e.message : 'API error'
      addChatMessage({
        id: (Date.now() + 1).toString(), role: 'assistant',
        content: `❌ ${err}`,
        timestamp: new Date().toISOString(),
      })
      setCurrentStream('')
    } finally {
      setStreaming(false)
    }
  }

  const speakText = (text: string) => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.92
    window.speechSynthesis.speak(u)
  }

  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return alert('Voice input not supported in this browser')
    const r = new SR()
    r.lang = 'en-IN'
    setListening(true)
    r.onresult = (e: any) => { setInput(e.results[0][0].transcript); setListening(false) }
    r.onerror = () => setListening(false)
    r.start()
  }

  const hasGroqKey = !!getRuntimeGroqKey()

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">

      {/* Header */}
      <div className="glass rounded-2xl p-3 mb-3 flex items-center justify-between"
        style={{ border: `1px solid ${accentColor}22` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ background: `${accentColor}22` }}>🛡️</div>
          <div>
            <div className="font-bold text-sm" style={{ color: accentColor }}>CrowdMind AI Safety Chat</div>
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
              {hasGroqKey ? '⚡ Groq LLaMA 3.3 70B' : '✦ Gemini 2.0 Flash'}
              {activeProvider && (
                <span className="ml-1 text-xs" style={{ color: activeProvider === 'groq' ? '#10B981' : '#4285F4' }}>
                  · {activeProvider === 'groq' ? 'Groq' : 'Gemini'} active
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowKeyInput(v => !v)}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            title="Configure API key"
            style={{ background: hasGroqKey ? '#10B98122' : 'transparent' }}>
            <Key size={14} style={{ color: hasGroqKey ? '#10B981' : '#6B7280' }} />
          </button>
          <button onClick={clearChat} className="p-2 rounded-xl hover:bg-white/10 transition-colors" title="Clear chat">
            <RotateCcw size={15} className="text-gray-400" />
          </button>
        </div>
      </div>

      {/* Groq Key Input */}
      {showKeyInput && (
        <div className="glass rounded-2xl p-3 mb-3 animate-slide-up" style={{ border: '1px solid #10B98133' }}>
          <p className="text-xs text-gray-400 mb-2">
            <Zap size={11} className="inline mr-1 text-green-400" />
            Paste your Groq API key for unlimited free requests (console.groq.com)
          </p>
          <div className="flex gap-2">
            <input
              value={groqKeyInput}
              onChange={e => setGroqKeyInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveKey()}
              type="password"
              placeholder="gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="flex-1 px-3 py-2 rounded-xl text-xs font-mono"
              style={{ background: '#10B98108', border: '1px solid #10B98133', color: isDark ? '#E8F4F8' : '#1A202C' }}
            />
            <button onClick={saveKey}
              className="px-3 py-2 rounded-xl text-xs font-bold btn-press"
              style={{ background: '#10B981', color: '#050A14' }}>
              Activate
            </button>
          </div>
        </div>
      )}

      {/* Acoustic Panic Monitor */}
      <AcousticPanicMonitor accentColor={accentColor} isDark={isDark} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-2">
        {chatHistory.length === 0 && !streaming && (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-8">
            <div className="text-5xl">🛡️</div>
            <div>
              <p className="font-semibold text-sm" style={{ color: accentColor }}>CrowdMind Safety Intelligence</p>
              <p className="text-xs text-gray-500 mt-1">Gate management · Surge detection · Emergency protocols · Evacuation</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-md">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80 btn-press"
                  style={{ background: `${accentColor}15`, color: accentColor, border: `1px solid ${accentColor}33` }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatHistory.map(msg => (
          <MessageBubble key={msg.id} msg={msg} accentColor={accentColor} isDark={isDark} onSpeak={speakText} />
        ))}

        {streaming && (
          <div className="flex gap-3 items-start animate-fade-in">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${accentColor}22` }}>
              <Bot size={16} style={{ color: accentColor }} />
            </div>
            <div className="glass rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%]"
              style={{ border: `1px solid ${accentColor}22` }}>
              {currentStream ? (
                <p className="text-sm whitespace-pre-wrap typing-cursor"
                  style={{ color: isDark ? '#D1E8F0' : '#2D3748' }}>
                  {currentStream}
                </p>
              ) : (
                <div className="flex gap-1 py-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full animate-bounce"
                      style={{ background: accentColor, animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions strip */}
      {chatHistory.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
          {SUGGESTIONS.slice(0, 4).map(s => (
            <button key={s} onClick={() => send(s)}
              className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80"
              style={{ background: `${accentColor}11`, color: accentColor, border: `1px solid ${accentColor}22` }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2 mt-2">
        <div className="flex-1 flex items-center gap-2 rounded-2xl px-4"
          style={{ background: `${accentColor}0D`, border: `1px solid ${accentColor}33` }}>
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about crowd safety, gate management, evacuation..."
            className="flex-1 py-3 bg-transparent text-sm outline-none"
            style={{ color: isDark ? '#E8F4F8' : '#1A202C' }} />
          <button onClick={startVoice}
            className={`p-1.5 rounded-lg transition-all ${listening ? 'animate-pulse' : ''}`}
            style={{ background: listening ? accentColor : 'transparent', color: listening ? '#050A14' : accentColor }}>
            <Mic size={16} />
          </button>
        </div>
        <button onClick={() => send()} disabled={!input.trim() || streaming}
          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all btn-press disabled:opacity-40"
          style={{ background: `linear-gradient(135deg, ${accentColor}, #3B82F6)` }}>
          <Send size={18} style={{ color: '#050A14' }} />
        </button>
      </div>
    </div>
  )
}

function AcousticPanicMonitor({ accentColor, isDark }: { accentColor: string; isDark: boolean }) {
  const [levels, setLevels] = useState([42, 55, 38, 71, 63, 48, 82, 67, 45, 59, 74, 51])
  const [panicDetected, setPanicDetected] = useState(false)
  const [maxDb, setMaxDb] = useState(82)

  useEffect(() => {
    const interval = setInterval(() => {
      const newLevels = levels.map(() => Math.max(20, Math.min(100, Math.floor(Math.random() * 40) + 35 + (Math.random() > 0.9 ? 30 : 0))))
      setLevels(newLevels)
      const peak = Math.max(...newLevels)
      setMaxDb(peak)
      setPanicDetected(peak > 88)
    }, 800)
    return () => clearInterval(interval)
  }, [levels])

  const panicLevel = maxDb > 90 ? 'CRITICAL' : maxDb > 80 ? 'HIGH' : maxDb > 65 ? 'ELEVATED' : 'NORMAL'
  const panicColor = maxDb > 90 ? '#EF4444' : maxDb > 80 ? '#F97316' : maxDb > 65 ? '#FBBF24' : '#10B981'

  return (
    <div className="glass rounded-xl p-3 mb-3" style={{ border: `1px solid ${panicColor}33` }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Activity size={13} style={{ color: panicColor }} />
          <span className="text-xs font-bold" style={{ color: panicColor }}>Acoustic Panic Monitor</span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${panicDetected ? 'animate-pulse' : ''}`}
            style={{ background: `${panicColor}22`, color: panicColor }}>
            {panicLevel}
          </span>
        </div>
        <div className="text-xs font-mono font-bold" style={{ color: panicColor }}>{maxDb} dB</div>
      </div>
      <div className="flex items-end gap-0.5 h-8">
        {levels.map((l, i) => (
          <div key={i} className="flex-1 rounded-t transition-all duration-300"
            style={{
              height: `${l}%`,
              background: l > 85 ? '#EF4444' : l > 70 ? '#F97316' : l > 55 ? '#FBBF24' : '#10B981',
              opacity: 0.8,
            }} />
        ))}
      </div>
      {panicDetected && (
        <div className="mt-1.5 text-xs font-bold text-center animate-pulse" style={{ color: '#EF4444' }}>
          ⚠️ PANIC SIGNATURE DETECTED — Sonic threshold exceeded
        </div>
      )}
    </div>
  )
}

function MessageBubble({ msg, accentColor, isDark, onSpeak }: {
  msg: ChatMessage; accentColor: string; isDark: boolean; onSpeak: (t: string) => void
}) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-3 items-start animate-slide-up ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: isUser ? `${accentColor}33` : `${accentColor}22` }}>
        {isUser ? <User size={16} style={{ color: accentColor }} /> : <Bot size={16} style={{ color: accentColor }} />}
      </div>
      <div className="max-w-[80%] group">
        <div className={`glass rounded-2xl px-4 py-3 ${isUser ? 'rounded-tr-none' : 'rounded-tl-none'}`}
          style={{ background: isUser ? `${accentColor}22` : undefined, border: `1px solid ${isUser ? accentColor + '44' : accentColor + '22'}` }}>
          <p className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: isDark ? '#D1E8F0' : '#2D3748' }}>
            {msg.content}
          </p>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-600">
            {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && (
            <button onClick={() => onSpeak(msg.content)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-white/10">
              <Volume2 size={12} className="text-gray-500" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
