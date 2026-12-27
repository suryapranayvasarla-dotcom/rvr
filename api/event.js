// Vercel version of /api/event. Saves nothing until SHEET_API_URL is set.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ok: false})
  const {SHEET_API_URL, SHEET_SECRET} = process.env
  if (!SHEET_API_URL) return res.status(200).json({ok: true, saved: false})
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const row = {secret: SHEET_SECRET}
    for (const k of ['player', 'name', 'student', 'day', 'event', 'detail']) row[k] = String(body?.[k] ?? '').slice(0, 80)
    const r = await fetch(SHEET_API_URL, {method: 'POST', body: JSON.stringify(row), signal: AbortSignal.timeout(8000)})
    const out = await r.json()
    res.status(out.ok ? 200 : 502).json({ok: !!out.ok})
  } catch (e) {
    console.error('Sheet error:', e.message)
    res.status(502).json({ok: false})
  }
}
