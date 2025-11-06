import React, { useEffect, useRef, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

/**
 * FocusChart
 * - accepts prop `focus` (number 0..100)
 * - keeps last N samples (default 60)
 * - debounces updates to ~1 sample/sec to avoid flood
 */

export default function FocusChart({ focus }) {
  const MAX_POINTS = 60
  const [data, setData] = useState(() => {
    // pre-fill empty chart with zeros
    return Array.from({length: MAX_POINTS}, (_, i) => ({ t: i - MAX_POINTS + 1, focus: 0 }))
  })
  const lastPushRef = useRef(0)

  useEffect(() => {
    // rate-limit pushes to ~1 per 1000ms
    const now = Date.now()
    if (now - lastPushRef.current < 900) return // skip if less than ~0.9s since last push
    lastPushRef.current = now

    setData(prev => {
      const next = prev.slice()
      next.push({ t: now, focus: Math.round(focus) })
      if (next.length > MAX_POINTS) next.shift()
      return next
    })
  }, [focus])

  // create nicely formatted X labels (relative seconds) for tooltip only
  const displayData = data.map((d, idx) => ({ ...d, idx }))

  return (
    <div style={{ width: '100%', height: 140, marginTop: 8 }}>
      <ResponsiveContainer>
        <LineChart data={displayData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
          <XAxis dataKey="idx" hide />
          <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} width={40} />
          <Tooltip formatter={(value) => `${Math.round(value)}%`} labelFormatter={() => ''} />
          <Line type="monotone" dataKey="focus" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
