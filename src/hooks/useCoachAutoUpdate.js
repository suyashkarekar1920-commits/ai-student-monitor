// src/hooks/useCoachAutoUpdate.js
import { useEffect, useRef } from "react"

/**
 * useCoachAutoUpdate
 * - sends small session summary to /api/coach periodically (rate-limited)
 * - setCoachText: function to update UI with returned coach message
 *
 * payload: { focusPercent, recentTrendArray, tasksSummaryString, sessionSeconds }
 */
export default function useCoachAutoUpdate({
  focusPercent,
  recentTrend,
  tasksSummary,
  sessionSeconds,
  setCoachText,
  enabled = true,
}) {
  const lastSent = useRef(0)

  useEffect(() => {
    if (!enabled) return
    // rate limit: at most once every 8 seconds
    const now = Date.now()
    if (now - lastSent.current < 8000) return
    lastSent.current = now

    const payload = {
      focusPercent: Math.round(focusPercent || 0),
      recentTrend: (recentTrend || []).slice(-30),
      tasksSummary: tasksSummary || "",
      sessionSeconds: Math.round(sessionSeconds || 0),
    }

    fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then((j) => {
        if (j && j.coach) setCoachText(String(j.coach))
      })
      .catch((err) => {
        console.warn("Coach fetch error", err)
      })
  }, [focusPercent, JSON.stringify(recentTrend), tasksSummary, sessionSeconds, setCoachText, enabled])
}
