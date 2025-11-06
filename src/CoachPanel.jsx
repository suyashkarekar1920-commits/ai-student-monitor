// src/CoachPanel.jsx
import React, { useEffect, useState } from "react"

export default function CoachPanel({ focus, faceDetected, coachTextFromAI }) {
  // coachTextFromAI: string from server (may be empty during startup)
  const [message, setMessage] = useState("Let's start your study session 💪")
  const [level, setLevel] = useState("neutral") // 'good','warn','alert'

  // rule-based fallback message (fast)
  useEffect(() => {
    const ruleMessage = (() => {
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
    })()

    // prefer AI message when available; if not, use rule-based
    if (coachTextFromAI && coachTextFromAI.trim().length > 0) {
      setMessage(coachTextFromAI)
    } else {
      setMessage(ruleMessage)
    }
  }, [focus, faceDetected, coachTextFromAI])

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
      <h3 style={{ margin: "0 0 8px 0" }}>AI Coach</h3>
      <div className="small" style={{ color: colorMap[level], fontSize: "15px" }}>
        {message}
      </div>
    </div>
  )
}
