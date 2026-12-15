import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://xneuropunk-debug.github.io').split(',').map(x => x.trim());

app.disable('x-powered-by');
app.use(cors({ origin(origin, cb) { if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return cb(null, true); return cb(new Error('Origin not allowed')); } }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'NEUROS CORE ONLINE', version: '0.4.0', configured: Boolean(apiKey) }));

app.post('/api/chat', async (req, res) => {
  try {
    if (!apiKey) return res.status(503).json({ error: 'Der Server hat noch keinen OPENAI_API_KEY.' });
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) return res.status(400).json({ error: 'Nachricht fehlt.' });
    if (message.length > 4000) return res.status(413).json({ error: 'Nachricht ist zu lang (maximal 4000 Zeichen).' });

    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        instructions: 'Du bist NEUROS, eine freundliche, warme, hilfreiche deutschsprachige KI-Assistentin. Antworte natürlich, klar und eher kompakt. Behaupte nicht, iPhone-Systemfunktionen direkt kontrollieren zu können. Frage nach, wenn wichtige Angaben fehlen.',
        input: message,
        max_output_tokens: 700
      })
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      const message = payload?.error?.message || 'OpenAI API Anfrage fehlgeschlagen.';
      return res.status(upstream.status >= 500 ? 502 : upstream.status).json({ error: message });
    }
    const reply = (payload.output || []).flatMap(item => item.content || []).filter(part => part.type === 'output_text').map(part => part.text).join('\n').trim();
    if (!reply) return res.status(502).json({ error: 'Die KI hat keine Textantwort geliefert.' });
    res.json({ reply, model });
  } catch (error) {
    console.error('NEUROS request failed:', error.message);
    res.status(500).json({ error: 'Interner NEUROS-Backendfehler.' });
  }
});

app.listen(port, () => console.log(`NEUROS backend listening on ${port}`));
