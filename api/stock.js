// Optional Vercel Serverless Function for global live stock overrides (uses Upstash/Vercel KV if configured)
export default async function handler(req, res) {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  const adminPin = process.env.ADMIN_PIN || '7067';

  if (req.method === 'GET') {
    if (!kvUrl || !kvToken) {
      return res.status(200).json({ mode: 'local', overrides: {} });
    }
    try {
      const r = await fetch(`${kvUrl}/get/sbb_stock_overrides`, {
        headers: { Authorization: `Bearer ${kvToken}` },
      });
      const data = await r.json();
      const overrides = data?.result ? JSON.parse(data.result) : {};
      return res.status(200).json({ mode: 'kv', overrides });
    } catch {
      return res.status(200).json({ mode: 'local', overrides: {} });
    }
  }

  if (req.method === 'POST') {
    const { pin, overrides } = req.body || {};
    if (pin !== adminPin) {
      return res.status(401).json({ error: 'Invalid Owner PIN' });
    }
    if (!kvUrl || !kvToken) {
      return res.status(200).json({ mode: 'local', saved: false, overrides });
    }
    try {
      await fetch(`${kvUrl}/set/sbb_stock_overrides`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kvToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(JSON.stringify(overrides || {})),
      });
      return res.status(200).json({ mode: 'kv', saved: true, overrides });
    } catch {
      return res.status(500).json({ error: 'Failed to save to KV' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
