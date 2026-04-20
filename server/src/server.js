// Application entry point — starts server and auto-seeds
require('dotenv').config();
const app = require('./app');
const { seedDatabase } = require('./services/mockDataService');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    // Auto-seed on startup if database is empty
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`[PULSE] Server running on http://localhost:${PORT}`);
      console.log(`[PULSE] API docs: GET /api/health`);
    });
  } catch (err) {
    console.error('[PULSE] Failed to start server:', err.message);
    // Retry after delay if DB not ready (for Docker)
    console.log('[PULSE] Retrying in 5 seconds...');
    setTimeout(start, 5000);
  }
}

start();
