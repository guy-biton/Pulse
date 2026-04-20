// Server CRUD operations
const pool = require('../config/db');

const ServerModel = {
  // Fetch all servers
  async getAll() {
    const [rows] = await pool.query(
      'SELECT * FROM servers ORDER BY id ASC'
    );
    return rows;
  },

  // Fetch a single server by ID
  async getById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM servers WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Insert a new server record
  async create(server) {
    const [result] = await pool.query(
      'INSERT INTO servers (name, region, instance_type, status) VALUES (?, ?, ?, ?)',
      [server.name, server.region, server.instance_type, server.status || 'running']
    );
    return { id: result.insertId, ...server };
  },

  // Bulk insert servers
  async bulkCreate(servers) {
    const values = servers.map(s => [
      s.name, s.region, s.instance_type, s.status || 'running'
    ]);
    const [result] = await pool.query(
      'INSERT INTO servers (name, region, instance_type, status) VALUES ?',
      [values]
    );
    return result;
  },

  // Count total servers
  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as total FROM servers');
    return rows[0].total;
  },

  // Update server status
  async updateStatus(id, status) {
    const [result] = await pool.query(
      'UPDATE servers SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }
};

module.exports = ServerModel;
