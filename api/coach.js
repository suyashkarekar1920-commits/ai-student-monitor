// api/coach.js
export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST")
      return res.status(405).json({ error: "Only POST allowed" })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.error("OPENAI_API_KEY missing in environment")
      return res.status(500).json({ error: "Server missing OpenAI API key" })
    }

    const { focusPercent = 0, recentTrend = [], tasksSummary = "", sessionSeconds = 0 } = req.body || {}

    const prompt = `You are a friendly study coach. Current focus: ${Math.round(focusPercent)}%. Recent: ${recentTrend.slice(-10).map(n => Math.round(n)).join(", ")}. Session secs: ${Math.round(sessionSeconds)}. Tasks: ${tasksSummary || "none"}.
Give a 1-2 sentence motivational message and one micro-action. Keep to <=50 words.`

    // Use global fetch (Node 18+ in Vercel)
    const openaiResp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a concise, encouraging study coach." },
          { role: "user", content: prompt }
        ],
        max_tokens: 120,
        temperature: 0.6
      })
    })

    if (!openaiResp.ok) {
      const t = await openaiResp.text().catch(()=>"<no-body>")
      console.error("OpenAI non-OK:", openaiResp.status, t)
      return res.status(502).json({ error: "OpenAI API error", status: openaiResp.status, detail: t })
    }

    const openaiJson = await openaiResp.json().catch(e => {
      console.error("OpenAI JSON parse error:", e)
      return null
    })
    const message = openaiJson?.choices?.[0]?.message?.content || openaiJson?.choices?.[0]?.text || "Keep up the good work!"

    return res.status(200).json({ coach: message.trim() })
  } catch (err) {
    console.error("Unhandled coach handler error:", err)
    return res.status(500).json({ error: String(err) })
  }
}
