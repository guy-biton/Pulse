// Generate and seed mock cloud infrastructure data
const { gaussianRandom, clamp, toFixed, randomChoice } = require('../utils/helpers');
const ServerModel = require('../models/serverModel');
const MetricModel = require('../models/metricModel');

// AWS-style instance types with base hourly prices
const INSTANCE_TYPES = [
  { type: 't3.micro',    baseCost: 0.0104, cpuBaseline: 10 },
  { type: 't3.small',    baseCost: 0.0208, cpuBaseline: 20 },
  { type: 't3.medium',   baseCost: 0.0416, cpuBaseline: 30 },
  { type: 'm5.large',    baseCost: 0.096,  cpuBaseline: 45 },
  { type: 'm5.xlarge',   baseCost: 0.192,  cpuBaseline: 55 },
  { type: 'm5.2xlarge',  baseCost: 0.384,  cpuBaseline: 60 },
  { type: 'c5.large',    baseCost: 0.085,  cpuBaseline: 65 },
  { type: 'c5.xlarge',   baseCost: 0.17,   cpuBaseline: 70 },
  { type: 'r5.large',    baseCost: 0.126,  cpuBaseline: 40 },
  { type: 'r5.xlarge',   baseCost: 0.252,  cpuBaseline: 50 }
];

const REGIONS = [
  'us-east-1', 'us-west-2', 'eu-west-1',
  'eu-central-1', 'ap-southeast-1', 'ap-northeast-1'
];

const APP_PREFIXES = [
  'web-prod', 'api-gateway', 'worker', 'db-replica',
  'cache-node', 'ml-train', 'batch-proc', 'log-agg',
  'monitor', 'cdn-edge', 'auth-svc', 'search-idx'
];

// Generate 50 realistic server definitions
function generateServers() {
  const servers = [];
  for (let i = 1; i <= 50; i++) {
    const prefix = randomChoice(APP_PREFIXES);
    const region = randomChoice(REGIONS);
    const regionShort = region.split('-').slice(0, 2).join('-');
    const instanceInfo = randomChoice(INSTANCE_TYPES);

    servers.push({
      name: `${prefix}-${regionShort}-${String(i).padStart(2, '0')}`,
      region,
      instance_type: instanceInfo.type,
      status: 'running',
      _cpuBaseline: instanceInfo.cpuBaseline,
      _baseCost: instanceInfo.baseCost
    });
  }

  // Make ~5 servers deliberately idle for optimizer testing
  for (let i = 0; i < 5; i++) {
    servers[i]._cpuBaseline = 3;
  }

  // Make ~8 servers underutilized
  for (let i = 5; i < 13; i++) {
    servers[i]._cpuBaseline = 12;
  }

  return servers;
}

// Generate 72 hours of timeseries metrics (every 15 min = 288 readings/server)
function generateMetrics(servers) {
  const metrics = [];
  const now = new Date();
  const hoursBack = 72;
  const intervalMinutes = 15;
  const totalReadings = (hoursBack * 60) / intervalMinutes;

  for (const server of servers) {
    let prevCpu = server._cpuBaseline;
    let prevRam = server._cpuBaseline * 0.8;

    for (let i = 0; i < totalReadings; i++) {
      const timestamp = new Date(
        now.getTime() - (totalReadings - i) * intervalMinutes * 60 * 1000
      );

      // Add time-of-day variance (higher during business hours)
      const hour = timestamp.getHours();
      const timeMultiplier = (hour >= 9 && hour <= 17) ? 1.3 : 0.7;

      // CPU with Gaussian noise and time-of-day effect
      const cpuNoise = gaussianRandom(0, 8);
      prevCpu = clamp(
        prevCpu * 0.7 + (server._cpuBaseline * timeMultiplier + cpuNoise) * 0.3,
        0.5, 99.9
      );

      // RAM correlated with CPU but with separate noise
      const ramNoise = gaussianRandom(0, 5);
      prevRam = clamp(
        prevRam * 0.8 + (prevCpu * 0.6 + ramNoise + 15) * 0.2,
        1.0, 99.0
      );

      // Hourly cost based on instance base price × utilization factor
      const utilizationFactor = 0.5 + (prevCpu / 100) * 0.5;
      const hourlyCost = server._baseCost * utilizationFactor;

      metrics.push({
        server_id: server._id,
        cpu_percent: toFixed(prevCpu),
        ram_percent: toFixed(prevRam),
        hourly_cost: toFixed(hourlyCost, 4),
        recorded_at: timestamp.toISOString().slice(0, 19).replace('T', ' ')
      });
    }
  }

  return metrics;
}

// Seed the database with mock data
async function seedDatabase() {
  console.log('[SEED] Checking if database needs seeding...');
  const serverCount = await ServerModel.count();

  if (serverCount > 0) {
    console.log(`[SEED] Database already has ${serverCount} servers, skipping.`);
    return { seeded: false, servers: serverCount };
  }

  console.log('[SEED] Generating 50 virtual servers...');
  const serverDefs = generateServers();

  // Insert servers and capture their IDs
  const serverValues = serverDefs.map(s => ({
    name: s.name,
    region: s.region,
    instance_type: s.instance_type,
    status: s.status
  }));
  await ServerModel.bulkCreate(serverValues);

  // Re-fetch to get assigned IDs
  const servers = await ServerModel.getAll();
  const serverMap = {};
  servers.forEach((s, idx) => {
    serverDefs[idx]._id = s.id;
    serverMap[s.id] = serverDefs[idx];
  });

  console.log('[SEED] Generating 72h of timeseries metrics (288 readings × 50 servers)...');
  const metrics = generateMetrics(serverDefs);

  // Batch insert in chunks of 5000
  const BATCH_SIZE = 5000;
  for (let i = 0; i < metrics.length; i += BATCH_SIZE) {
    const batch = metrics.slice(i, i + BATCH_SIZE);
    await MetricModel.bulkInsert(batch);
    console.log(`[SEED] Inserted metrics ${i + 1}–${Math.min(i + BATCH_SIZE, metrics.length)} of ${metrics.length}`);
  }

  console.log(`[SEED] Done! Seeded ${servers.length} servers with ${metrics.length} metric records.`);
  return { seeded: true, servers: servers.length, metrics: metrics.length };
}

module.exports = { seedDatabase, generateServers, generateMetrics };
