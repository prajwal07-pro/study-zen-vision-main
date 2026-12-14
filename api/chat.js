export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not configured. Set GROQ_API_KEY on the server.' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { messages, temperature, max_tokens } = body || {};
    if (!Array.isArray(messages) || !messages.length || messages.length > 50 ||
        messages.some(m => !['user', 'assistant', 'system'].includes(m?.role) || typeof m?.content !== 'string' || m.content.length > 12000)) {
      return res.status(400).json({ error: 'Invalid messages' });
    }

    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages, temperature, max_tokens }),
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ error: data.error?.message || 'AI request failed' });
    return res.status(200).json({ content: data.choices?.[0]?.message?.content || '' });
  } catch (error) {
    console.error('AI request failed:', error);
    return res.status(500).json({ error: 'AI request failed' });
  }
}
