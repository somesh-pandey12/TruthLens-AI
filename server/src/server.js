const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

app.listen(env.port, () => {
  console.log(`TruthLens API running on port ${env.port}`);
  console.log(`Allowed origins: ${env.clientUrls.join(', ')}`);
});

const connectWithRetry = async () => {
  try {
    await connectDB();
  } catch (e) {
    console.error('MongoDB connection failed:', e.message, '— retrying in 10s');
    setTimeout(connectWithRetry, 10000);
  }
};
connectWithRetry();

if (env.isProd && env.selfUrl) {
  setInterval(() => fetch(`${env.selfUrl}/health`).catch(() => {}), 10 * 60 * 1000);
}