// POST /api/chat  { messages: [{role:'user'|'assistant', content:string}, ...] } -> { reply }
// GET  /api/chat  -> { enabled: boolean }  (the widget only shows itself when enabled)
//
// Requires ANTHROPIC_API_KEY in the Vercel project's environment variables.
// Optional: CHAT_MODEL (default claude-opus-5-5).

const Anthropic = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT } = require('./_knowledge');

const MODEL = process.env.CHAT_MODEL || 'claude-opus-5-5';
const MAX_TURNS = 20;          // messages kept from the conversation
const MAX_CHARS = 1000;        // per visitor message
const RATE_LIMIT = 15;         // requests per IP per window
const RATE_WINDOW_MS = 10 * 60 * 1000;
const PHONE_FALLBACK =
  "I'm having trouble right now. Please call our office at 609-766-4345 and we'll be glad to help. " +
  'If this is an emergency, call 911.';

const hits = new Map(); // best-effort, per serverless instance
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

let client;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY
  return client;
}

function clean(messages) {
  if (!Array.isArray(messages)) return null;
  const out = [];
  for (const m of messages.slice(-MAX_TURNS)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (!content) continue;
    // Roles must alternate and start with the visitor.
    if (out.length === 0 && m.role !== 'user') continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += '\n' + content;
    else out.push({ role: m.role, content });
  }
  if (!out.length || out[out.length - 1].role !== 'user') return null;
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return res.status(200).json({ enabled: Boolean(process.env.ANTHROPIC_API_KEY) });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'Chat is not available right now.', reply: PHONE_FALLBACK });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (limited(ip)) {
    return res.status(429).json({
      error: 'Too many messages',
      reply: 'You have sent a lot of messages in a short time. Please call our office at 609-766-4345 for further help.',
    });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  const messages = clean(body && body.messages);
  if (!messages) return res.status(400).json({ error: 'Invalid request' });

  try {
    const response = await getClient().messages.create({
      model: MODEL,
      max_tokens: 700,
      output_config: { effort: 'low' },
      system: SYSTEM_PROMPT,
      messages,
    });

    if (response.stop_reason === 'refusal') {
      return res.status(200).json({
        reply: "I can't help with that here. Please call our office at 609-766-4345 and our team will assist you.",
      });
    }
    const reply = response.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();
    return res.status(200).json({ reply: reply || PHONE_FALLBACK });
  } catch (err) {
    console.error('chat error', err && err.status, err && err.message);
    return res.status(502).json({ error: 'Upstream error', reply: PHONE_FALLBACK });
  }
};

function safeParse(s) {
  try { return JSON.parse(s); } catch { return null; }
}
