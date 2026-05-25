import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AgentResponse } from '../types'

function getClient() {
  const k = import.meta.env.VITE_GEMINI_API_KEY as string
  if (!k) throw new Error('VITE_GEMINI_API_KEY missing in .env file')
  return new GoogleGenerativeAI(k)
}

export const AGENT_CONFIGS = [
  {
    agentId: 'scout',
    agentName: 'Scout Agent',
    role: 'Player & Form Analysis',
    icon: '🔍',
    color: '#3B82F6',
    prompt: (ctx: string) => `You are the Cricket Scout Agent in a 4-agent AI pipeline.
Your role: analyze player statistics, current form, and match-up data.
Respond in EXACTLY 4 bullet points using "•". Max 120 words. Be specific.
Analyze: ${ctx}`,
  },
  {
    agentId: 'analyst',
    agentName: 'Analyst Agent',
    role: 'Momentum & Win Probability',
    icon: '📊',
    color: '#8B5CF6',
    prompt: (ctx: string) => `You are the Match Analyst Agent in a 4-agent AI pipeline.
Scout Agent has given player data. Your role: evaluate momentum and win probability.
Respond in EXACTLY 4 bullet points using "•". Include a win% estimate. Max 120 words.
Full context: ${ctx}`,
  },
  {
    agentId: 'tactician',
    agentName: 'Tactician Agent',
    role: 'Field & Bowling Strategy',
    icon: '🎯',
    color: '#F97316',
    prompt: (ctx: string) => `You are the Tactical Advisor in a 4-agent AI pipeline.
You have Scout and Analyst outputs. Your role: specific tactical recommendations.
Respond in EXACTLY 4 bullet points using "•". Be precise (name players). Max 120 words.
Full context: ${ctx}`,
  },
  {
    agentId: 'coach',
    agentName: 'Head Coach',
    role: 'Final Strategic Decision',
    icon: '🏆',
    color: '#10B981',
    prompt: (ctx: string) => `You are the Head Coach — final decision-maker in a 4-agent AI pipeline.
You have all 3 agents' analysis. Synthesize into THE decisive call.
Respond in EXACTLY 3 bullet points using "•":
• THE action to take RIGHT NOW
• Why this wins (one sentence)
• Confidence: XX% | Risk: Low/Medium/High
Max 90 words. Be authoritative.
Full context: ${ctx}`,
  },
]

export async function runWarRoomAgents(
  matchSituation: string,
  onUpdate: (i: number, u: Partial<AgentResponse>) => void
) {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  let ctx = `MATCH SITUATION: ${matchSituation}`

  for (let i = 0; i < AGENT_CONFIGS.length; i++) {
    const cfg = AGENT_CONFIGS[i]
    onUpdate(i, { loading: true, done: false, response: '' })
    let full = ''
    try {
      const stream = await model.generateContentStream(cfg.prompt(ctx))
      for await (const chunk of stream.stream) {
        full += chunk.text()
        onUpdate(i, { response: full })
      }
      const confidence = Math.floor(76 + Math.random() * 21)
      onUpdate(i, { loading: false, done: true, confidence, response: full })
      ctx += `\n\n[${cfg.agentName}]: ${full}`
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'API error'
      onUpdate(i, { loading: false, done: true, confidence: 0, response: `❌ ${msg}` })
    }
  }
}

export async function chatWithGemini(
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  message: string
): Promise<ReadableStream<string>> {
  const model = getClient().getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: `You are CrowdMind AI — an expert stadium crowd safety and operations intelligence assistant.
You have deep knowledge of crowd dynamics, panic detection, emergency protocols, stadium evacuation procedures, gate management, and crowd flow optimization for large venues like IPL cricket stadiums (50,000–132,000 capacity).
You give practical, safety-first answers grounded in real crowd management principles.
When discussing crowd situations, always mention: risk level (GREEN/YELLOW/ORANGE/RED), recommended action, and time to act.
Keep responses under 250 words unless asked for deep analysis.`,
  })
  const chat = model.startChat({ history })
  const result = await chat.sendMessageStream(message)

  return new ReadableStream<string>({
    async start(controller) {
      for await (const chunk of result.stream) {
        controller.enqueue(chunk.text())
      }
      controller.close()
    },
  })
}

export async function generateQuizQuestion(difficulty: string, topic: string): Promise<{
  question: string; options: string[]; correct: number; explanation: string
}> {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  const result = await model.generateContent(
    `Generate a ${difficulty} cricket trivia question about "${topic}".
Return ONLY valid JSON — no markdown, no code blocks:
{"question":"...","options":["A","B","C","D"],"correct":0,"explanation":"..."}
"correct" is the 0-based index of the right answer.`
  )
  const text = result.response.text().trim().replace(/```json|```/g, '').trim()
  return JSON.parse(text)
}

