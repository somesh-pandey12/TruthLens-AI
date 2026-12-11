require('dotenv').config();

const clean = (s) => String(s || '').trim().replace(/\/+$/, '');
const isProd = process.env.NODE_ENV === 'production';

let jwtSecret = (process.env.JWT_SECRET || '').trim();
if (!jwtSecret) {
  if (isProd) {
    console.error('[env] FATAL: JWT_SECRET is not set. Set it in your hosting dashboard and redeploy.');
    process.exit(1);
  }
  jwtSecret = 'dev-only-insecure-secret-change-me';
  console.warn('[env] WARNING: JWT_SECRET missing in server/.env — using an insecure dev secret. Copy .env.example to .env.');
} else if (jwtSecret.length < 32) {
  console.warn('[env] WARNING: JWT_SECRET is shorter than 32 characters.');
}

const env = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri: (process.env.MONGO_URI || '').trim(),
  jwtSecret,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map(toOrigin)
    .filter(Boolean),
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  groqKey: (process.env.GROQ_API_KEY || '').trim(),

  groqModels: (process.env.GROQ_MODEL || 'openai/gpt-oss-120b,qwen/qwen3.6-27b,openai/gpt-oss-20b')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  get groqModel() { return this.groqModels[0]; },
  tavilyKey: (process.env.TAVILY_API_KEY || '').trim(),
  selfUrl: clean(process.env.RENDER_EXTERNAL_URL),
};

const toOrigin = (s) => {
  const v = String(s || '').trim().replace(/^["']+|["']+$/g, '').replace(/\/+$/, '');
  try {
    return new URL(v).origin.toLowerCase();
  } catch {
    return v.toLowerCase();
  }
};

['MONGO_URI', 'GOOGLE_CLIENT_ID', 'GROQ_API_KEY', 'TAVILY_API_KEY'].forEach((k) => {
  if (!process.env[k]) console.warn(`[env] WARNING: ${k} is not set`);
});

module.exports = env;