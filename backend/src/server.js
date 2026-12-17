import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './utils/seed.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5001;

async function start() {
  const useInMemory = process.env.USE_IN_MEMORY_DB === 'true';
  const dbInfo = await connectDB({ useInMemory });
  const seeded = await seedIfEmpty();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(
      `[server] Frigga Pulse API listening on http://localhost:${PORT} (db=${dbInfo.mode}, seeded=${seeded})`
    );
  });
}

start().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