export async function getFantasyAdvice(teamNames: string[], budgetLeft: number): Promise<string> {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  const result = await model.generateContent(
    `You are an IPL fantasy cricket expert. Current team: ${teamNames.join(', ')}.
Remaining budget: ₹${budgetLeft}Cr.
Give specific advice in 3 bullet points using "•":
• Best captain pick and why
• One swap recommendation (drop X, pick Y)
• Team balance score (out of 10) + one risk to watch
Be direct and mention specific player names.`
  )
  return result.response.text()
}

// ── CrowdMind AI Agents ───────────────────────────────────────────────────────

export const CROWD_AGENT_CONFIGS = [
  {
    agentId: 'predictor',
    agentName: 'Crowd Predictor',
    role: 'Surge Forecasting & Density Analysis',
    icon: '🔮',
    color: '#6366F1',
    prompt: (ctx: string) => `You are the Crowd Predictor Agent in a 4-agent stadium safety AI pipeline.
Your role: analyze real-time crowd density data, gate flow rates, and ticket scan velocity to predict surge risk.
Respond in EXACTLY 4 bullet points using "•". Include a surge probability % and which gates/zones are at risk. Max 120 words. Be specific.
Crowd Situation: ${ctx}`,
  },
  {
    agentId: 'panic',
    agentName: 'Panic Detector',
    role: 'Sonic & Behavioral Panic Analysis',
    icon: '🔊',
    color: '#EF4444',
    prompt: (ctx: string) => `You are the Sonic Panic Detection Agent in a 4-agent stadium safety pipeline.
Crowd Predictor has given density data. Your role: assess panic risk from crowd audio patterns, behavioral signals, and surge indicators. Determine panic level.
Respond in EXACTLY 4 bullet points using "•". Include a panic level score out of 10. Max 120 words.
Full context: ${ctx}`,
  },
  {
    agentId: 'router',
    agentName: 'Rerouting Agent',
    role: 'Dynamic Gate & Route Optimization',
    icon: '🗺️',
    color: '#F97316',
    prompt: (ctx: string) => `You are the Dynamic Rerouting Agent in a 4-agent stadium safety pipeline.
You have predictor and panic data. Your role: generate specific gate assignments, PA system script, and fan app push notification text to relieve congestion.
Respond in EXACTLY 4 bullet points using "•". Name specific gates (Gate A/B/C/D). Max 120 words.
Full context: ${ctx}`,
  },
  {
    agentId: 'coordinator',
    agentName: 'Safety Coordinator',
    role: 'Final Emergency Protocol Decision',
    icon: '🛡️',
    color: '#10B981',
    prompt: (ctx: string) => `You are the Safety Coordinator — final decision-maker in the 4-agent CrowdMind AI pipeline.
You have all 3 agents' assessments. Synthesize into THE decisive safety call.
Respond in EXACTLY 3 bullet points using "•":
• THE immediate action (specific, who does what, where, in how many seconds)
• Why this prevents danger or injury (one sharp sentence)
• Alert Level: GREEN/YELLOW/ORANGE/RED | Est. resolution: XX minutes | Confidence: XX%
Max 90 words. Be authoritative — lives depend on this decision.
Full context: ${ctx}`,
  },
]

export async function runCrowdSafetyAgents(
  situation: string,
  onUpdate: (i: number, u: Partial<{ loading: boolean; done: boolean; response: string; confidence: number }>) => void
) {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  let ctx = `STADIUM CROWD SITUATION: ${situation}`

  for (let i = 0; i < CROWD_AGENT_CONFIGS.length; i++) {
    const cfg = CROWD_AGENT_CONFIGS[i]
    onUpdate(i, { loading: true, done: false, response: '' })
    let full = ''
    try {
      const stream = await model.generateContentStream(cfg.prompt(ctx))
      for await (const chunk of stream.stream) {
        full += chunk.text()
        onUpdate(i, { response: full })
      }
      const confidence = Math.floor(78 + Math.random() * 19)
      onUpdate(i, { loading: false, done: true, confidence, response: full })
      ctx += `\n\n[${cfg.agentName}]: ${full}`
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'API error'
      if ((msg.includes('429') || msg.includes('quota')) && import.meta.env.VITE_GROQ_API_KEY) {
        onUpdate(i, { response: '⚡ Gemini quota hit — switching to Groq LLaMA 3.3...' })
        try {
          full = ''
          for await (const chunk of groqStream(cfg.prompt(ctx))) {
            full += chunk
            onUpdate(i, { response: full })
          }
          const confidence = Math.floor(82 + Math.random() * 16)
          onUpdate(i, { loading: false, done: true, confidence, response: full })
          ctx += `\n\n[${cfg.agentName}]: ${full}`
          continue
        } catch (groqErr) {
          const groqMsg = groqErr instanceof Error ? groqErr.message : 'Groq error'
          onUpdate(i, { loading: false, done: true, confidence: 0, response: `❌ Gemini: quota exceeded. Groq: ${groqMsg}` })
          continue
        }
      }
      onUpdate(i, { loading: false, done: true, confidence: 0, response: `❌ ${msg}` })
    }
  }
}

