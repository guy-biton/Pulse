// Metric timeseries query operations
const pool = require('../config/db');

const MetricModel = {
  // Timeseries query with date filtering
  async getByServerId(serverId, hours = 24) {
    const [rows] = await pool.query(
      `SELECT id, server_id, cpu_percent, ram_percent, hourly_cost, recorded_at
       FROM metrics
       WHERE server_id = ? AND recorded_at >= NOW() - INTERVAL ? HOUR
       ORDER BY recorded_at ASC`,
      [serverId, hours]
    );
    return rows;
  },

  // Most recent metric snapshot for a server
  async getLatestByServerId(serverId) {
    const [rows] = await pool.query(
      `SELECT * FROM metrics
       WHERE server_id = ?
       ORDER BY recorded_at DESC LIMIT 1`,
      [serverId]
    );
    return rows[0] || null;
  },

  // Fleet-wide aggregated metrics
  async getAggregated(hours = 24) {
    const [rows] = await pool.query(
      `SELECT
         AVG(cpu_percent) as avg_cpu,
         MAX(cpu_percent) as max_cpu,
         AVG(ram_percent) as avg_ram,
         MAX(ram_percent) as max_ram,
         SUM(hourly_cost) as total_cost,
         AVG(hourly_cost) as avg_cost,
         COUNT(DISTINCT server_id) as server_count
       FROM metrics
       WHERE recorded_at >= NOW() - INTERVAL ? HOUR`,
      [hours]
    );
    return rows[0];
  },

  // Fleet-wide timeseries (averaged across all servers)
  async getFleetTimeseries(hours = 24) {
    const [rows] = await pool.query(
      `SELECT
         DATE_FORMAT(recorded_at, '%Y-%m-%d %H:%i') as time,
         AVG(cpu_percent) as avg_cpu,
         AVG(ram_percent) as avg_ram,
         SUM(hourly_cost) as total_cost
       FROM metrics
       WHERE recorded_at >= NOW() - INTERVAL ? HOUR
       GROUP BY DATE_FORMAT(recorded_at, '%Y-%m-%d %H:%i')
       ORDER BY time ASC`,
      [hours]
    );
    return rows;
  },

  // Batch insert for mock data ingestion
  async bulkInsert(metrics) {
    if (!metrics.length) return { affectedRows: 0 };
    const values = metrics.map(m => [
      m.server_id, m.cpu_percent, m.ram_percent, m.hourly_cost, m.recorded_at
    ]);
    const [result] = await pool.query(
      'INSERT INTO metrics (server_id, cpu_percent, ram_percent, hourly_cost, recorded_at) VALUES ?',
      [values]
    );
    return result;
  },

  // Per-server aggregated stats for optimizer
  async getServerAggregates(hours = 24) {
    const [rows] = await pool.query(
      `SELECT
         server_id,
         AVG(cpu_percent) as avg_cpu,
         MAX(cpu_percent) as max_cpu,
         AVG(ram_percent) as avg_ram,
         MAX(ram_percent) as max_ram,
         AVG(hourly_cost) as avg_cost,
         SUM(hourly_cost) as total_cost,
         COUNT(*) as data_points
       FROM metrics
       WHERE recorded_at >= NOW() - INTERVAL ? HOUR
       GROUP BY server_id`,
      [hours]
    );
    return rows;
  }
};

module.exports = MetricModel;
