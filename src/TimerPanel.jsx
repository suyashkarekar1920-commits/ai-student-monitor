import React, { useEffect, useState } from 'react'

export default function TimerPanel() {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  useEffect(()=>{
    let t
    if (running) {
      t = setInterval(()=> setSeconds(s => s+1), 1000)
    }
    return ()=> clearInterval(t)
  }, [running])

  const format = (s) => {
    const mm = Math.floor(s/60).toString().padStart(2,'0')
    const ss = (s%60).toString().padStart(2,'0')
    return `${mm}:${ss}`
  }

  return (
    <div>
      <div className="small">Session length</div>
      <div className="timer">{format(seconds)}</div>
      <div style={{marginTop:10}}>
        <button className="btn" onClick={()=>setRunning(r=>!r)}>{running? 'Pause' : 'Start'}</button>
        <button className="btn ghost" onClick={()=>{ setSeconds(0); setRunning(false) }} style={{marginLeft:8}}>Reset</button>
      </div>
    </div>
  )
}