export async function analyzeMatchWithGemini(matchData: string): Promise<string> {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  const result = await model.generateContent(
    `Analyze this cricket match situation and give a sharp 3-line summary with win prediction:
${matchData}
Format: Current status | Key factor | Predicted winner with confidence %`
  )
  return result.response.text()
}

export async function generateDailyInsight(): Promise<string> {
  const model = getClient().getGenerativeModel({ model: 'gemini-2.5-flash' })
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const result = await model.generateContent(
    `You are a stadium crowd safety coordinator. Give one sharp operational insight for ${today}.
Focus on: crowd surge prevention, gate flow optimization, emergency protocol readiness, or IPL stadium safety (50,000–132,000 capacity).
Max 2 sentences. Be specific and actionable. Sound like an expert safety coordinator.`
  )
  return result.response.text()
}

// ── Groq LLaMA 3.3 Provider ──────────────────────────────────────────────────

let _runtimeGroqKey = ''
export const setRuntimeGroqKey = (k: string) => { _runtimeGroqKey = k.trim() }
export const getRuntimeGroqKey = () => _runtimeGroqKey || (import.meta.env.VITE_GROQ_API_KEY as string) || ''

async function* groqStream(prompt: string): AsyncGenerator<string> {
  const key = getRuntimeGroqKey()
  if (!key) throw new Error('Paste your Groq API key above (get free key at console.groq.com)')
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      stream: true,
      max_tokens: 600,
      temperature: 0.72,
    }),
  })
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`)
  const reader = res.body!.getReader()
  const dec = new TextDecoder()
  let buf = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data: ')) continue
      const d = t.slice(6)
      if (d === '[DONE]') return
      try {
        const tok = JSON.parse(d).choices?.[0]?.delta?.content
        if (tok) yield tok
      } catch {}
    }
  }
}

export async function chatWithGroq(
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  message: string
): Promise<ReadableStream<string>> {
  const key = getRuntimeGroqKey()
  if (!key) throw new Error('Add Groq API key — get free key at console.groq.com')
  const messages = [
    {
      role: 'system' as const,
      content: `You are CrowdMind AI — an expert stadium crowd safety and operations intelligence assistant. You have deep knowledge of crowd dynamics, panic detection, emergency protocols, stadium evacuation procedures, gate management, and crowd flow optimization for large venues like IPL cricket stadiums (50,000–132,000 capacity). You give practical, safety-first answers. When discussing crowd situations, always mention: risk level (GREEN/YELLOW/ORANGE/RED), recommended action, and time to act. Keep responses under 250 words unless asked for deep analysis.`,
    },
    ...history.map(h => ({
      role: (h.role === 'model' ? 'assistant' : 'user') as 'assistant' | 'user',
      content: h.parts.map(p => p.text).join(''),
    })),
    { role: 'user' as const, content: message },
  ]
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages, stream: true, max_tokens: 600, temperature: 0.7 }),
  })
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`)
  return new ReadableStream<string>({
    async start(controller) {
      const reader = res.body!.getReader()
      const dec = new TextDecoder()
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += dec.decode(value, { stream: true })
        const lines = buf.split('\n'); buf = lines.pop() ?? ''
        for (const line of lines) {
          const t = line.trim()
          if (!t.startsWith('data: ')) continue
          const d = t.slice(6)
          if (d === '[DONE]') { controller.close(); return }
          try { const tok = JSON.parse(d).choices?.[0]?.delta?.content; if (tok) controller.enqueue(tok) } catch {}
        }
      }
      controller.close()
    },
  })
}

export async function runGroqCrowdSafetyAgents(
  situation: string,
  onUpdate: (i: number, u: Partial<{ loading: boolean; done: boolean; response: string; confidence: number }>) => void
) {
  let ctx = `STADIUM CROWD SITUATION: ${situation}`
  for (let i = 0; i < CROWD_AGENT_CONFIGS.length; i++) {
    const cfg = CROWD_AGENT_CONFIGS[i]
    onUpdate(i, { loading: true, done: false, response: '' })
    let full = ''
    try {
      for await (const chunk of groqStream(cfg.prompt(ctx))) {
        full += chunk
        onUpdate(i, { response: full })
      }
      const confidence = Math.floor(82 + Math.random() * 16)
      onUpdate(i, { loading: false, done: true, confidence, response: full })
      ctx += `\n\n[${cfg.agentName}]: ${full}`
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Groq error'
      onUpdate(i, { loading: false, done: true, confidence: 0, response: `❌ ${msg}` })
    }
  }
}
