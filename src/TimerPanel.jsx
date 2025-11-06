import React, { useEffect, useState } from 'react'

// src/TimerPanel.jsx (modify)
export default function TimerPanel({ onStart = () => {}, onStop = () => {} }) {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    let t
    if (running) {
      t = setInterval(() => setSeconds(s => s + 1), 1000)
    }
    return () => clearInterval(t)
  }, [running])

  const toggle = () => {
    setRunning(r => {
      const next = !r
      if (next) onStart()
      else onStop()
      return next
    })
  }

  return (
    <div>
      <div className="small">Session length</div>
      <div className="timer">{Math.floor(seconds/60).toString().padStart(2,'0')}:{(seconds%60).toString().padStart(2,'0')}</div>
      <div style={{marginTop:10}}>
        <button className="btn" onClick={toggle}>{running ? 'Pause' : 'Start'}</button>
        <button className="btn ghost" onClick={() => { setSeconds(0); setRunning(false); onStop(); }} style={{marginLeft:8}}>Reset</button>
      </div>
    </div>
  )
}
