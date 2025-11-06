import React, { useEffect, useState } from "react"

/**
 * Simple rule-based focus coach.
 *  - receives focus (0..100) and faceDetected (bool)
 *  - updates message every few seconds based on state
 */

export default function CoachPanel({ focus, faceDetected }) {
  const [message, setMessage] = useState("Let's start your study session 💪")
  const [level, setLevel] = useState("neutral") // 'good','warn','alert'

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
    const newMsg = msgLogic()
    setMessage(newMsg)
  }, [focus, faceDetected])

  useEffect(() => {
  if (focus < 40 && faceDetected) {
    const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg")
    audio.volume = 0.3
    audio.play().catch(() => {})
  }
}, [focus, faceDetected])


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
