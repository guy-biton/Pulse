require('dotenv').config();
const app = require('./app');
const { seedDatabase } = require('./services/mockDataService');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`[PULSE] Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[PULSE] Failed to start server:', err.message);
    // Retry if DB isn't ready yet (common during `docker-compose up`)
    console.log('[PULSE] Retrying in 5 seconds...');
    setTimeout(start, 5000);
  }
}

start();
