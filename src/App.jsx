// src/App.jsx
import React, { useEffect, useRef, useState } from "react"
import WebcamMonitor from "./WebcamMonitor"
import TimerPanel from "./TimerPanel"
import TasksPanel from "./TasksPanel"
import FocusChart from "./FocusChart"
import CoachPanel from "./CoachPanel"
import useCoachAutoUpdate from "./hooks/useCoachAutoUpdate"

export default function App() {
  // core metrics
  const [focusPercent, setFocusPercent] = useState(0)
  const [faceDetected, setFaceDetected] = useState(false)
  const [coachTextFromAI, setCoachTextFromAI] = useState("")
  const recentTrendRef = useRef([]) // stores recent focus samples (numbers)
  const sessionStartRef = useRef(null)
  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)

  // update focus buffer whenever focusPercent changes (rate-limited by incoming updates)
  useEffect(() => {
    const buf = recentTrendRef.current
    buf.push(Math.round(focusPercent))
    if (buf.length > 120) buf.shift() // keep last 120 samples (~2 minutes)
  }, [focusPercent])

  // session timer (simple): increments sessionSeconds while timerRunning
  useEffect(() => {
    let t
    if (timerRunning) {
      sessionStartRef.current = sessionStartRef.current || Date.now()
      t = setInterval(() => {
        setSessionSeconds(Math.floor((Date.now() - sessionStartRef.current) / 1000))
      }, 1000)
    } else {
      clearInterval(t)
    }
    return () => clearInterval(t)
  }, [timerRunning])

  // hook: automatically call /api/coach with small summary periodically
  useCoachAutoUpdate({
    focusPercent,
    recentTrend: recentTrendRef.current,
    tasksSummary: "You can optionally build a summary from tasks", // can be improved to list completed tasks
    sessionSeconds,
    setCoachText: setCoachTextFromAI,
    enabled: true,
  })

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">AI Student Monitor & Productivity Coach </div>
          <div className="small">By Suyash Shridhar Karekar</div>
        </div>

        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div className="small">Focus</div>
          <div className="timer">{Math.round(focusPercent)}% {faceDetected ? "👀" : "🚫"}</div>
        </div>
      </div>

      <div className="grid">
        <div>
          <div className="card">
            <h3 style={{ margin: "0 0 8px 0" }}>Live Monitor</h3>
            <div className="small">Face & eye detection runs locally in your browser — no server upload.</div>
            <div style={{ height: 12 }} />
            <WebcamMonitor onFocusUpdate={(p, face) => { setFocusPercent(p); setFaceDetected(face); }} />
          </div>

          <div style={{ height: 14 }} />

          <div className="card">
            <h3 style={{ margin: "0 0 8px 0" }}>Session Timer</h3>
            <TimerPanel onStart={() => setTimerRunning(true)} onStop={() => setTimerRunning(false)} />
            <div className="small" style={{ marginTop: 8 }}>Session seconds: {sessionSeconds}</div>
          </div>

          <div style={{ height: 14 }} />

          <div className="card">
            <h4 style={{ margin: "0 0 8px 0" }}>Focus (last ~1-2 min)</h4>
            <div className="small">Realtime focus percentage — recent history.</div>
            <FocusChart focus={focusPercent} />
          </div>

          <div style={{ height: 14 }} />

          <div className="card">
            <h3 style={{ margin: "0 0 8px 0" }}>Session Summary</h3>
            <div className="small">Simple summary from the current tab (resets on refresh)</div>
            <div className="summary">
              <div className="badge">Focus: {Math.round(focusPercent)}%</div>
              <div className="badge">{faceDetected ? "Face: Present" : "Face: Not found"}</div>
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <h3 style={{ margin: "0 0 8px 0" }}>Tasks</h3>
            <TasksPanel />
          </div>

          <div style={{ height: 14 }} />

          {/* CoachPanel receives coachTextFromAI */}
          <div style={{ marginTop: 14 }}>
            <CoachPanel focus={focusPercent} faceDetected={faceDetected} coachTextFromAI={coachTextFromAI} />
          </div>
        </div>
      </div>
    </div>
  )
}
