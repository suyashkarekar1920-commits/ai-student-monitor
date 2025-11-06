import React, { useEffect, useRef, useState } from 'react'
import WebcamMonitor from './WebcamMonitor'
import TimerPanel from './TimerPanel'
import TasksPanel from './TasksPanel'
import FocusChart from './FocusChart'
import CoachPanel from "./CoachPanel"


export default function App() {
  // summary metrics
  const [focusPercent, setFocusPercent] = useState(0) // 0..100
  const [faceDetected, setFaceDetected] = useState(false)

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">AI Student Monitor & Productivity Coach — MVP</div>
          <div className="small">Deadline demo-ready: Nov 9 — follow the 5-day plan</div>
        </div>
        <div style={{marginLeft:'auto', textAlign:'right'}}>
          <div className="small">Focus</div>
          <div className="timer">{Math.round(focusPercent)}% {faceDetected ? '👀' : '🚫'}</div>
        </div>
      </div>

      <div className="grid">
        <div>
          <div className="card">
            <h3 style={{margin:'0 0 8px 0'}}>Live Monitor</h3>
            <div className="small">Face & eye detection runs locally in your browser — no server upload.</div>
            <div style={{height:12}} />
            <WebcamMonitor onFocusUpdate={(p,face)=>{ setFocusPercent(p); setFaceDetected(face); }} />
          </div>

          <div style={{height:14}} />

          <div className="card">
            <h3 style={{margin:'0 0 8px 0'}}>Session Timer</h3>
            <TimerPanel />
          </div>

          <div style={{height:14}} />
          {/* Focus-over-time chart */}
          <div style={{marginTop:12}} className="card">
            <h4 style={{margin:'0 0 8px 0'}}>Focus (last ~1 min)</h4>
          <div className="small">Realtime focus percentage — recent history.</div>
            <FocusChart focus={focusPercent} />
          </div>


          <div className="card">
            <h3 style={{margin:'0 0 8px 0'}}>Session Summary</h3>
            <div className="small">Simple summary from the current tab (resets on refresh)</div>
            <div className="summary">
              <div className="badge">Focus: {Math.round(focusPercent)}%</div>
              <div className="badge">{faceDetected ? 'Face: Present' : 'Face: Not found'}</div>
            </div>
          </div>
        </div>
        
        {/* Rule-based Coach */}
        <div style={{ marginTop: 14 }}>
          <CoachPanel focus={focusPercent} faceDetected={faceDetected} />
        </div>

        <div>
          <div className="card">
            <h3 style={{margin:'0 0 8px 0'}}>Tasks</h3>
            <TasksPanel />
          </div>

          <div style={{height:14}} />

          <div className="card">
            <h3 style={{margin:'0 0 8px 0'}}>How to use (quick)</h3>
            <div className="small">
              1. Allow camera when prompted. <br/>
              2. Start the timer and study. Monitor shows a focus % (face + eyes open).<br/>
              3. Use tasks to add study items. Tasks saved locally.<br/>
              4. Deploy to Vercel for a shareable demo.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
