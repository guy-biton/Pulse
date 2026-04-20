// Express app setup and middleware configuration
const express = require('express');
const cors = require('cors');
const serverRoutes = require('./routes/serverRoutes');
const metricRoutes = require('./routes/metricRoutes');
const optimizerRoutes = require('./routes/optimizerRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { seedDatabase } = require('./services/mockDataService');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Seed endpoint
app.post('/api/seed', async (req, res, next) => {
  try {
    const result = await seedDatabase();
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// API routes
app.use('/api/servers', serverRoutes);
app.use('/api/metrics', metricRoutes);
app.use('/api/optimizer', optimizerRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
