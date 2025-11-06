// api/coach.js
// Rule-based study coach. No external APIs, works without billing.
// Deploy to Vercel at project root: /api/coach

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST")
      return res.status(405).json({ error: "Only POST allowed" })
    }

    const { focusPercent = 0, recentTrend = [], tasksSummary = "", sessionSeconds = 0 } = req.body || {}

    // Safety: coerce to number and clamp
    const fp = Math.max(0, Math.min(100, Number(focusPercent) || 0))

    // Construct a compact explanation of context (short)
    const recent = (Array.isArray(recentTrend) ? recentTrend.slice(-6).map(n => Math.round(n)) : []).join(", ")
    const minutes = Math.floor(Number(sessionSeconds || 0) / 60)

    // Rule-based messaging logic (tweak messages if you want)
    let message = ""
    if (fp >= 85) {
      message = `🔥 Awesome focus (${fp}%) — keep this momentum! Try to finish one short task (5–10 min).`
    } else if (fp >= 60) {
      message = `👍 You're doing well (${fp}%). Keep attention for a bit longer — remove one small distraction (phone or tab).`
    } else if (fp >= 35) {
      message = `⚠️ Focus is drifting (${fp}%). Take a 2-minute breathing break, then return and aim for one clear task.`
    } else {
      message = `⏸️ Low focus (${fp}%). Step away for 3–5 minutes, stretch, and come back refreshed.`
    }

    // Optionally add context hint (small, only if available)
    const contextParts = []
    if (recent) contextParts.push(`Recent: ${recent}`)
    if (minutes) contextParts.push(`Session: ${minutes} min`)
    if (tasksSummary) contextParts.push(`Tasks: ${tasksSummary.slice(0,80)}`)

    const context = contextParts.length ? ` (${contextParts.join(" · ")})` : ""
    const final = `${message}${context}`.trim()

    return res.status(200).json({ coach: final })
  } catch (err) {
    console.error("Rule-coach error:", err)
    return res.status(500).json({ error: String(err) })
  }
}
