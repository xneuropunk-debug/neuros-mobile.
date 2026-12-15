
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();
const port = Number(process.env.PORT || 3000);

const apiKey = process.env.OPENAI_API_KEY;
const chatModel = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const realtimeModel = process.env.OPENAI_REALTIME_MODEL || 'gpt-realtime-2.1';
const realtimeVoice = process.env.OPENAI_REALTIME_VOICE || 'marin';
const appVersion = process.env.NEUROS_VERSION || '0.5.0';

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://xneuropunk-debug.github.io')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const neurosInstructions = [
  'Du bist NEUROS, eine freundliche, warme und hilfreiche deutschsprachige KI-Assistentin.',
  'Antworte natürlich, klar und eher kompakt.',
  'Sei respektvoll, aufmerksam und lösungsorientiert.',
  'Behaupte niemals, iPhone-Systemfunktionen direkt kontrollieren zu können.',
  'Frage nach, wenn wichtige Angaben fehlen.'
].join(' ');

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600
}));

app.use(express.json({ limit: '32kb' }));

const apiLimiter = rateLimit({
  windowMs: 60000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const chatLimiter = rateLimit({
  windowMs: 60000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const voiceLimiter = rateLimit({
  windowMs: 60000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

app.use('/api/', apiLimiter);

app.get('/', (_req, res) => {
  res.json({
    name: 'NEUROS CORE',
    status: 'online',
    version: appVersion,
    endpoints: [
      '/health',
      '/api/health',
      '/api/chat',
      '/api/voice/session'
    ]
  });
});

const healthHandler = (_req, res) => {
  res.json({
    status: 'NEUROS CORE ONLINE',
    version: appVersion,
    configured: Boolean(apiKey),
    features: {
      chat: Boolean(apiKey),
      realtimeVoice: Boolean(apiKey)
    }
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.post('/api/chat', chatLimiter, async (req, res) => {
  try {
    if (!apiKey) {
      return res.status(503).json({
        error: 'OPENAI_API_KEY fehlt auf dem Server.'
      });
    }

    const message = typeof req.body?.message === 'string'
      ? req.body.message.trim()
      : '';

    if (!message) {
      return res.status(400).json({ error: 'Nachricht fehlt.' });
    }

    if (message.length > 4000) {
      return res.status(413).json({
        error: 'Maximal 4000 Zeichen erlaubt.'
      });
    }

    const upstream = await fetch(
      'https://api.openai.com/v1/responses',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: chatModel,
          instructions: neurosInstructions,
          input: message,
          max_output_tokens: 700
        }),
        signal: AbortSignal.timeout(45000)
      }
    );

    const payload = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error(
        'OpenAI chat error:',
        upstream.status,
        payload?.error?.message
      );

      return res.status(
        upstream.status >= 500 ? 502 : upstream.status
      ).json({
        error: payload?.error?.message || 'OpenAI Anfrage fehlgeschlagen.'
      });
    }

    const reply = (payload.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === 'output_text')
      .map(part => part.text)
      .join('\n')
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: 'Keine KI-Antwort erhalten.'
      });
    }

    return res.json({
      reply,
      model: chatModel
    });

  } catch (error) {
    console.error('NEUROS chat error:', error.message);

    return res.status(
      error.name === 'TimeoutError' ? 504 : 500
    ).json({
      error: 'NEUROS Chat-Backendfehler.'
    });
  }
});

app.post('/api/voice/session', voiceLimiter, async (_req, res) => {
  try {
    if (!apiKey) {
      return res.status(503).json({
        error: 'OPENAI_API_KEY fehlt auf dem Server.'
      });
    }

    const upstream = await fetch(
      'https://api.openai.com/v1/realtime/client_secrets',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          expires_after: {
            anchor: 'created_at',
            seconds: 600
          },
          session: {
            type: 'realtime',
            model: realtimeModel,
            instructions:
              `${neurosInstructions} Führe einen natürlichen Sprachdialog auf Deutsch.`,
            output_modalities: ['audio'],
            audio: {
              input: {
                turn_detection: {
                  type: 'server_vad'
                }
              },
              output: {
                voice: realtimeVoice
              }
            }
          }
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    const payload = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error(
        'OpenAI Realtime error:',
        upstream.status,
        payload?.error?.message
      );

      return res.status(
        upstream.status >= 500 ? 502 : upstream.status
      ).json({
        error: payload?.error?.message ||
          'Sprachsitzung konnte nicht erstellt werden.'
      });
    }

    if (!payload.value) {
      return res.status(502).json({
        error: 'Kein Sitzungsschlüssel erhalten.'
      });
    }

    return res.json({
      client_secret: payload.value,
      expires_at: payload.expires_at,
      model: realtimeModel,
      voice: realtimeVoice
    });

  } catch (error) {
    console.error('NEUROS voice error:', error.message);

    return res.status(
      error.name === 'TimeoutError' ? 504 : 500
    ).json({
      error: 'NEUROS Sprachserverfehler.'
    });
  }
});

app.use((_req, res) => {
  res.status(404).json({
    error: 'Route nicht gefunden.'
  });
});

app.use((error, _req, res, _next) => {
  console.error('NEUROS server error:', error.message);

  if (res.headersSent) return;

  res.status(500).json({
    error: 'Interner NEUROS-Backendfehler.'
  });
});

app.listen(port, () => {
  console.log(
    `NEUROS CORE ${appVersion} listening on port ${port}`
  );
});
