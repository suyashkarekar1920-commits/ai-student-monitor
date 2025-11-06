import React, { useEffect, useState } from "react"

/**
 * Simple rule-based focus coach.
 *  - receives focus (0..100) and faceDetected (bool)
 *  - updates message every few seconds based on state
 */

export default function CoachPanel({ focus, faceDetected }) {
  const [message, setMessage] = useState("Let's start your study session 💪")
  const [level, setLevel] = useState("neutral") // 'good','warn','alert'

  // OpenAI AI-coach states
  const [aiEnabled, setAiEnabled] = useState(false)
  const [aiMessage, setAiMessage] = useState(null)
  const [loadingAi, setLoadingAi] = useState(false)
  const [aiError, setAiError] = useState(null)

  // simple rule-based fallback
  useEffect(() => {
    const msgLogic = () => {
      if (!faceDetected) {
        setLevel("alert")
        return "I can’t see you — please return to your desk 📷"
      }
      if (focus > 75) {
        setLevel("good")
        return "Awesome focus! Keep up this momentum 🔥"
      }
      if (focus > 40) {
        setLevel("warn")
        return "You’re doing okay — try to refocus a bit 👀"
      }
      setLevel("alert")
      return "Focus is dropping — take a 2-min break, then get back 💡"
    }
    // only update base message when AI is not enabled (AI will override)
    if (!aiEnabled) {
      const newMsg = msgLogic()
      setMessage(newMsg)
    }
  }, [focus, faceDetected, aiEnabled])

  useEffect(() => {
    if (focus < 40 && faceDetected) {
      const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg")
      audio.volume = 0.3
      audio.play().catch(() => {})
    }
  }, [focus, faceDetected])

  // AI coach: call OpenAI Chat API (client-side). This requires setting
  // VITE_OPENAI_API_KEY in your environment (see README). For security,
  // exposing a key to the browser is not recommended for production.
  const lastAiCallRef = React.useRef(0)
  useEffect(() => {
    if (!aiEnabled) return
    const now = Date.now()
    // throttle to once every 30s
    if (now - lastAiCallRef.current < 30000) return
    lastAiCallRef.current = now

    const key = import.meta.env.VITE_OPENAI_API_KEY
    if (!key) {
      setAiError('OpenAI API key not configured (VITE_OPENAI_API_KEY).')
      return
    }

    async function callAi() {
      setLoadingAi(true)
      setAiError(null)
      try {
        const system = `You are a friendly study coach. Give concise, actionable suggestions (2-3 short bullets) based on a student's current focus level and camera presence.`
        const user = `Student focus percent: ${Math.round(focus)}. Face detected: ${faceDetected}. Provide 2 short suggestions and one quick micro-action the student can do in 30s.`

        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user }
            ],
            max_tokens: 200,
            temperature: 0.6,
          })
        })

        if (!res.ok) {
          const txt = await res.text()
          throw new Error(`${res.status} ${txt}`)
        }

        const data = await res.json()
        const aiText = data?.choices?.[0]?.message?.content
        setAiMessage(aiText || 'No suggestions returned')
      } catch (e) {
        setAiError(String(e))
      } finally {
        setLoadingAi(false)
      }
    }

    callAi()
  }, [aiEnabled, focus, faceDetected])

  const colorMap = {
    good: "#22c55e",
    warn: "#facc15",
    alert: "#ef4444",
    neutral: "#9ca3af",
  }

  return (
    <div
      className="card"
      style={{
        borderLeft: `4px solid ${colorMap[level]}`,
        transition: "border-color 0.3s",
      }}
    >
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h3 style={{ margin: "0 0 8px 0" }}>AI Coach</h3>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <label style={{fontSize:12, color:'#6b7280'}}>AI suggestions</label>
          <input type="checkbox" checked={aiEnabled} onChange={e=>{ setAiEnabled(e.target.checked); if(!e.target.checked){ setAiMessage(null); setAiError(null) } }} />
        </div>
      </div>

      <div className="small" style={{ color: colorMap[level], fontSize: "15px", minHeight:36 }}>
        {/* show AI message when enabled, otherwise show rule-based message */}
        {aiEnabled ? (
          loadingAi ? (
            <div>Thinking... 💬</div>
          ) : aiError ? (
            <div style={{color:'#ef4444'}}>AI error: {aiError}</div>
          ) : aiMessage ? (
            <div style={{whiteSpace:'pre-wrap'}}>{aiMessage}</div>
          ) : (
            <div style={{opacity:0.8}}>Enable AI to get personalized suggestions (requires OpenAI key)</div>
          )
        ) : (
          <div>{message}</div>
        )}
      </div>

      <div style={{marginTop:8}} className="small">
        <strong>Note:</strong> For quick testing, set <code>VITE_OPENAI_API_KEY</code> in your environment. Exposing a key in the browser is insecure for production.
      </div>
    </div>
  )
}
