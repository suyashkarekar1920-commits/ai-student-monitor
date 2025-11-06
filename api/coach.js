// api/coach.js
import fetch from "node-fetch"

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).send({ error: "Only POST allowed" })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return res.status(500).send({ error: "Missing OpenAI API key" })
    }

    const { focusPercent = 0, recentTrend = [], tasksSummary = "", sessionSeconds = 0 } = req.body || {}

    const prompt = `
You are a friendly study coach. The student session data:
- Current focus: ${Math.round(focusPercent)}%
- Recent focus (last few samples): ${recentTrend.slice(-10).map(n => Math.round(n)).join(", ")}
- Session length (seconds): ${Math.round(sessionSeconds)}
- Tasks summary: ${tasksSummary || "none"}

Give a short motivational message (max 50 words) and one actionable tip to improve focus.
`

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a concise, encouraging study coach." },
          { role: "user", content: prompt }
        ],
        max_tokens: 100,
        temperature: 0.6
      })
    })

    const data = await resp.json()
    const message = data.choices?.[0]?.message?.content || "Keep up your focus!"

    res.status(200).json({ coach: message.trim() })
  } catch (err) {
    console.error("Coach error:", err)
    res.status(500).json({ error: err.message })
  }
}
